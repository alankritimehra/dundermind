import { useState } from 'react';
import { Building2, Check, Leaf, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { AVATAR_COLORS, DEPARTMENTS } from '../data/officeData';

export default function BadgeLogin({ onClockIn, initialProfile }) {
  const [name, setName] = useState(initialProfile?.name || '');
  const [department, setDepartment] = useState(initialProfile?.department || 'Sales');
  const [avatarColor, setAvatarColor] = useState(
    initialProfile?.avatarColor || AVATAR_COLORS[0].hex
  );
  const [error, setError] = useState('');

  const trimmedName = name.trim();
  const initials = trimmedName
    ? trimmedName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('')
    : 'DM';

  const selectedDept =
    DEPARTMENTS.find((d) => d.id === department) || DEPARTMENTS[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!trimmedName) {
      setError('Please enter your name to print your Employee ID Badge.');
      return;
    }
    onClockIn({
      name: trimmedName,
      department,
      roleTitle: selectedDept.title,
      avatarColor,
      initials,
      badgeNumber: 'DM-SCR-042',
    });
  };

  return (
    <div className="min-h-screen bg-[#F4EDE1] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Subtle architectural paper grid background */}
      <div
        className="pointer-events-none fixed inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(#C8B89E 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Lanyard Clip Visual */}
        <div className="flex flex-col items-center -mb-3 relative z-20">
          <div className="w-4 h-7 rounded-t-full bg-stone-700 border-2 border-stone-800 shadow-sm" />
          <div className="w-16 h-4 rounded-md bg-stone-800 flex items-center justify-center shadow-md">
            <div className="w-8 h-1 rounded-full bg-stone-400" />
          </div>
        </div>

        {/* Employee ID Badge Card */}
        <div className="bg-[#FFFDF9] border-2 border-[#C8B9A2] rounded-2xl shadow-[0_18px_45px_rgba(68,52,33,0.12)] overflow-hidden">
          {/* Badge Header */}
          <div className="bg-[#2B3A4A] text-white px-6 pt-6 pb-5 border-b-4 border-[#D99B26]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.22em] text-amber-300 uppercase">
                    Dunder Mifflin Inc.
                  </p>
                  <h1 className="text-lg font-bold tracking-tight leading-tight">
                    DunderOS: The Virtual Branch
                  </h1>
                </div>
              </div>
              <span className="text-[10px] font-mono bg-white/10 border border-white/15 px-2 py-1 rounded text-stone-200">
                SCRANTON
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] text-stone-300">
              <span className="font-mono tracking-wide">PATH 03 • CHECKPOINT 1</span>
              <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                <Leaf className="w-3.5 h-3.5" />
                Paperless Badge
              </span>
            </div>
          </div>

          {/* Live Badge Preview Strip */}
          <div className="px-6 pt-5 pb-4 bg-[#FAF4EA] border-b border-[#E7DAC6] flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl border-2 border-white shadow-md flex items-center justify-center text-white text-xl font-bold tracking-wider shrink-0 transition-colors"
              style={{ backgroundColor: avatarColor }}
            >
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-800 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-full">
                  Employee ID
                </span>
                <span className="text-[11px] font-mono text-stone-400">
                  #DM-SCR-042
                </span>
              </div>
              <p className="mt-1 text-base font-bold text-stone-800 truncate">
                {trimmedName || 'Your Name'}
              </p>
              <p className="text-xs text-stone-500 truncate">
                {selectedDept.label} • {selectedDept.title}
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div>
              <label
                htmlFor="employee-name"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
              >
                Employee Name
              </label>
              <input
                id="employee-name"
                type="text"
                maxLength={28}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g. Jim Halpert"
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D7C8B3] text-stone-800 placeholder:text-stone-400 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 transition"
              />
              {error && (
                <p className="mt-1.5 text-xs text-rose-600 font-medium">
                  {error}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="employee-dept"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
              >
                Department / Role
              </label>
              <select
                id="employee-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#D7C8B3] text-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 transition"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.label} — {dept.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-2">
                Avatar Color
              </span>
              <div className="flex items-center gap-2.5 flex-wrap">
                {AVATAR_COLORS.map((swatch) => {
                  const isSelected = avatarColor === swatch.hex;
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      title={swatch.name}
                      aria-label={`Select ${swatch.name}`}
                      onClick={() => setAvatarColor(swatch.hex)}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-transform cursor-pointer border-2 ${
                        isSelected
                          ? `scale-110 border-stone-800 ring-2 ${swatch.ring}`
                          : 'border-white shadow-sm hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    >
                      {isSelected && <Check className="w-4 h-4 text-white" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-[#2B3A4A] hover:bg-[#1F2C39] active:scale-[0.99] text-white font-semibold text-sm shadow-md flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-amber-300" />
              Clock In / Enter Office
            </button>

            <div className="pt-1 flex items-center justify-between text-[11px] text-stone-400">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-stone-400" />
                Authorized Scranton Access
              </span>
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Spawn: Reception
              </span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
