import React, { useState } from 'react';
import { Clock3, Pencil, Plus, RotateCw, Trash2, X } from 'lucide-react';
import type { BrowserSession } from '../types';

interface SessionManagerProps {
  isOpen: boolean;
  sessions: BrowserSession[];
  onClose: () => void;
  onSave: (name: string) => void;
  onRestore: (session: BrowserSession) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
}

export const SessionManager: React.FC<SessionManagerProps> = ({ isOpen, sessions, onClose, onSave, onRestore, onRename, onDelete }) => {
  const [name, setName] = useState('');
  if (!isOpen) return null;

  const save = () => {
	onSave(name.trim() || `Session ${sessions.length + 1}`);
	setName('');
  };

  return (
	<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
	  <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
		<div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
		  <div><h2 className="text-lg font-bold text-slate-900 dark:text-white">Session Manager</h2><p className="text-xs text-slate-500 dark:text-slate-400">Save your tabs and return to them later.</p></div>
		  <button onClick={onClose} aria-label="Close session manager" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="w-4 h-4" /></button>
		</div>
		<div className="flex gap-2 border-b border-slate-200 p-4 dark:border-slate-800">
		  <input value={name} onChange={event => setName(event.target.value)} onKeyDown={event => event.key === 'Enter' && save()} placeholder="Name this session" className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800" />
		  <button onClick={save} className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-500"><Plus className="w-4 h-4" />Save current</button>
		</div>
		<div className="flex-1 space-y-2 overflow-y-auto p-4">
		  {sessions.length === 0 && <div className="py-10 text-center text-sm text-slate-500"><Clock3 className="mx-auto mb-2 h-8 w-8 opacity-40" />No saved sessions yet.</div>}
		  {sessions.map(session => (
			<div key={session.id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
			  <Clock3 className="h-4 w-4 shrink-0 text-brand-500" />
			  <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{session.name}</p><p className="text-xs text-slate-500">{session.tabs.length} tab{session.tabs.length === 1 ? '' : 's'} · {new Date(session.updatedAt).toLocaleString()}</p></div>
			  <button onClick={() => onRestore(session)} title="Restore session" className="rounded-lg p-2 text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-950/40"><RotateCw className="h-4 w-4" /></button>
			  <button onClick={() => { const next = window.prompt('Rename session', session.name); if (next?.trim()) onRename(session.id, next.trim()); }} title="Rename session" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><Pencil className="h-4 w-4" /></button>
			  <button onClick={() => onDelete(session.id)} title="Delete session" className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"><Trash2 className="h-4 w-4" /></button>
			</div>
		  ))}
		</div>
	  </div>
	</div>
  );
};
