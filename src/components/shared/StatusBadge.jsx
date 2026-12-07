import React from 'react';
import { CATEGORIES } from '../../data/mockComplaints';

const PRIORITY_STYLES = {
  Critical: 'bg-rose-50 text-rose-700 border-rose-200',
  High: 'bg-amber-50 text-amber-700 border-amber-200',
  Medium: 'bg-sky-50 text-sky-700 border-sky-200',
  Low: 'bg-slate-100 text-slate-600 border-slate-200',
};

const STATUS_STYLES = {
  'Pending Review': 'bg-slate-100 text-slate-700 border-slate-200',
  Dispatched: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'In Progress': 'bg-teal-50 text-teal-700 border-teal-200',
  'Awaiting Verification': 'bg-amber-50 text-amber-700 border-amber-200',
  'Review Requested': 'bg-orange-50 text-orange-800 border-orange-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Reopened: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function PriorityBadge({ priority }) {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}>
      {priority === 'Critical' && <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />}
      {priority}
    </span>
  );
}

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES['Pending Review'];
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${style}`}>
      {status}
    </span>
  );
}

export function CategoryBadge({ categoryId }) {
  const cat = CATEGORIES.find((c) => c.id === categoryId) || CATEGORIES[0];
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${cat.bgClass}`}>
      {cat.label}
    </span>
  );
}
