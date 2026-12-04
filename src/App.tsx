import { useEffect, useState } from 'react';
import { TabType } from './types';
import { applyAccentPalette, readStoredTheme, writeStoredTheme } from './data/themes';
import { VPN_LOCATIONS } from './data/vpn';
import { useVpnProxy } from './lib/vpn';
import { Navbar } from './components/Navbar';
import { BrowserView } from './components/BrowserView';
import { WorkflowBoard } from './components/WorkflowBoard';
import { CollaborativeDocs } from './components/CollaborativeDocs';
import { TeamHub } from './components/TeamHub';
import { VpnHub } from './components/VpnHub';
import { SearxngHealthBanner } from './components/SearxngHealthBanner';
import { ThemeCustomizer } from './components/ThemeCustomizer';
import { LegalCenter } from './components/LegalCenter';
import { SideTray } from './components/SideTray';
import { useAuth } from './contexts/AuthContext';
import Login from './pages/Login';

function WorkspaceSignIn({ onCancel }: { onCancel: () => void }) {
  const [showLogin, setShowLogin] = useState(false);
  if (showLogin) return <Login onCancel={() => setShowLogin(false)} />;
  return (
    <div className="flex min-h-[calc(100vh-65px)] items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Workspace sign-in required</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Browsing and SearXNG search are available without an account. Sign in only when you want to use workspace features.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={onCancel} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300">Back to browser</button>
          <button onClick={() => setShowLogin(true)} className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500">Sign in</button>
        </div>
      </div>
    </div>
  );
}

function AppShell() {
  const { user } = useAuth();
  const storedTheme = readStoredTheme();
  const [activeTab, setActiveTab] = useState<TabType>('browser');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [accentColor, setAccentColor] = useState<string>(storedTheme.accentColor);
  const [bgTheme, setBgTheme] = useState<string>(storedTheme.bgTheme);
  const [themeModalOpen, setThemeModalOpen] = useState<boolean>(false);
  const [legalCenterOpen, setLegalCenterOpen] = useState<boolean>(false);
  const [sideTrayOpen, setSideTrayOpen] = useState(false);
  const [consentRequired, setConsentRequired] = useState(() => localStorage.getItem('waypoint.legal.consent.v1') !== 'accepted');

  // Real VPN proxy state
  const { vpnState, proxyConfigs, proxyConfigError, saveProxyConfig, removeProxyConfig, connect, disconnect } = useVpnProxy();
  const vpnEnabled = vpnState.status === 'connected';
  const activeVpnLocation = vpnState.activeLocation;

  useEffect(() => { applyAccentPalette(accentColor); }, [accentColor]);
  useEffect(() => { writeStoredTheme({ accentColor, bgTheme }); }, [accentColor, bgTheme]);

  useEffect(() => {
    if (bgTheme === 'arctic' || bgTheme === 'white') {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    } else {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, [bgTheme]);

  const getBgClass = () => {
    switch (bgTheme) {
      case 'arctic': return 'bg-slate-50 text-slate-900';
      case 'white': return 'bg-white text-slate-900';
      case 'obsidian': return 'bg-black text-slate-100';
      default: return 'bg-slate-950 text-slate-100';
    }
  };

  return (
    <div className={`min-h-screen ${getBgClass()} font-sans transition-colors`}>
      <SearxngHealthBanner />
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isDarkMode={isDarkMode}
        setIsDarkMode={(dark) => {
          setIsDarkMode(dark);
          setBgTheme(dark ? 'obsidian' : 'arctic');
        }}
        vpnState={vpnState}
        onOpenThemeModal={() => setThemeModalOpen(true)}
        onOpenLegalCenter={() => setLegalCenterOpen(true)}
        onOpenSideTray={() => setSideTrayOpen(true)}
      />
      <SideTray
        isOpen={sideTrayOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        vpnState={vpnState}
        onClose={() => setSideTrayOpen(false)}
      />
      <LegalCenter
        isOpen={legalCenterOpen || consentRequired}
        onClose={() => setLegalCenterOpen(false)}
        required={consentRequired}
        onAgree={() => { localStorage.setItem('waypoint.legal.consent.v1', 'accepted'); setConsentRequired(false); }}
        onDisagree={() => window.close()}
      />

      <main>
        {activeTab === 'browser' && (
          <BrowserView
            vpnEnabled={vpnEnabled}
            setVpnEnabled={(enabled) => { if (!enabled) disconnect(); }}
            vpnLocations={VPN_LOCATIONS}
            activeVpnLocation={activeVpnLocation}
            setActiveVpnLocation={(loc) => connect(loc)}
          />
        )}
        {activeTab !== 'browser' && !user && <WorkspaceSignIn onCancel={() => setActiveTab('browser')} />}
        {activeTab === 'workflow' && user && <WorkflowBoard />}
        {activeTab === 'docs' && user && <CollaborativeDocs />}
        {activeTab === 'team' && user && <TeamHub activeVpnLocation={activeVpnLocation} />}
        {activeTab === 'vpn' && user && (
          <VpnHub
            vpnState={vpnState}
            vpnLocations={VPN_LOCATIONS}
            proxyConfigs={proxyConfigs}
            proxyConfigError={proxyConfigError}
            onConnect={connect}
            onDisconnect={disconnect}
            onSaveProxyConfig={saveProxyConfig}
            onRemoveProxyConfig={removeProxyConfig}
          />
        )}
      </main>

      <ThemeCustomizer
        isOpen={themeModalOpen}
        onClose={() => setThemeModalOpen(false)}
        accentColor={accentColor}
        setAccentColor={setAccentColor}
        bgTheme={bgTheme}
        setBgTheme={setBgTheme}
      />
    </div>
  );
}

export default function App() {
  return <AppShell />;
}
