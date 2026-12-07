/**
 * Smart WorkRoute — Field-Worker Task Grouping & Visit-Order Optimizer
 * ---------------------------------------------------------------------
 * Uses Haversine (great-circle) coordinates + urgency weighting + zone grouping
 * to suggest an efficient visit order for assigned civic complaints.
 *
 * Note: Distances and travel times are straight-line Haversine + speed heuristic
 * estimates for demo purposes. Swap `estimateLeg()` with a road-network routing
 * API (OSRM / Google Routes) when connecting live telematics.
 */

export const MUNICIPAL_DEPOT = {
  id: 'DEPOT',
  name: 'Central Municipal Depot',
  coordinates: { x: 44, y: 46, lat: 28.6195, lng: 77.2115 },
};

const URGENCY_WEIGHT = {
  Critical: 2.35,
  High: 1.55,
  Medium: 1.1,
  Low: 1.0,
};

/**
 * Haversine distance in kilometers between two { lat, lng } points.
 */
export function haversineKm(a, b) {
  if (!a || !b) return 1.2;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function estimateRoadFactorKm(ptA, ptB) {
  // Multiply great-circle km by ~1.28 urban street grid factor (demo estimate)
  return Number((haversineKm(ptA, ptB) * 1.28).toFixed(2));
}

function computeTotalDistance(stops, startCoords) {
  let total = 0;
  let prev = startCoords;
  for (const s of stops) {
    total += estimateRoadFactorKm(prev, s.coordinates);
    prev = s.coordinates;
  }
  return Number(total.toFixed(2));
}

/**
 * Groups tasks geographically by Ward / Zone and builds an optimized visit order.
 * Modes:
 *  - 'balanced'  : favors nearby tasks while pulling Critical stops earlier
 *  - 'shortest'  : pure nearest-neighbor proximity to minimize total km
 *  - 'urgency'   : Critical -> High -> Medium, nearest-neighbor inside each tier
 */
export function optimizeWorkRoute(complaints = [], { officerFilter = 'all', mode = 'balanced' } = {}) {
  const activeTasks = complaints.filter((c) => {
    const isActive = c.status !== 'Resolved';
    const officerMatch =
      officerFilter === 'all' ||
      (c.assignedOfficer || '').toLowerCase().includes(officerFilter.toLowerCase());
    return isActive && officerMatch;
  });

  const completedToday = complaints.filter((c) => {
    const isDone = c.status === 'Resolved' || c.status === 'Awaiting Verification';
    const officerMatch =
      officerFilter === 'all' ||
      (c.assignedOfficer || '').toLowerCase().includes(officerFilter.toLowerCase());
    return isDone && officerMatch;
  });

  if (activeTasks.length === 0) {
    return {
      depot: MUNICIPAL_DEPOT,
      orderedStops: [],
      unoptimizedStops: [],
      zoneGroups: [],
      metrics: {
        totalStops: 0,
        completedCount: completedToday.length,
        zoneCount: 0,
        optimizedDistanceKm: 0,
        baselineDistanceKm: 0,
        distanceSavedKm: 0,
        savingsPct: 0,
        estimatedTravelMins: 0,
      },
    };
  }

  // Baseline unoptimized order (FIFO reported order)
  const unoptimizedStops = [...activeTasks];
  const baselineDistanceKm = computeTotalDistance(unoptimizedStops, MUNICIPAL_DEPOT.coordinates);

  // Greedy nearest-neighbor with mode-specific cost function
  const remaining = [...activeTasks];
  const ordered = [];
  let currentCoords = MUNICIPAL_DEPOT.coordinates;

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestCost = Infinity;

    for (let i = 0; i < remaining.length; i += 1) {
      const candidate = remaining[i];
      const distKm = estimateRoadFactorKm(currentCoords, candidate.coordinates);
      const urgency = URGENCY_WEIGHT[candidate.priority] || 1;

      let cost = distKm;
      if (mode === 'balanced') {
        cost = distKm / urgency;
      } else if (mode === 'urgency') {
        const tierPenalty =
          candidate.priority === 'Critical' ? 0 : candidate.priority === 'High' ? 20 : 45;
        cost = tierPenalty + distKm;
      }

      if (cost < bestCost) {
        bestCost = cost;
        bestIdx = i;
      }
    }

    const chosen = remaining.splice(bestIdx, 1)[0];
    const legDistanceKm = estimateRoadFactorKm(currentCoords, chosen.coordinates);
    const legMins = Math.max(4, Math.round((legDistanceKm / 22) * 60));

    ordered.push({
      ...chosen,
      stopNumber: ordered.length + 1,
      legDistanceKm,
      legMinutes: legMins,
      zoneLabel: `${chosen.ward} • ${chosen.wardName}`,
    });

    currentCoords = chosen.coordinates;
  }

  const optimizedDistanceKm = Number(
    ordered.reduce((sum, s) => sum + s.legDistanceKm, 0).toFixed(2)
  );
  const distanceSavedKm = Math.max(0, Number((baselineDistanceKm - optimizedDistanceKm).toFixed(2)));
  const savingsPct =
    baselineDistanceKm > 0
      ? Math.max(0, Math.round((distanceSavedKm / baselineDistanceKm) * 100))
      : 0;
  const estimatedTravelMins = ordered.reduce((sum, s) => sum + s.legMinutes, 0);

  // Group tasks geographically by Ward Zone
  const zoneMap = new Map();
  ordered.forEach((stop) => {
    if (!zoneMap.has(stop.ward)) {
      zoneMap.set(stop.ward, {
        ward: stop.ward,
        wardName: stop.wardName,
        stops: [],
        criticalCount: 0,
      });
    }
    const group = zoneMap.get(stop.ward);
    group.stops.push(stop);
    if (stop.priority === 'Critical') group.criticalCount += 1;
  });

  const zoneGroups = Array.from(zoneMap.values());

  return {
    depot: MUNICIPAL_DEPOT,
    orderedStops: ordered,
    unoptimizedStops,
    zoneGroups,
    metrics: {
      totalStops: ordered.length,
      completedCount: completedToday.length,
      zoneCount: zoneGroups.length,
      optimizedDistanceKm,
      baselineDistanceKm,
      distanceSavedKm,
      savingsPct,
      estimatedTravelMins,
    },
  };
}

