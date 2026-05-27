import { useState, useEffect } from 'react';
import { AppStateProvider, useAppState } from './store';
import FeedSection from './components/FeedSection';
import NoticesSection from './components/NoticesSection';
import EventsSection from './components/EventsSection';
import JobsSection from './components/JobsSection';
import ProfileSection from './components/ProfileSection';
import PollsSection from './components/PollsSection';
import ChatSection from './components/ChatSection';
import LoginGateway from './components/LoginGateway';
import GatedPurposePage from './components/GatedPurposePage';
import ErrorBoundary from './components/ErrorBoundary';

// Lucide Icons for high quality smartphone design
import { 
  Home, 
  MessageSquare, 
  Bell, 
  Briefcase, 
  User, 
  Wifi, 
  Battery, 
  Signal, 
  Download, 
  X, 
  Check, 
  ShieldCheck, 
  HelpCircle,
  Smartphone,
  CheckCircle,
  Sliders,
  Sparkles,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function AppContent() {
  const [currentTab, setCurrentTab] = useState<string>('feed');
  const [selectedMediaUrl, setSelectedMediaUrl] = useState<string | null>(null);
  const [downloadStep, setDownloadStep] = useState<'idle' | 'progress' | 'success'>('idle');
  const [downloadProgress, setDownloadProgress] = useState(0);

  // Sub-tab filters for combined categories (keeps user interface clean)
  const [noticeSubcat, setNoticeSubcat] = useState<'announcements' | 'events' | 'polls'>('announcements');
  const [eduSubcat, setEduSubcat] = useState<'scholarships' | 'careers'>('scholarships');

  // Device orientation simulation mode
  const [deviceFrameMode, setDeviceFrameMode] = useState<boolean>(true);

  const { language, isLoggedIn, currentUser, setLanguage, logout } = useAppState();

  // Simulated live clock state in status bar
  const [statusBarTime, setStatusBarTime] = useState<string>('12:00');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const hrs = now.getHours();
      const mins = now.getMinutes();
      setStatusBarTime(`${hrs < 10 ? '0' + hrs : hrs}:${mins < 10 ? '0' + mins : mins}`);
    };
    update();
    const interval = setInterval(update, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!isLoggedIn) {
    return <LoginGateway />;
  }

  // Gating check: if user has no village assigned and is not super admin
  const isGated = !currentUser.village_id || currentUser.village_id === '';
  const isSuperAdmin = currentUser.role === 'SUPER_ADMIN';

  if (isGated && !isSuperAdmin) {
    return <GatedPurposePage />;
  }

  const handleSimulatedDownload = () => {
    setDownloadStep('progress');
    setDownloadProgress(10);
    
    const interval = setInterval(() => {
      setDownloadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setDownloadStep('success');
          return 100;
        }
        return prev + 30;
      });
    }, 400);
  };

  const handleCloseLightbox = () => {
    setSelectedMediaUrl(null);
    setDownloadStep('idle');
    setDownloadProgress(0);
  };

  // Content renderer for active bottom tab
  const renderTabContent = () => {
    switch (currentTab) {
      case 'feed':
        return <FeedSection onViewMedia={setSelectedMediaUrl} />;
      
      case 'chat':
        return <ChatSection />;
      
      case 'notices_events':
        return (
          <div className="space-y-4">
            {/* Segmented Top Selection Pills */}
            <div className="bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800 flex items-center justify-between gap-1 overflow-x-auto scrollbar-none sticky top-0 z-10 backdrop-blur-md">
              <button
                onClick={() => setNoticeSubcat('announcements')}
                className={`flex-1 py-2 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer text-center ${
                  noticeSubcat === 'announcements'
                    ? 'bg-indigo-650 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white hover:bg-slate-850'
                }`}
              >
                {language === 'en' ? 'Announcements' : 'अधिसूचना'}
              </button>
              <button
                onClick={() => setNoticeSubcat('events')}
                className={`flex-1 py-2 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer text-center ${
                  noticeSubcat === 'events'
                    ? 'bg-indigo-650 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white hover:bg-slate-850'
                }`}
              >
                {language === 'en' ? 'Live Events' : 'कार्यक्रम'}
              </button>
              <button
                onClick={() => setNoticeSubcat('polls')}
                className={`flex-1 py-2 px-3 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all cursor-pointer text-center ${
                  noticeSubcat === 'polls'
                    ? 'bg-indigo-650 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white hover:bg-slate-850'
                }`}
              >
                {language === 'en' ? 'Opinion Polls' : 'मतदान'}
              </button>
            </div>

            {/* Sub-tab viewport */}
            <div className="min-h-[460px]">
              {noticeSubcat === 'announcements' && <NoticesSection onViewMedia={setSelectedMediaUrl} />}
              {noticeSubcat === 'events' && <EventsSection />}
              {noticeSubcat === 'polls' && <PollsSection />}
            </div>
          </div>
        );

      case 'edu_jobs':
        return (
          <div className="space-y-4">
            {/* Segmented Top Selection Pills */}
            <div className="bg-slate-900/90 p-1 rounded-2xl border border-slate-800 flex items-center justify-between gap-1 sticky top-0 z-10 backdrop-blur-md">
              <button
                onClick={() => setEduSubcat('scholarships')}
                className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${
                  eduSubcat === 'scholarships'
                    ? 'bg-indigo-650 text-white shadow'
                    : 'text-slate-400 hover:text-white hover:bg-slate-850'
                }`}
              >
                {language === 'en' ? 'Education Schemes' : 'शिष्यवृत्ती योजना'}
              </button>
              <button
                onClick={() => setEduSubcat('careers')}
                className={`flex-1 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer text-center ${
                  eduSubcat === 'careers'
                    ? 'bg-indigo-650 text-white shadow'
                    : 'text-slate-400 hover:text-white hover:bg-slate-850'
                }`}
              >
                {language === 'en' ? 'Job Openings' : 'रोजगार संधी'}
              </button>
            </div>

            {/* Sub-tab viewport */}
            <div className="min-h-[460px]">
              {eduSubcat === 'scholarships' ? (
                /* Dynamic Custom Scholarship and benefits loader list */
                <JobsSection category="scholarship" />
              ) : (
                /* Core interactive jobs carrier lists with quick entries */
                <JobsSection category="job" />
              )}
            </div>
          </div>
        );

      case 'profile':
        return <ProfileSection />;

      default:
        return <FeedSection onViewMedia={setSelectedMediaUrl} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans transition-all relative overflow-x-hidden selection:bg-indigo-500 selection:text-white select-none">
      
      {/* 🚀 DECORATIVE DESKTOP BACKGROUND */}
      <div className="absolute inset-x-0 top-0 h-[600px] bg-gradient-to-b from-indigo-900/10 via-purple-900/5 to-transparent pointer-events-none blur-3xl z-0" />
      <div className="absolute -left-60 top-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="absolute -right-60 bottom-1/4 w-[500px] h-[500px] bg-emerald-500/3 rounded-full blur-3xl pointer-events-none z-0" />

      {/* DESKTOP CONFIG BAR - Renders only on wide screens */}
      <div className="hidden md:flex relative max-w-5xl mx-auto w-full px-6 pt-4 items-center justify-between border-b border-slate-900 pb-3 z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-tr from-indigo-600 to-indigo-505 rounded-xl shadow-lg shadow-indigo-600/10">
            <Award className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="block text-xs font-black uppercase text-indigo-400 tracking-widest font-mono">PUNE DISTRICT COMMUNE</span>
            <span className="block text-sm font-bold text-slate-100">पुणे भीम शक्ती संघटन डिजिटल ॲप</span>
          </div>
        </div>

        {/* Quick developer simulation switches */}
        <div className="flex items-center gap-3 bg-slate-900/60 p-1.5 px-3 rounded-2xl border border-slate-800">
          <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 mr-2">
            <Sliders className="w-3.5 h-3.5 text-indigo-400" />
            <span>Interactive Simulator:</span>
          </span>

          {/* Frame visualizer toggle */}
          <button 
            onClick={() => setDeviceFrameMode(!deviceFrameMode)}
            className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition flex items-center gap-1 cursor-pointer ${
              deviceFrameMode 
                ? 'bg-indigo-600 text-white' 
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>{deviceFrameMode ? 'Phone Frame: ON' : 'Edge-To-Edge'}</span>
          </button>

          {/* Quick Language Toggle */}
          <button 
            onClick={() => setLanguage(language === 'en' ? 'mr' : 'en')}
            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:text-white rounded-lg text-[10px] font-black uppercase tracking-wide transition cursor-pointer"
          >
            🇮🇳 {language === 'en' ? 'मराठी' : 'ENGLISH'}
          </button>

          {/* Role pill indicator */}
          <span className="text-[9px] bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-800 text-amber-400 font-black tracking-widest uppercase">
            {currentUser.role} View
          </span>
        </div>
      </div>

      {/* 📱 CENTRAL RESPONSIVE WRAPPER (Smartphone Mockup vs fluid native mobile) */}
      <div className="flex-1 flex items-center justify-center py-4 md:py-8 z-10 px-4 sm:px-6">
        
        <div className={`transition-all duration-500 w-full ${
          deviceFrameMode 
            ? 'md:max-w-[420px] md:h-[840px] md:border-[10px] md:border-slate-900 md:rounded-[44px] md:bg-slate-950 md:shadow-[0_0_80px_rgba(99,102,241,0.18)] md:flex md:flex-col md:overflow-hidden relative'
            : 'max-w-4xl min-h-[750px] flex flex-col bg-slate-950/40 border border-slate-900 rounded-3xl p-2 md:p-6'
        }`}>

          {/* SMARTPHONE PHYSICAL CAMERA NOTCH / SPEAKER GRILL - Only on frame mode desktop */}
          {deviceFrameMode && (
            <div className="hidden md:block absolute top-0 inset-x-0 h-6 bg-slate-950 z-50">
              <div className="w-36 h-4 bg-black rounded-b-2xl mx-auto relative flex items-center justify-center">
                {/* Speaker pill */}
                <div className="w-12 h-1 bg-slate-800 rounded-full mb-1"></div>
                {/* Camera dot */}
                <div className="w-2.5 h-2.5 bg-indigo-950/80 rounded-full border border-indigo-900/20 absolute right-6 mb-1"></div>
              </div>
            </div>
          )}

          {/* SMARTPHONE STATUS BAR - Optimized for both frame mode and portable viewport */}
          <div className={`px-5 pt-7 pb-2.5 bg-slate-950 flex items-center justify-between border-b border-slate-900 text-slate-400 font-sans ${
            deviceFrameMode ? 'md:pt-8' : 'pt-4'
          }`}>
            <span className="text-[11px] font-black tracking-widest text-slate-200 uppercase font-mono flex items-center gap-1.5">
              <span>{statusBarTime}</span>
              <Sparkles className="w-3 h-3 text-indigo-400 animate-pulse" />
            </span>

            {/* Active Network Carrier Banner */}
            <span className="text-[9px] font-black tracking-widest text-indigo-455 uppercase text-slate-400 truncate max-w-[124px]">
              {language === 'en' ? 'Bhim Shakti' : 'भीम शक्ती नेटवर्क'}
            </span>

            <div className="flex items-center gap-1.5">
              <Signal className="w-3 h-3 text-slate-300" />
              <Wifi className="w-3 h-3 text-slate-350" />
              <div className="flex items-center gap-1">
                <span className="text-[9px] font-mono font-bold">84%</span>
                <Battery className="w-4 h-4 text-emerald-400 fill-emerald-500/20" />
              </div>
            </div>
          </div>

          {/* APPLICATION HEADER (Title & Quick Language change toggle) */}
          <div className="bg-slate-950 px-5 py-4 border-b border-slate-900 flex items-center justify-between gap-3 shrink-0">
            <div>
              <h1 className="text-sm font-black text-white tracking-wider flex items-center gap-1.5">
                <span className="bg-indigo-600 text-white p-1 rounded font-serif uppercase text-xs">BP</span>
                <span>Bhim Sanghatan</span>
              </h1>
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">
                {currentUser.village_id === 'all' 
                  ? 'Pune District Central Forum' 
                  : `Wagholi Local Circle • ${currentUser.full_name.split(' ')[0]}`}
              </p>
            </div>

            {/* Portable View header items */}
            <div className="flex items-center gap-2">
              {/* Language toggle for mobile viewports */}
              <button
                onClick={() => setLanguage(language === 'en' ? 'mr' : 'en')}
                className="md:hidden text-[9px] font-black bg-slate-900 border border-slate-800 text-indigo-400 p-1 px-2.5 rounded-lg font-mono uppercase tracking-widest cursor-pointer"
              >
                {language === 'en' ? 'मराठी' : 'EN'}
              </button>

              <button 
                onClick={logout}
                title="Disconnect ProfileSession"
                className="p-2 bg-slate-900 hover:bg-slate-850 hover:text-rose-400 border border-slate-800 rounded-xl transition cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 📱 MIDDLE SCROLLABLE VIEWPORT (Renders current screen content) */}
          <div className="flex-1 overflow-y-auto bg-slate-950/40 p-4 scrollbar-none flex flex-col justify-start">
            
            {/* Smooth transition tab presentation wrapper */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTab}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="flex-1 w-full flex flex-col justify-start"
              >
                {renderTabContent()}
              </motion.div>
            </AnimatePresence>

          </div>

          {/* 📱 NATIVE BOTTOM APPS CONTAINER BAR (Standard mobile layout) */}
          <div className="bg-slate-950 border-t border-slate-900 py-2.5 px-4 flex items-center justify-around gap-2 shrink-0 select-none">
            
            {/* Feed tab icon */}
            <button
              onClick={() => setCurrentTab('feed')}
              className={`flex flex-col items-center gap-1 flex-1 transition cursor-pointer py-1 ${
                currentTab === 'feed' ? 'text-indigo-400 scale-105' : 'text-slate-500 hover:text-slate-205'
              }`}
            >
              <Home className={`w-5 h-5 ${currentTab === 'feed' ? 'stroke-[2.5px]' : 'stroke-1.5'}`} />
              <span className="text-[8.5px] font-black uppercase tracking-wider">{language === 'en' ? 'Feed' : 'फीड'}</span>
            </button>

            {/* WhatsApp Chat tab icon */}
            <button
              onClick={() => setCurrentTab('chat')}
              className={`flex flex-col items-center gap-1 flex-1 transition cursor-pointer py-1 relative ${
                currentTab === 'chat' ? 'text-indigo-400 scale-105' : 'text-slate-500 hover:text-slate-205'
              }`}
            >
              <MessageSquare className={`w-5 h-5 ${currentTab === 'chat' ? 'stroke-[2.5px]' : 'stroke-1.5'}`} />
              <span className="text-[8.5px] font-black uppercase tracking-wider">{language === 'en' ? 'Chat' : 'चर्चा'}</span>
              
              {/* WhatsApp small active simulated notification dot */}
              <span className="absolute top-0.5 right-6 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-slate-950 flex items-center justify-center text-[7px] text-white font-bold">1</span>
            </button>

            {/* Unified Notices, Events & Polls tab icon */}
            <button
              onClick={() => setCurrentTab('notices_events')}
              className={`flex flex-col items-center gap-1 flex-1 transition cursor-pointer py-1 relative ${
                currentTab === 'notices_events' ? 'text-indigo-400 scale-105' : 'text-slate-500 hover:text-slate-205'
              }`}
            >
              <Bell className={`w-5 h-5 ${currentTab === 'notices_events' ? 'stroke-[2.5px]' : 'stroke-1.5'}`} />
              <span className="text-[8.5px] font-black uppercase tracking-wider truncate max-w-[50px]">
                {language === 'en' ? 'Bulletins' : 'घोषणा'}
              </span>
            </button>

            {/* Edu Benefits & Jobs careers listing tab icon */}
            <button
              onClick={() => setCurrentTab('edu_jobs')}
              className={`flex flex-col items-center gap-1 flex-1 transition cursor-pointer py-1 ${
                currentTab === 'edu_jobs' ? 'text-indigo-400 scale-105' : 'text-slate-500 hover:text-slate-250'
              }`}
            >
              <Briefcase className={`w-5 h-5 ${currentTab === 'edu_jobs' ? 'stroke-[2.5px]' : 'stroke-1.5'}`} />
              <span className="text-[8.5px] font-black uppercase tracking-wider truncate max-w-[50px]">
                {language === 'en' ? 'Careers' : 'संधी'}
              </span>
            </button>

            {/* settings-profile & birthday systems tab icon */}
            <button
              onClick={() => setCurrentTab('profile')}
              className={`flex flex-col items-center gap-1 flex-1 transition cursor-pointer py-1 relative ${
                currentTab === 'profile' ? 'text-indigo-400 scale-105' : 'text-slate-500 hover:text-slate-250'
              }`}
            >
              <User className={`w-5 h-5 ${currentTab === 'profile' ? 'stroke-[2.5px]' : 'stroke-1.5'}`} />
              <span className="text-[8.5px] font-black uppercase tracking-wider">{language === 'en' ? 'Profile' : 'प्रोफाईल'}</span>
            </button>

          </div>

          {/* SMARTPHONE BOTTOM PHYSICAL SYSTEM GESTURES INDICATOR LINE */}
          {deviceFrameMode && (
            <div className="hidden md:block bg-slate-950 py-1 flex-shrink-0">
              <div className="w-28 h-1 bg-slate-700/80 rounded-full mx-auto mb-1"></div>
            </div>
          )}

        </div>
      </div>

      {/* FOOTER GENERAL BRANDING */}
      <footer className="py-4 text-center text-[10px] text-slate-600 border-t border-slate-900/60 mt-auto select-none z-10">
        <div className="max-w-xl mx-auto px-4 flex flex-col items-center gap-1">
          <p className="flex items-center gap-1 justify-center">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500/80" />
            <span>© 2026 पुणे भीम शक्ती संघटना (Pune Bhim Shakti Sanghatan)</span>
          </p>
          <p className="text-[9px] tracking-wide text-slate-700">
            Education • Unity • Progress • Social Justice Support System App
          </p>
        </div>
      </footer>

      {/* 🖼️ FULL-SCREEN PORTFOLIO MEDIA LIGHTBOX overlay */}
      <AnimatePresence>
        {selectedMediaUrl && (
          <div className="fixed inset-0 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 z-100">
            <div className="absolute inset-0 cursor-zoom-out" onClick={handleCloseLightbox} />

            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative max-w-4xl w-full aspect-video rounded-3xl overflow-hidden border border-slate-850 bg-slate-950 shadow-2xl z-30 flex flex-col justify-between"
            >
              {/* Media viewer view block */}
              <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
                <img 
                  src={selectedMediaUrl} 
                  alt="High fidelity community post media layout" 
                  className="max-h-full max-w-full object-contain pointer-events-none select-none"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Lightbox controller triggers bar */}
              <div className="bg-slate-900 p-4 border-t border-slate-800 flex items-center justify-between gap-4">
                <div className="text-left text-xs">
                  <span className="font-bold text-slate-300 block">Verified Media Document</span>
                  <span className="text-[10px] text-slate-500">Official attachment record</span>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={handleSimulatedDownload}
                    disabled={downloadStep !== 'idle'}
                    className={`px-4.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center gap-1.5 cursor-pointer select-none ${
                      downloadStep === 'progress'
                        ? 'bg-slate-850 text-indigo-400 border border-slate-800 cursor-not-allowed'
                        : downloadStep === 'success'
                        ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                    }`}
                  >
                    {downloadStep === 'progress' ? (
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></span>
                        <span>Saving {downloadProgress}%</span>
                      </span>
                    ) : downloadStep === 'success' ? (
                      <span className="flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>Saved to Gallery</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <Download className="w-3.5 h-3.5" />
                        <span>Save to Gallery</span>
                      </span>
                    )}
                  </button>

                  <button 
                    onClick={handleCloseLightbox}
                    className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppStateProvider>
        <AppContent />
      </AppStateProvider>
    </ErrorBoundary>
  );
}
