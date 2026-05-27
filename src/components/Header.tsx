import { useAppState } from '../store';
import { translations } from '../localization';
import { Shield, Globe, Users, Check, LayoutDashboard, Settings, LogOut } from 'lucide-react';
import { motion } from 'motion/react';

export default function Header({ currentTab, setCurrentTab }: { 
  currentTab: string, 
  setCurrentTab: (tab: string) => void 
}) {
  const { 
    language, 
    setLanguage, 
    currentUser, 
    simulateRoleChange,
    villages,
    logout
  } = useAppState();

  const t = translations[language];

  const roles = [
    { key: 'SUPER_ADMIN' as const, label: t.superAdmin, color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
    { key: 'VILLAGE_ADMIN' as const, label: t.villageAdmin, color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
    { key: 'MEMBER' as const, label: t.member, color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' }
  ];

  const currentVillageName = (villages && currentUser) ? villages.find(v => v.id === currentUser.village_id) : undefined;

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-50 shadow-md">
      {/* Test Role Simulator Banner */}
      <div className="bg-slate-950 px-4 py-2 border-b border-slate-800/60 hidden sm:block">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>{t.changeRole}:</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {roles.map((r) => (
              <button
                key={r.key}
                onClick={() => simulateRoleChange(r.key)}
                className={`px-3 py-1 rounded-full border text-[11px] font-medium transition-all cursor-pointer ${
                  currentUser.role === r.key 
                    ? 'bg-indigo-600/30 text-indigo-400 border-indigo-500 shadow-sm' 
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-300'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand / Marquee */}
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-indigo-800 via-purple-700 to-amber-500 flex items-center justify-center shadow-lg border border-white/20">
              <span className="font-bold text-lg tracking-tight text-white leading-none">BS</span>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight bg-gradient-to-r from-white via-indigo-100 to-amber-200 bg-clip-text text-transparent">
                {t.appName}
              </h1>
              <p className="text-[10px] sm:text-xs text-indigo-300/80 tracking-wide font-medium mt-0.5">
                {t.tagline}
              </p>
            </div>
          </div>

          {/* Configuration and Navigation Helpers */}
          <div className="flex items-center gap-3 self-stretch md:self-auto justify-between md:justify-end">
            
            {/* Language Toggle */}
            <button
              id="lang-toggle-btn"
              onClick={() => setLanguage(language === 'en' ? 'mr' : 'en')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 transition font-medium text-xs text-slate-200 cursor-pointer border border-slate-700"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-400" />
              <span>{language === 'en' ? 'मराठी' : 'English'}</span>
            </button>

            {/* Logout Button */}
            <button
              onClick={() => logout()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/30 text-xs font-bold text-red-400 hover:text-red-350 transition duration-300 cursor-pointer border border-red-900/20 shadow-md"
              title={language === 'en' ? 'Log Out of Gated Area' : 'लॉगआउट करा'}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'Exit' : 'बाहेर पडा'}</span>
            </button>

            {/* Profile Avatar indicator */}
            <div 
              onClick={() => setCurrentTab('profile')}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg hover:bg-slate-800/80 transition cursor-pointer border border-transparent hover:border-slate-800"
            >
              <div className="relative">
                <img 
                  src={currentUser?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'} 
                  alt={currentUser?.full_name || 'Member'} 
                  className="w-8 h-8 rounded-full border-2 border-indigo-500/80 object-cover"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-indigo-600 rounded-full border border-slate-900 flex items-center justify-center">
                  <Shield className="w-1.5 h-1.5 text-white" />
                </span>
              </div>
              <div className="text-left hidden sm:block">
                <h4 className="text-xs font-semibold max-w-[120px] truncate text-slate-200">{currentUser?.full_name || 'Anonymous User'}</h4>
                <p className="text-[9px] text-amber-400 font-medium tracking-wide uppercase">
                  {currentUser?.role === 'SUPER_ADMIN' && t.superAdmin}
                  {currentUser?.role === 'VILLAGE_ADMIN' && `${t.villageAdmin} (${currentVillageName ? (language === 'en' ? currentVillageName.name_en : currentVillageName.name_mr) : ''})`}
                  {currentUser?.role === 'MEMBER' && t.member}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Navigation Tabs */}
        <nav className="flex items-center gap-1.5 mt-5 overflow-x-auto pb-1 scrollbar-none border-t border-slate-800/60 pt-3">
          {[
            { id: 'feed', text: t.feed, count: null },
            { id: 'notices', text: t.notices, count: 'badge' },
            { id: 'polls', text: language === 'en' ? 'Opinion Polls' : 'मतचाचणी', count: null },
            { id: 'chat', text: language === 'en' ? 'Live Chat' : 'लाईव्ह चर्चा', count: null },
            { id: 'events', text: t.events, count: null },
            { id: 'jobs', text: t.educationJobs, count: null },
            { id: 'villages', text: t.villages, count: null },
            { id: 'members', text: t.searchMembers, count: null },
            { id: 'profile', text: t.profile, count: null },
          ].map((tab) => {
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                className={`relative px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold tracking-wide transition-all duration-300 whitespace-nowrap cursor-pointer ${
                  isActive 
                    ? 'text-white bg-indigo-600' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                {tab.text}
                {tab.id === 'notices' && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
                )}
                {isActive && (
                  <motion.div 
                    layoutId="activeTabOutline"
                    className="absolute inset-0 border border-white/20 rounded-xl pointer-events-none"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
