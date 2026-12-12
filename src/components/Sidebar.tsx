import React from 'react';
import {
  BarChart3,
  BookOpenCheck,
  CloudLightning,
  Compass,
  FileClock,
  Home,
  MessageSquareText,
  Settings,
  X,
} from 'lucide-react';
import { NavSection } from '../engine/types';
import { ArthaDrishtiLogo, IndiaGateWireframe } from './VisualMotifs';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  auditCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'workspace', label: 'Policy Workspace', icon: Home },
  { id: 'insights', label: 'Economic Insights', icon: BarChart3 },
  { id: 'debate', label: 'Agent Debate Room', icon: MessageSquareText },
  { id: 'explorer', label: 'Policy Explorer', icon: Compass },
  { id: 'blackswan', label: 'Black Swan Testing', icon: CloudLightning },
  { id: 'evidence', label: 'Evidence & Sources', icon: BookOpenCheck },
  { id: 'audit', label: 'Audit Trail', icon: FileClock },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  auditCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleNavClick = (id: NavSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#0b1130] via-[#080d26] to-[#060a1e] border-r border-indigo-400/20">
      {/* Brand Header */}
      <div className="px-4 pt-5 pb-4 flex flex-col items-center text-center relative">
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden absolute top-3 right-3 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>
        <ArthaDrishtiLogo className="w-11 h-11 mb-2" />
        <div className="font-display font-bold text-[17px] tracking-tight text-white">
          Tariff-ArthaDrishti
        </div>
        <p className="text-[11px] text-slate-400 leading-snug mt-1 max-w-[180px]">
          Smarter Tariff Decisions for a Balanced India
        </p>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Main Policy Navigation" className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium transition-all duration-150 whitespace-nowrap ${
                isActive
                  ? 'bg-gradient-to-r from-violet-600/95 via-indigo-600/90 to-sky-600/80 text-white shadow-[0_6px_20px_-4px_rgba(99,102,241,0.55)] border border-sky-300/35'
                  : 'text-slate-300/85 hover:text-white hover:bg-white/[0.06] border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-sky-100' : 'text-indigo-300/80'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'audit' && auditCount > 0 && (
                <span className="text-[11px] font-mono tabular-nums text-sky-200/90">
                  {auditCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Architectural India Gate Wireframe Footer */}
      <div className="px-3 pt-2 pb-4 mt-auto">
        <IndiaGateWireframe className="w-full h-24 opacity-90" />
        <div className="mt-1 px-3 py-2 rounded-xl bg-indigo-950/60 border border-indigo-400/20 text-center">
          <div className="text-[11px] font-medium text-sky-200/90">
            Deterministic + Multi-Agent AI
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            Human-in-the-Loop Policy Terminal
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-[236px] shrink-0 h-screen sticky top-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[264px] max-w-[82vw] h-full z-10 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
