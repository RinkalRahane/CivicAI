import React, { useState } from 'react';
import { CheckCircle2, KeyRound, ShieldCheck, UserCheck, Wrench, Users } from 'lucide-react';
import Modal from './Modal';
import { DEMO_ACCOUNTS } from '../../data/demoAccounts';

const ROLE_ICON = {
  citizen: Users,
  officer: ShieldCheck,
  field: Wrench,
};

export default function DemoLoginModal({ open, onClose, currentRole, onLoginRole }) {
  const [selectedRole, setSelectedRole] = useState(currentRole || 'citizen');
  const [emailInput, setEmailInput] = useState('');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [loginError, setLoginError] = useState('');

  const handleQuickLogin = (account) => {
    setLoginError('');
    onLoginRole(account.role, account.defaultView);
    onClose();
  };

  const handleCredentialSubmit = (e) => {
    e.preventDefault();
    const matched = DEMO_ACCOUNTS.find(
      (a) =>
        a.email.toLowerCase() === emailInput.trim().toLowerCase() &&
        a.passcode === passcodeInput.trim()
    );
    if (!matched) {
      setLoginError(
        'Invalid demo credentials. Use one of the demo emails and passcodes shown below, or click Instant Sign-In.'
      );
      return;
    }
    setLoginError('');
    onLoginRole(matched.role, matched.defaultView);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      subtitle="Homingo Hackathon Presentation Mode"
      title="Demo Login — Select Citizen, Officer, or Field Worker"
    >
      <div className="space-y-5 text-xs">
        <p className="text-slate-600">
          Switch instantly between all 3 CivicAI personas during your presentation, or enter a demo
          account below to demonstrate role-based access control.
        </p>

        {/* 1-Click Role Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {DEMO_ACCOUNTS.map((acc) => {
            const Icon = ROLE_ICON[acc.role] || UserCheck;
            const isActive = currentRole === acc.role;
            return (
              <div
                key={acc.role}
                onClick={() => {
                  setSelectedRole(acc.role);
                  setEmailInput(acc.email);
                  setPasscodeInput(acc.passcode);
                  setLoginError('');
                }}
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  selectedRole === acc.role
                    ? 'border-teal-500 bg-teal-50/50 ring-2 ring-teal-500/20'
                    : 'border-slate-200 bg-white hover:border-teal-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0A1628] text-teal-400">
                    <Icon className="h-4 w-4" />
                  </span>
                  {isActive && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                      <CheckCircle2 className="h-3 w-3" /> Active
                    </span>
                  )}
                </div>
                <p className="mt-2.5 font-display text-sm font-bold text-slate-900">{acc.label}</p>
                <p className="text-[11px] font-medium text-teal-700">{acc.name}</p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">{acc.summary}</p>
                <div className="mt-2.5 rounded-lg bg-slate-100 p-2 font-mono text-[10px] text-slate-700">
                  <div>{acc.email}</div>
                  <div>{acc.passcode}</div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleQuickLogin(acc);
                  }}
                  className="mt-3 w-full rounded-xl bg-[#0A1628] px-3 py-2 text-[11px] font-semibold text-white transition hover:bg-[#11223D]"
                >
                  Instant Sign-In as {acc.label}
                </button>
              </div>
            );
          })}
        </div>

        {/* Optional Credential Form */}
        <form
          onSubmit={handleCredentialSubmit}
          className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
        >
          <div className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
            <KeyRound className="h-4 w-4 text-teal-600" />
            Or Sign In with Demo Credentials
          </div>

          {loginError && (
            <p className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-800">
              {loginError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="citizen@civicai.demo"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-500 focus:outline-none"
            />
            <input
              type="password"
              value={passcodeInput}
              onChange={(e) => setPasscodeInput(e.target.value)}
              placeholder="Demo passcode"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
            >
              Sign In
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
}
