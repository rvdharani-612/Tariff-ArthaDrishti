import React, { useMemo, useState } from 'react';
import { Bell, CalendarClock, LogOut, Menu, Search, ShieldCheck } from 'lucide-react';
import { DATA_SNAPSHOT_DATE, STATUTORY_TARIFF_SCHEDULES } from '../engine/referenceData';
import { AuditLogEntry, CommodityId, NavSection } from '../engine/types';

interface TopBarProps {
  activeSection: NavSection;
  scenarioName: string;
  analystName: string;
  analystRole: string;
  notifications: AuditLogEntry[];
  onOpenMobileMenu: () => void;
  onSelectSection: (section: NavSection) => void;
  onSelectCommodity: (commodityId: CommodityId) => void;
  onLogout?: () => void;
}

const QUICK_ROUTES: { label: string; keywords: string; section: NavSection }[] = [
  { label: 'Policy Workspace — Tariff Control Centre', keywords: 'tariff control workspace slider duty', section: 'workspace' },
  { label: 'Economic Insights & Microsimulation', keywords: 'farmer household microsimulation cpi msp landed cost', section: 'insights' },
  { label: 'Multi-Agent Debate Room', keywords: 'debate agent minority opinion gemini orchestrator', section: 'debate' },
  { label: 'Policy Explorer & Scenario Comparison', keywords: 'alternatives compare pds subsidy protective moderate', section: 'explorer' },
  { label: 'Black Swan Stress Testing', keywords: 'black swan monsoon shock export ban fx depreciation shipping', section: 'blackswan' },
  { label: 'Evidence Provenance & Data Sources', keywords: 'cbic cacp msp notification evidence source freshness', section: 'evidence' },
  { label: 'Audit Trail & Human Approvals', keywords: 'audit log approval report history', section: 'audit' },
  { label: 'Settings & TrueFoundry Gateway', keywords: 'truefoundry mcp trueforge fastapi settings profile', section: 'settings' },
];

export const TopBar: React.FC<TopBarProps> = ({
  scenarioName,
  analystName,
  analystRole,
  notifications,
  onOpenMobileMenu,
  onSelectSection,
  onSelectCommodity,
  onLogout,
}) => {
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { commodities: [], routes: [] };

    const commodities = Object.values(STATUTORY_TARIFF_SCHEDULES).filter(
      (c) =>
        c.commodityName.toLowerCase().includes(q) ||
        c.hsCode.toLowerCase().includes(q) ||
        c.domesticCropLinked.toLowerCase().includes(q)
    );
    const routes = QUICK_ROUTES.filter(
      (r) => r.label.toLowerCase().includes(q) || r.keywords.toLowerCase().includes(q)
    );
    return { commodities, routes };
  }, [query]);

  const initials = analystName
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 px-4 lg:px-6 py-3 bg-[#070c22]/85 backdrop-blur-md border-b border-indigo-400/15">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile Menu + Global Search */}
        <div className="flex items-center gap-3 flex-1 max-w-xl relative">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
              aria-label="Search commodities, policies or insights"
              placeholder="Search commodities, HS codes, policies or insights..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#0e1638]/90 border border-indigo-400/25 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-400/70 transition-colors"
            />

            {searchOpen && query.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-2 rounded-xl bg-[#0c1434] border border-indigo-400/35 shadow-2xl overflow-hidden z-40">
                {searchResults.commodities.length === 0 && searchResults.routes.length === 0 ? (
                  <div className="p-3.5 text-xs text-slate-400">
                    No matching commodities or modules for &ldquo;{query}&rdquo;.
                  </div>
                ) : (
                  <div className="max-h-72 overflow-y-auto divide-y divide-indigo-400/15">
                    {searchResults.commodities.length > 0 && (
                      <div className="p-2">
                        <div className="px-2 py-1 text-[11px] font-medium text-slate-400">
                          Commodities
                        </div>
                        {searchResults.commodities.map((c) => (
                          <button
                            key={c.commodityId}
                            type="button"
                            onMouseDown={() => {
                              onSelectCommodity(c.commodityId);
                              onSelectSection('workspace');
                              setQuery('');
                              setSearchOpen(false);
                            }}
                            className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-indigo-500/20 flex items-center justify-between gap-2 text-xs text-slate-100"
                          >
                            <span>{c.commodityName}</span>
                            <span className="font-mono text-[11px] text-sky-300">
                              HS {c.hsCode}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.routes.length > 0 && (
                      <div className="p-2">
                        <div className="px-2 py-1 text-[11px] font-medium text-slate-400">
                          Workspace Modules
                        </div>
                        {searchResults.routes.map((r) => (
                          <button
                            key={r.section}
                            type="button"
                            onMouseDown={() => {
                              onSelectSection(r.section);
                              setQuery('');
                              setSearchOpen(false);
                            }}
                            className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-indigo-500/20 text-xs text-slate-100"
                          >
                            {r.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Active Scenario Status, Honest Data Freshness, Notifications, Analyst Profile */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          <div className="hidden xl:flex items-center gap-2 text-xs text-slate-300 max-w-[220px] truncate">
            <span className="text-slate-400">Active:</span>
            <span className="font-medium text-sky-200 truncate">{scenarioName}</span>
          </div>

          <button
            type="button"
            onClick={() => onSelectSection('evidence')}
            title="Inspect data provenance and cached snapshot freshness"
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0f173c] border border-indigo-400/25 hover:border-sky-400/45 text-xs text-slate-200 transition-colors whitespace-nowrap shrink-0"
          >
            <CalendarClock className="w-3.5 h-3.5 text-sky-300 shrink-0" />
            <span>Cached Snapshot</span>
            <span aria-hidden="true" className="text-slate-500">·</span>
            <span className="font-mono tabular-nums text-sky-200">{DATA_SNAPSHOT_DATE}</span>
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              aria-label={`Notifications (${notifications.length} recent events)`}
              aria-expanded={notifOpen}
              className="relative p-2 rounded-lg bg-[#0f173c] border border-indigo-400/25 hover:border-sky-400/45 text-slate-200 transition-colors"
            >
              <Bell className="w-4 h-4" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 text-[10px] font-mono font-semibold text-white flex items-center justify-center">
                  {Math.min(9, notifications.length)}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl bg-[#0c1434] border border-indigo-400/35 shadow-2xl z-40 overflow-hidden">
                <div className="px-3.5 py-2.5 border-b border-indigo-400/20 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">Policy Activity Feed</span>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      onSelectSection('audit');
                    }}
                    className="text-[11px] text-sky-300 hover:underline"
                  >
                    Open Audit Trail
                  </button>
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-indigo-400/15">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-xs text-slate-400">
                      No policy actions logged yet. Apply or approve a scenario to record an entry.
                    </div>
                  ) : (
                    notifications.slice(0, 5).map((item) => (
                      <div key={item.id} className="p-3 text-xs">
                        <div className="flex items-center justify-between gap-2 text-slate-200 font-medium">
                          <span className="truncate">{item.commodityName}</span>
                          <span className="font-mono text-[10px] text-sky-300 shrink-0">
                            {item.proposedChangeLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                          {item.summary}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Analyst Profile */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              aria-label={`Analyst profile: ${analystName}`}
              aria-expanded={profileOpen}
              className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-sky-500 border border-sky-300/45 text-xs font-display font-bold text-white flex items-center justify-center hover:brightness-110 transition-all"
            >
              {initials}
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl bg-[#0c1434] border border-indigo-400/35 shadow-2xl p-3.5 z-40">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">{analystName}</div>
                    <div className="text-[11px] text-slate-400 truncate">{analystRole}</div>
                  </div>
                </div>
                <p className="text-[11px] text-slate-300 mt-2.5 leading-relaxed">
                  Authorised for Human-in-the-Loop review and policy sign-off logging.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onSelectSection('settings');
                  }}
                  className="mt-3 w-full py-1.5 px-3 rounded-lg bg-indigo-500/25 hover:bg-indigo-500/35 border border-indigo-400/30 text-xs font-medium text-sky-200 transition-colors"
                >
                  Configure Profile & Gateways
                </button>
                {onLogout && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="mt-2 w-full py-1.5 px-3 rounded-lg bg-[#0f173c] hover:bg-rose-500/20 border border-indigo-400/25 hover:border-rose-400/40 text-xs font-medium text-slate-300 hover:text-rose-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
