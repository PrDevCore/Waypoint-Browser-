import React from 'react';
import { FileText, Kanban, PanelLeftClose, ShieldCheck, Users, X } from 'lucide-react';
import type { TabType, VpnState } from '../types';

interface SideTrayProps {
  isOpen: boolean;
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  vpnState: VpnState;
  onClose: () => void;
}

export const SideTray: React.FC<SideTrayProps> = ({ isOpen, activeTab, setActiveTab, vpnState, onClose }) => {
  if (!isOpen) return null;

  const items = [
	{ id: 'workflow' as const, label: 'Workflows', icon: <Kanban className="w-4 h-4 text-brand-500" /> },
	{ id: 'docs' as const, label: 'Docs', icon: <FileText className="w-4 h-4 text-amber-500" /> },
	{ id: 'team' as const, label: 'Team Hub', icon: <Users className="w-4 h-4 text-emerald-500" /> },
	{ id: 'vpn' as const, label: 'VPN', icon: <ShieldCheck className={`w-4 h-4 ${vpnState.status === 'connected' ? 'text-emerald-500' : 'text-slate-400'}`} /> },
  ];

  return (
	<>
	  <button aria-label="Close side tray" onClick={onClose} className="fixed inset-0 z-40 bg-black/30" />
	  <aside className="fixed left-0 top-0 bottom-0 z-50 w-72 border-r border-slate-200 bg-white p-4 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
		<div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
		  <div>
			<p className="text-[10px] font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">Waypoint</p>
			<h2 className="text-lg font-bold text-slate-900 dark:text-white">Side Tray</h2>
		  </div>
		  <button onClick={onClose} aria-label="Close side tray" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="w-4 h-4" /></button>
		</div>
		<nav className="mt-5 space-y-1">
		  {items.map(item => (
			<button
			  key={item.id}
			  onClick={() => { setActiveTab(item.id); onClose(); }}
			  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition-colors ${activeTab === item.id ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}
			>
			  {item.icon}<span>{item.label}</span>
			</button>
		  ))}
		</nav>
		<button onClick={() => { setActiveTab('browser'); onClose(); }} className="mt-6 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800">
		  <PanelLeftClose className="w-4 h-4" /> Back to Browser
		</button>
	  </aside>
	</>
  );
};
