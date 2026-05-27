import React, { useState } from 'react';
import { useAppState } from '../store';
import { Key, Globe, LogOut, ShieldCheck, Heart, Sparkles, BookOpen, Flame, Compass, ArrowRight, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function GatedPurposePage() {
  const { 
    language, 
    setLanguage, 
    currentUser, 
    logout, 
    activateVillageWithCode,
    villages,
    adminCodes,
    memberCodes
  } = useAppState();

  const [code, setCode] = useState('');
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [successStatus, setSuccessStatus] = useState<string | null>(null);
  const [showCheatSheet, setShowCheatSheet] = useState(false);
  const [showCode, setShowCode] = useState(false);

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorStatus(null);
    setSuccessStatus(null);

    if (!code.trim()) {
      setErrorStatus(language === 'en' ? 'Village Access Code is required' : 'गावाचा प्रवेश कोड आवश्यक आहे');
      return;
    }

    const result = activateVillageWithCode(code);
    if (result.success) {
      setSuccessStatus(language === 'en' ? 'Access approved! Redirecting you...' : 'प्रवेश मंजूर! पुढे जात आहोत...');
    } else {
      setErrorStatus(language === 'en' ? result.errorEn! : result.errorMr!);
    }
  };

  const handleApplyCheatCode = (cheatCode: string) => {
    setCode(cheatCode);
    setErrorStatus(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-x-hidden font-sans select-none">
      
      {/* Background radial glows */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-650/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-650/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top sticky-like compact bar */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-indigo-650 flex items-center justify-center font-black text-sm text-white">BS</div>
            <span className="font-extrabold text-xs sm:text-sm tracking-tight text-white">
              {language === 'en' ? 'Bhim Shakti Sanghatan' : 'भीम शक्ती संघटन'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Language toggle */}
            <button
              onClick={() => setLanguage(language === 'en' ? 'mr' : 'en')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-[10px] font-bold text-slate-300 transition cursor-pointer"
            >
              <Globe className="w-3 h-3 text-indigo-400" />
              <span>{language === 'en' ? 'मराठी' : 'English'}</span>
            </button>

            {/* Logout button */}
            <button
              onClick={logout}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-red-950/20 hover:bg-red-950/40 border border-red-500/20 hover:border-red-500/30 text-[10.5px] font-extrabold text-red-400 transition cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>{language === 'en' ? 'Exit/Logout' : 'बाहेर पडा'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main content body */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 md:py-12 space-y-10 relative z-10">

        {/* Welcome Profile Bar */}
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900 border border-slate-800/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5 flex-col sm:flex-row text-center sm:text-left">
            <img 
              src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'}
              alt={currentUser.full_name} 
              className="w-12 h-12 rounded-full object-cover border-2 border-indigo-500 shadow-md"
              referrerPolicy="no-referrer"
            />
            <div>
              <p className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-wide">
                {language === 'en' ? 'REGISTRATION SUCCESSFUL' : 'नोंदणी यशस्वी झाली'}
              </p>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-1 justify-center sm:justify-start">
                <span>{currentUser.full_name}</span>
                <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-medium">@{currentUser.email?.split('@')[0]}</span>
              </h2>
              <p className="text-xs text-slate-400">
                {currentUser.phone} | {currentUser.email}
              </p>
            </div>
          </div>
          <div className="px-3.5 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-[10.5px] font-bold flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
            <span>{language === 'en' ? 'Step 1 of 2 Complete' : 'टप्पा १ पूर्ण'}</span>
          </div>
        </motion.div>

        {/* Group Purpose & Info Block */}
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {language === 'en' ? 'Bhim Shakti Sanghatan (BSS) Mission' : 'भीम शक्ती संघटन (BSS) ध्येय व उद्दिष्ट्ये'}
            </h2>
            <p className="text-xs sm:text-sm text-indigo-300 max-w-2xl mx-auto leading-relaxed">
              {language === 'en' 
                ? 'Empowering regional youth and organizing community welfare structures based on principles of Unity, Education, Equality, and Social Upliftment.'
                : 'एकता, शिक्षण, समता आणि सामाजिक प्रगती या आदर्शांवर आधारित युवक सक्षमीकरण आणि गावपातळीवरील लोककल्याणकारी संघटन.'}
            </p>
            <div className="w-12 h-1 bg-indigo-500 mx-auto rounded-full mt-3" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mt-6">
            {/* Core Value 1 */}
            <motion.div 
              whileHover={{ y: -3 }}
              className="bg-slate-900 border border-slate-850 p-5 rounded-2xl space-y-3"
            >
              <div className="h-10 w-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-400 border border-orange-500/15">
                <Flame className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-100 uppercase tracking-wider">
                {language === 'en' ? '1. Unity & Equality' : '१. संघटन आणि समता'}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {language === 'en' 
                  ? 'Fostering immense social harmony, legal awareness, and constitutional liberty across rural and urban Pune districts.'
                  : 'संपूर्ण पुणे वि भागात कायदेशीर हक्क, घटनात्मक जाणीव आणि बंधुभाव वाढवून समाज संघटित करणे.'}
              </p>
            </motion.div>

            {/* Core Value 2 */}
            <motion.div 
              whileHover={{ y: -3 }}
              className="bg-slate-900 border border-slate-850 p-5 rounded-2xl space-y-3"
            >
              <div className="h-10 w-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/15">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-100 uppercase tracking-wider">
                {language === 'en' ? '2. Higher Education' : '२. शैक्षणिक गुणवत्ता'}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {language === 'en' 
                  ? 'Providing access to free UPSC/MPSC coaching, computer courses, professional guidance seminars, and youth development scholarships.'
                  : 'होतकरू विद्यार्थ्यांना मोफत स्पर्धा परीक्षा मार्गदर्शन, संगणक तंत्रज्ञान व उच्च शिक्षणासाठी विशेष सहकार्य मिळवून देणे.'}
              </p>
            </motion.div>

            {/* Core Value 3 */}
            <motion.div 
              whileHover={{ y: -3 }}
              className="bg-slate-900 border border-slate-850 p-5 rounded-2xl space-y-3"
            >
              <div className="h-10 w-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/15">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-100 uppercase tracking-wider">
                {language === 'en' ? '3. Local Prosperity' : '३. स्थानिक सक्षमीकरण'}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                {language === 'en' 
                  ? 'Coordinating village water grids, medical camps, sanitization drives, and direct employment programs securely.'
                  : 'ग्राम पातळीवर पाणी टंचाई निवारण, मोफत आरोग्य शिबिरे, परिसर स्वच्छता आणि युवक स्वयंरोजगार संधी उपलब्ध करणे.'}
              </p>
            </motion.div>
          </div>
        </div>

        {/* Gated Code Action Area */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl max-w-md mx-auto relative overflow-hidden"
        >
          <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-500" />
          
          <div className="space-y-4 text-center">
            <div className="inline-flex p-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-2xl mx-auto">
              <Key className="w-5 h-5 text-amber-400 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">
                {language === 'en' ? 'Activate Village Grid Access' : 'ग्राम डिजिटल प्रवेश सक्षम करा'}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">
                {language === 'en'
                  ? 'Please enter your unique Village Access Code below to connect with your local community. If you do not have a code, request one from your coordinator.'
                  : 'आपल्या गावाची माहिती व चालू घडामोडी पाहण्यासाठी दिलेला अनन्य संकेत कोड खाली भरा. कोड नसल्यास ग्राम समिती प्रमुखांशी संपर्क साधा.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleCodeSubmit} className="space-y-4 mt-6">
            
            {errorStatus && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-3 bg-red-500/15 border border-red-500/20 text-red-400 text-xs font-semibold rounded-xl"
              >
                ⚠️ {errorStatus}
              </motion.div>
            )}

            {successStatus && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-3 bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-xl"
              >
                ✅ {successStatus}
              </motion.div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider">
                  {language === 'en' ? 'Village Access Code' : 'ग्राम संकेत प्रविष्टी कोड'}
                </label>
                <button
                  type="button"
                  onClick={() => setShowCode(!showCode)}
                  className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold cursor-pointer"
                >
                  {showCode ? (language === 'en' ? 'Hide' : 'लपवा') : (language === 'en' ? 'Show' : 'दाखवा')}
                </button>
              </div>

              <div className="relative">
                <Key className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                <input 
                  type={showCode ? 'text' : 'password'}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder={language === 'en' ? 'e.g. WAG-11-MEM' : 'उदा. WAG-11-MEM'}
                  className="bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-100 placeholder:text-slate-600 rounded-xl pl-10 pr-10 py-3.5 text-xs text-center font-mono tracking-wider w-full focus:outline-none focus:border-indigo-550 transition"
                />
              </div>
              <p className="text-[10px] text-slate-500 mt-2 text-center leading-normal">
                {language === 'en' 
                  ? 'Entering valid Admin code will unlock Village Coordinator clearance.'
                  : 'योग्य संकेत कोड प्रविष्ट करताच तुमचे समुदाय विचारमंच आणि स्थानिक फीड सक्रिय होईल.'}
              </p>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition shadow-lg shadow-indigo-950/40"
            >
              <span>{language === 'en' ? 'Activate My Connection' : 'गावाचे संघटन सक्रिय करा'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </motion.div>

        {/* Demo Code helper toggler */}
        <div className="max-w-md mx-auto">
          <button
            onClick={() => setShowCheatSheet(!showCheatSheet)}
            className="w-full py-3.5 bg-slate-900 border border-slate-850 hover:border-slate-800 rounded-2xl text-[11px] font-bold text-slate-400 hover:text-slate-200 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>
              {showCheatSheet
                ? (language === 'en' ? 'Hide Registered Demonstration Codes' : 'चाचणी कोड संकेत सूची लपवा')
                : (language === 'en' ? 'Show Demonstration Village Codes (For Verification)' : 'गावाचे प्रवेश कोड बघा (चाचणीसाठी मदत)')}
            </span>
          </button>

          <AnimatePresence>
            {showCheatSheet && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-slate-900/60 border border-slate-805 rounded-2xl p-4 text-left space-y-3 mt-3.5"
              >
                <div className="border-b border-slate-800 pb-2">
                  <h4 className="text-[10.5px] font-black uppercase text-indigo-400 tracking-wider">
                    {language === 'en' ? 'Village Access Codes Registry' : 'मर्यादित ग्राम प्रवेश सूची कोड'}
                  </h4>
                  <p className="text-[9.5px] text-slate-500 leading-normal mt-0.5">
                    {language === 'en' 
                      ? 'Apply any code configuration instantly to locate and map your user to a specific regional sub-committee:' 
                      : 'थेट गाव पातळीवरील फीड तपासण्यासाठी खालीलपैकी कुठल्याही योग्य कोडवर क्लिक करा:'}
                  </p>
                </div>

                <div className="space-y-3 max-h-[180px] overflow-y-auto pr-1 scrollbar-none">
                  {/* Category 1: Super Admin bypass */}
                  <div className="bg-slate-950/40 p-2 border border-slate-800 rounded-xl">
                    <div className="flex items-center justify-between text-[10px] mb-1">
                      <span className="font-extrabold text-amber-400">Super Admin (Universal Grid)</span>
                      <span className="font-mono text-slate-500">SUPER-BOSS</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyCheatCode('SUPER-BOSS')}
                      className="w-full py-1 bg-slate-900 border border-slate-800 rounded hover:border-amber-500/50 text-[10.5px] text-slate-350 hover:text-white transition cursor-pointer"
                    >
                      Apply: <span className="font-mono text-amber-400">SUPER-BOSS</span>
                    </button>
                  </div>

                  {/* Category 2: Village Coordinator codes */}
                  <div className="bg-slate-950/40 p-2 border border-slate-800 rounded-xl space-y-1.5">
                    <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">
                      {language === 'en' ? 'Village Coordinator Code (Role: Admin)' : 'ग्रामप्रमुख कोड (ॲडमिन)'}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {villages.filter(v => v.id !== 'all').map((v) => {
                        const code = adminCodes[v.id] || `${v.name_en.substring(0,3).toUpperCase()}-99-ADM`;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => handleApplyCheatCode(code)}
                            className="p-1 px-1.5 bg-slate-900 border border-slate-800 rounded text-[9.5px] transition cursor-pointer text-slate-350 hover:text-white truncate"
                          >
                            {v.name_en}: <span className="font-mono text-indigo-451">{code}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Category 3: Village Member Codes */}
                  <div className="bg-slate-950/40 p-2 border border-slate-800 rounded-xl space-y-1.5">
                    <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">
                      {language === 'en' ? 'Village Regular Codes (Role: Member)' : 'ग्रामस्थ कोड (सामान्य सदस्य)'}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {villages.filter(v => v.id !== 'all').map((v) => {
                        const code = memberCodes[v.id] || `${v.name_en.substring(0,3).toUpperCase()}-11-MEM`;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => handleApplyCheatCode(code)}
                            className="p-1 px-1.5 bg-slate-900 border border-slate-800 rounded text-[9.5px] transition cursor-pointer text-slate-350 hover:text-white truncate"
                          >
                            {v.name_en}: <span className="font-mono text-emerald-350">{code}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </main>

      {/* Footer layout */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500 mt-12">
        <p className="flex items-center justify-center gap-1">
          <ShieldCheck className="w-4 h-4 text-indigo-500" />
          <span>© 2026 Pune Bhim Shakti Sanghatan • Constitutional Gated Grid</span>
        </p>
      </footer>
    </div>
  );
}
