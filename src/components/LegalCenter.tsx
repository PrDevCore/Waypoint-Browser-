import React, { useState } from 'react';
import { FileText, X } from 'lucide-react';

interface LegalCenterProps {
  isOpen: boolean;
  onClose: () => void;
  required?: boolean;
  onAgree?: () => void;
  onDisagree?: () => void;
}

const PUBLISHER = 'Pr Dev Core Tech';
const LAST_UPDATED = 'December 2, 2026';

export const LegalCenter: React.FC<LegalCenterProps> = ({ isOpen, onClose, required = false, onAgree, onDisagree }) => {
  const [document, setDocument] = useState<'privacy' | 'terms'>('privacy');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/70 p-4" role="dialog" aria-modal="true" aria-labelledby="legal-title">
      <section className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <header className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-brand-500" />
            <div><h2 id="legal-title" className="text-lg font-semibold text-slate-900 dark:text-white">Legal Center</h2><p className="text-xs text-slate-500">Published by {PUBLISHER}</p></div>
          </div>
          {!required && <button onClick={onClose} aria-label="Close legal center" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-5 w-5" /></button>}
        </header>
        <nav className="flex gap-2 border-b border-slate-200 px-6 py-3 dark:border-slate-700">
          <button onClick={() => setDocument('privacy')} className={`rounded-lg px-3 py-1.5 text-sm ${document === 'privacy' ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}>Privacy Policy</button>
          <button onClick={() => setDocument('terms')} className={`rounded-lg px-3 py-1.5 text-sm ${document === 'terms' ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}>Terms & Conditions</button>
        </nav>
        <article className="overflow-y-auto px-6 py-5 text-sm leading-6 text-slate-700 dark:text-slate-300">
          {document === 'privacy' ? <>
            <h3 className="mb-1 text-xl font-semibold text-slate-900 dark:text-white">Privacy Policy</h3>
            <p className="mb-5 text-xs text-slate-500">Effective date: {LAST_UPDATED} · Publisher: {PUBLISHER}</p>
            <h4 className="font-semibold text-slate-900 dark:text-white">1. Scope and responsibility</h4>
            <p className="mb-4">This Privacy Policy explains how {PUBLISHER} handles information when you install or use Waypoint Browser (the “Software”). It applies to the desktop application and its integrated browsing and search features.</p>
            <h4 className="font-semibold text-slate-900 dark:text-white">2. Information handled</h4>
            <p className="mb-4">The Software may handle browser settings, bookmarks, browsing history, downloads, search queries, and diagnostic information needed to operate requested features. Optional workspace or network features may process information you choose to submit.</p>
            <h4 className="font-semibold text-slate-900 dark:text-white">3. Local storage and retention</h4>
            <p className="mb-4">Many settings and browser records are stored locally on your device. You control local retention through browser settings and operating-system controls. Pr Dev Core Tech does not receive locally stored browser data unless the Software or a feature expressly sends it to a configured service.</p>
            <h4 className="font-semibold text-slate-900 dark:text-white">4. SearXNG and third-party services</h4>
            <p className="mb-4">Search requests are sent to the configured self-hosted SearXNG instance at the time of use. Visited websites, search providers, proxy services, and other third parties operate under their own privacy notices and may collect information independently.</p>
            <h4 className="font-semibold text-slate-900 dark:text-white">5. Security and children</h4>
            <p className="mb-4">No software or transmission can be guaranteed completely secure. Keep your device, accounts, and configured services protected. The Software is not directed to children who are below the minimum age required by applicable law.</p>
            <h4 className="font-semibold text-slate-900 dark:text-white">6. Your choices and contact</h4>
            <p>You may clear local browser data, stop using the Software, or uninstall it at any time. For privacy questions or requests, contact Pr Dev Core Tech through the official support channel provided with your distribution of the Software.</p>
          </> : <>
            <h3 className="mb-1 text-xl font-semibold text-slate-900 dark:text-white">Terms & Conditions</h3>
            <p className="mb-5 text-xs text-slate-500">Effective date: {LAST_UPDATED} · Publisher: {PUBLISHER}</p>
            <h4 className="font-semibold text-slate-900 dark:text-white">1. Agreement</h4>
            <p className="mb-4">These Terms & Conditions form an agreement between you and {PUBLISHER} governing your use of Waypoint Browser. By selecting “I Agree,” installing, or using the Software, you accept these terms. If you do not agree, select “I Do Not Agree,” do not install or use the Software, and uninstall it if already installed.</p>
            <h4 className="font-semibold text-slate-900 dark:text-white">2. License and permitted use</h4>
            <p className="mb-4">Subject to these terms, Pr Dev Core Tech grants you a limited, non-exclusive, non-transferable, revocable license to use the Software for lawful purposes. You must not misuse the Software, interfere with its operation, bypass security controls, access systems without authorization, distribute malware, infringe rights, or violate applicable law.</p>
            <h4 className="font-semibold text-slate-900 dark:text-white">3. Third-party services and content</h4>
            <p className="mb-4">The Software provides access to third-party websites and services, including a configured SearXNG deployment. You are responsible for your activity and must follow the terms, licenses, and acceptable-use rules of those services. Pr Dev Core Tech does not control or guarantee third-party content, availability, or accuracy.</p>
            <h4 className="font-semibold text-slate-900 dark:text-white">4. Updates, availability, and support</h4>
            <p className="mb-4">Pr Dev Core Tech may update, modify, suspend, or discontinue features. The Software is provided on an “as available” basis, and uninterrupted operation, compatibility, search results, or error-free performance is not guaranteed.</p>
            <h4 className="font-semibold text-slate-900 dark:text-white">5. Disclaimers and limitation of liability</h4>
            <p className="mb-4">To the maximum extent permitted by law, the Software is provided without warranties, express or implied. Pr Dev Core Tech is not liable for indirect, incidental, special, consequential, or loss-of-data damages arising from or related to use of the Software, except where liability cannot lawfully be excluded.</p>
            <h4 className="font-semibold text-slate-900 dark:text-white">6. Changes and termination</h4>
            <p>These terms may be updated from time to time. Your continued use after an effective update constitutes acceptance where permitted by law. Your license ends automatically if you breach these terms; you must then stop using and remove the Software.</p>
          </>}
          <p className="mt-6 border-t border-slate-200 pt-4 text-xs text-slate-500 dark:border-slate-700">This template is provided for Pr Dev Core Tech’s product documentation and is not legal advice. Before distribution, have qualified counsel adapt it to the publisher’s legal entity, contact details, governing law, jurisdictions, data practices, and regulatory obligations.</p>
          {required && <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-slate-700"><button onClick={onDisagree} className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950/30">I Do Not Agree</button><button onClick={onAgree} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">I Agree</button></div>}
        </article>
      </section>
    </div>
  );
};
