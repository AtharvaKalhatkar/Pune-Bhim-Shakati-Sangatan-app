import React, { useState } from 'react';
import { useAppState } from '../store';
import { Key, User, Lock, Globe, ArrowRight, ShieldCheck, HelpCircle, Eye, EyeOff, Phone, Mail, Camera, UserCheck, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
];

export default function LoginGateway() {
  const { 
    language, 
    setLanguage, 
    registerNewUser, 
    loginWithCredentials,
    registeredUsers,
    villages
  } = useAppState();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  // Login State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register State
  const [regFullName, setRegFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regAvatarUrl, setRegAvatarUrl] = useState(AVATAR_PRESETS[0]);
  const [regBio, setRegBio] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Status State
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [successStatus, setSuccessStatus] = useState<string | null>(null);
  const [showCheatSheet, setShowCheatSheet] = useState(false);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorStatus(null);
    setSuccessStatus(null);

    if (!loginIdentifier.trim()) {
      setErrorStatus(language === 'en' ? 'Email, Phone or Name is required' : 'ईमेल, मोबाईल किंवा नाव आवश्यक आहे');
      return;
    }
    if (!loginPassword) {
      setErrorStatus(language === 'en' ? 'Password is required' : 'पासवर्ड आवश्यक आहे');
      return;
    }

    const result = loginWithCredentials(loginIdentifier, loginPassword);
    if (!result.success) {
      setErrorStatus(language === 'en' ? result.errorEn! : result.errorMr!);
    } else {
      setSuccessStatus(language === 'en' ? 'Logged in successfully!' : 'लॉगइन यशस्वी झाले!');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorStatus(null);
    setSuccessStatus(null);

    // Valdiation
    if (!regFullName.trim()) {
      setErrorStatus(language === 'en' ? 'Full name is required' : 'पूर्ण नाव आवश्यक आहे');
      return;
    }
    if (!regEmail.trim()) {
      setErrorStatus(language === 'en' ? 'Email address is required' : 'ईमेल पत्ता आवश्यक आहे');
      return;
    }
    if (!regPhone.trim()) {
      setErrorStatus(language === 'en' ? 'Mobile number is required' : 'मोबाईल क्रमांक आवश्यक आहे');
      return;
    }
    if (regPassword.length < 5) {
      setErrorStatus(language === 'en' ? 'Password must be at least 5 characters' : 'पासवर्ड किमान ५ अक्षरांचा असावा');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorStatus(language === 'en' ? 'Passwords do not match' : 'पासवर्ड जुळत नाहीत');
      return;
    }
    if (!regAvatarUrl) {
      setErrorStatus(language === 'en' ? 'Please upload your photo' : 'कृपया आपला फोटो अपलोड करा');
      return;
    }

    const result = registerNewUser({
      full_name: regFullName,
      email: regEmail,
      phone: regPhone,
      password: regPassword,
      avatar_url: regAvatarUrl,
      bio: regBio || (language === 'en' ? 'Bhim Shakti Associate' : 'भीम शक्ती सहकारी सदस्य')
    });

    if (result.success) {
      setSuccessStatus(language === 'en' 
        ? 'Account registered successfully! Loading your gating hub...' 
        : 'नवीन खाते यशस्वीरित्या तयार झाले! वर्गवारी कक्ष उघडत आहे...'
      );
    } else {
      setErrorStatus(language === 'en' ? result.errorEn! : result.errorMr!);
    }
  };

  // Custom Local Photo Upload (FileReader converts file to base64 so it persists on user posts!)
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setRegAvatarUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyCheatCode = (userName: string, defaultPass: string) => {
    setLoginIdentifier(userName);
    setLoginPassword(defaultPass);
    setActiveTab('login');
    setErrorStatus(null);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 relative overflow-x-hidden font-sans select-none">
      
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Language selection banner */}
      <div className="absolute top-6 right-6 z-20">
        <button
          onClick={() => setLanguage(language === 'en' ? 'mr' : 'en')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 text-xs font-bold text-slate-300 transition cursor-pointer shadow-md"
        >
          <Globe className="w-3.5 h-3.5 text-indigo-400" />
          <span>{language === 'en' ? 'मराठी (Marathi)' : 'English'}</span>
        </button>
      </div>

      <div className="max-w-md w-full space-y-6 relative z-10 my-10">
        
        {/* Brand Banner */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-14 w-14 rounded-2xl bg-gradient-to-tr from-indigo-700 via-purple-600 to-amber-500 items-center justify-center shadow-xl border border-white/10 mx-auto">
            <span className="font-black text-xl text-white">BS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white gap-2 flex items-center justify-center">
            <span>{language === 'en' ? 'Pune Bhim Shakti' : 'पुणे भीम शक्ती'}</span>
          </h1>
          <p className="text-xs text-indigo-300 font-medium tracking-wide max-w-sm mx-auto leading-relaxed">
            {language === 'en' 
              ? 'Secured Regional Village Grid Platform' 
              : 'सुरक्षित ग्रामीण समुदाय डिजिटल विचारमंच'}
          </p>
          <div className="w-12 h-1 bg-gradient-to-r from-indigo-500 to-purple-500 mx-auto rounded-full mt-2" />
        </div>

        {/* Authentication Card Panel */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-500" />
          
          {/* Tabs header */}
          <div className="flex border-b border-slate-800 mb-6">
            <button
              onClick={() => {
                setActiveTab('login');
                setErrorStatus(null);
                setSuccessStatus(null);
              }}
              className={`flex-1 pb-3 text-xs font-extrabold uppercase tracking-widest transition cursor-pointer text-center ${
                activeTab === 'login' 
                  ? 'border-b-2 border-indigo-500 text-white' 
                  : 'text-slate-500 hover:text-slate-350'
              }`}
            >
              🔑 {language === 'en' ? 'Sign In / लॉगिन' : 'साइन इन / लॉगिन'}
            </button>
            <button
              onClick={() => {
                setActiveTab('register');
                setErrorStatus(null);
                setSuccessStatus(null);
              }}
              className={`flex-1 pb-3 text-xs font-extrabold uppercase tracking-widest transition cursor-pointer text-center ${
                activeTab === 'register' 
                  ? 'border-b-2 border-indigo-500 text-white' 
                  : 'text-slate-500 hover:text-slate-350'
              }`}
            >
              📝 {language === 'en' ? 'Register / नोंदणी' : 'नोंदणी करा / सदस्य व्हा'}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'login' ? (
              // LOGIN FORM
              <motion.form 
                key="login-form"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleLoginSubmit} 
                className="space-y-4"
              >
                {errorStatus && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 font-semibold"
                  >
                    ⚠️ {errorStatus}
                  </motion.div>
                )}

                {successStatus && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-400 font-semibold"
                  >
                    {successStatus}
                  </motion.div>
                )}

                <div>
                  <label className="block text-[10px] text-slate-400 font-black uppercase tracking-wider mb-1.5">
                    {language === 'en' ? 'Email, Mobile or Username' : 'ईमेल, मोबाईल किंवा आपले नाव प्रविष्ट करा'} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                    <input 
                      type="text"
                      required
                      value={loginIdentifier}
                      onChange={(e) => setLoginIdentifier(e.target.value)}
                      placeholder={language === 'en' ? 'e.g. atul@bhimshakti.org or 9834212345' : 'उदा. atul@bhimshakti.org किंवा ९८३४२१२३४५'}
                      className="bg-slate-950 border border-slate-800/80 hover:border-slate-750 text-slate-205 placeholder:text-slate-600 rounded-xl pl-10 pr-4 py-3 text-xs w-full focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] text-slate-400 font-black uppercase tracking-wider">
                      {language === 'en' ? 'Your Password' : 'आपला पासवर्ड'} <span className="text-red-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold"
                    >
                      {showLoginPassword ? (language === 'en' ? 'Hide' : 'पासवर्ड लपवा') : (language === 'en' ? 'Show' : 'पासवर्ड दाखवा')}
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                    <input 
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder={language === 'en' ? '••••••••' : '••••••••'}
                      className="bg-slate-950 border border-slate-800/80 hover:border-slate-750 text-slate-205 placeholder:text-slate-650 rounded-xl pl-10 pr-4 py-3 text-xs w-full focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-indigo-650 to-purple-650 hover:from-indigo-600 hover:to-purple-500 text-white font-bold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-950/40 transition duration-300"
                >
                  <span>{language === 'en' ? 'Authentication Log In' : 'विचारमंचात प्रवेश करा'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.form>
            ) : (
              // REGISTRATION FORM
              <motion.form 
                key="register-form"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onSubmit={handleRegisterSubmit} 
                className="space-y-4"
              >
                {errorStatus && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 font-semibold"
                  >
                    ⚠️ {errorStatus}
                  </motion.div>
                )}

                {/* Profile Photo Upload Widget */}
                <div className="space-y-2 border border-slate-800 p-3.5 rounded-2xl bg-slate-950/30">
                  <span className="block text-[10px] text-slate-400 font-black uppercase tracking-wider text-center">
                    📢 {language === 'en' ? 'Upload Profile Photo' : 'आपला फोटो अपलोड करा'} <span className="text-red-500">*</span>
                  </span>
                  
                  <div className="flex items-center justify-center gap-4">
                    <div className="relative">
                      <img 
                        src={regAvatarUrl} 
                        alt="Avatar preview" 
                        className="w-14 h-14 rounded-full object-cover border-2 border-indigo-500"
                        referrerPolicy="no-referrer"
                      />
                      <label 
                        htmlFor="local-photo-input" 
                        className="absolute -bottom-1 -right-1 bg-indigo-600 p-1.5 rounded-full border border-slate-900 cursor-pointer hover:bg-indigo-500 transition"
                      >
                        <Camera className="w-3 h-3 text-white" />
                      </label>
                      <input 
                        id="local-photo-input"
                        type="file" 
                        accept="image/*"
                        className="hidden"
                        onChange={handlePhotoUpload}
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="block text-[9.5px] text-slate-500 leading-normal">
                        {language === 'en' ? 'Select preset or tap camera icon to upload file:' : 'सूचीपैकी एक निवडा किंवा कॅमेरा चिन्हावर क्लिक करून स्वतःचा फोटो आणा:'}
                      </span>
                      <div className="flex gap-1.5">
                        {AVATAR_PRESETS.map((preset, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setRegAvatarUrl(preset)}
                            className={`w-7 h-7 rounded-full overflow-hidden border transition cursor-pointer ${
                              regAvatarUrl === preset ? 'border-indigo-500 scale-105' : 'border-slate-800'
                            }`}
                          >
                            <img src={preset} alt="preset" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Full name input */}
                <div>
                  <label className="block text-[10px] text-slate-400 font-black uppercase tracking-wider mb-1.5">
                    {language === 'en' ? 'Enter Full Name' : 'आपले पूर्ण नाव'} <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                    <input 
                      type="text"
                      required
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      placeholder={language === 'en' ? 'e.g. Rahul Kamble' : 'उदा. राहुल कांबळे'}
                      className="bg-slate-950 border border-slate-800/80 hover:border-slate-750 text-slate-205 placeholder:text-slate-605 rounded-xl pl-10 pr-4 py-3 text-xs w-full focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                {/* Grid for Email and Mobile */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] text-slate-400 font-black uppercase tracking-wider mb-1.5">
                      {language === 'en' ? 'Email Address' : 'ईमेल पत्ता'} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                      <input 
                        type="email"
                        required
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="e.g. name@domain.com"
                        className="bg-slate-950 border border-slate-800/80 hover:border-slate-750 text-slate-205 placeholder:text-slate-605 rounded-xl pl-10 pr-4 py-3 text-xs w-full focus:outline-none focus:border-indigo-500 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-black uppercase tracking-wider mb-1.5">
                      {language === 'en' ? 'Mobile Number' : 'मोबाईल क्रमांक'} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                      <input 
                        type="tel"
                        required
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="e.g. 98XXXXXXXX"
                        className="bg-slate-950 border border-slate-800/80 hover:border-slate-750 text-slate-205 placeholder:text-slate-605 rounded-xl pl-10 pr-4 py-3 text-xs w-full focus:outline-none focus:border-indigo-500 transition"
                      />
                    </div>
                  </div>
                </div>

                {/* Password Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] text-slate-400 font-black uppercase tracking-wider mb-1.5">
                      {language === 'en' ? 'Create Password' : 'पासवर्ड तयार करा'} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                      <input 
                        type={showRegPassword ? 'text' : 'password'}
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="••••••••"
                        className="bg-slate-950 border border-slate-800/80 hover:border-slate-750 text-slate-205 placeholder:text-slate-605 rounded-xl pl-10 pr-4 py-3 text-xs w-full focus:outline-none focus:border-indigo-500 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-black uppercase tracking-wider mb-1.5">
                      {language === 'en' ? 'Re-enter Password' : 'पासवर्ड पुन्हा लिहा'} <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                      <input 
                        type={showRegPassword ? 'text' : 'password'}
                        required
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="bg-slate-950 border border-slate-800/80 hover:border-slate-750 text-slate-205 placeholder:text-slate-605 rounded-xl pl-10 pr-4 py-3 text-xs w-full focus:outline-none focus:border-indigo-500 transition"
                      />
                    </div>
                  </div>
                </div>

                {/* Profile bio (optional) */}
                <div>
                  <label className="block text-[10px] text-slate-400 font-black uppercase tracking-wider mb-1.5">
                    {language === 'en' ? 'Brief Bio (Optional)' : 'थोडक्यात माहिती (पर्यायी)'}
                  </label>
                  <input 
                    type="text"
                    value={regBio}
                    onChange={(e) => setRegBio(e.target.value)}
                    placeholder={language === 'en' ? 'e.g. Active youth representative of Hinjawadi' : 'उदा. स्थानिक सक्रिय युवा संघटक'}
                    className="bg-slate-950 border border-slate-800 text-slate-100 placeholder:text-slate-600 rounded-xl px-4 py-3 text-xs w-full focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <input 
                    id="show-pass-checkbox"
                    type="checkbox" 
                    checked={showRegPassword}
                    onChange={(e) => setShowRegPassword(e.target.checked)}
                    className="w-3.5 h-3.5 border border-slate-800 bg-slate-950 rounded cursor-pointer accent-indigo-600"
                  />
                  <label htmlFor="show-pass-checkbox" className="text-[10px] text-slate-500 select-none cursor-pointer">
                    {language === 'en' ? 'Reveal passwords on screen' : 'पासवर्ड अक्षरे स्क्रीनवर दाखवा'}
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-950/40 transition"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>{language === 'en' ? 'Submit Registration' : 'माझी अधिकृत नोंदणी पूर्ण करा'}</span>
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Cheat Sheet Toggle Trigger Widget */}
        <div className="space-y-3">
          <button
            onClick={() => setShowCheatSheet(!showCheatSheet)}
            className="w-full py-3 bg-slate-905 border border-slate-850 hover:border-slate-800 rounded-2xl text-[11px] font-bold text-slate-400 hover:text-slate-205 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-amber-500" />
            <span>
              {showCheatSheet
                ? (language === 'en' ? 'Hide Demo Logins' : 'चाचणी लॉगइन माहिती लपवा')
                : (language === 'en' ? 'Show Demonstration Logins (For Easy Verification)' : 'चाचणीसाठी थेट लॉगइन माहिती दाखवा')}
            </span>
          </button>

          <AnimatePresence>
            {showCheatSheet && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 text-left space-y-3"
              >
                <div className="border-b border-slate-800 pb-2">
                  <h4 className="text-[11px] font-black uppercase text-indigo-400 tracking-wider">
                    {language === 'en' ? 'Bhim Shakti Registered Accounts' : 'नोंदणीकृत चाचणी खाती माहिती'}
                  </h4>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">
                    {language === 'en' 
                      ? 'Demonstrate direct credential matching without manually typing:' 
                      : 'खालीलपैकी कोणत्याही खात्यावर क्लिक करून त्वरित पासवर्ड व लॉगइन तपशील मिळवा:'}
                  </p>
                </div>

                <div className="space-y-2.5 max-h-[200px] overflow-y-auto pr-1 scrollbar-none">
                  
                  {/* Category 1: Super Admin */}
                  <div className="bg-slate-950/60 p-2.5 border border-amber-500/10 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] bg-amber-500/10 text-amber-400 border border-amber-600/20 px-1.5 py-0.5 rounded font-black uppercase">
                        Super Admin
                      </span>
                      <span className="text-[9px] font-bold text-slate-500">{language === 'en' ? 'Universal View' : 'पूर्ण अधिकार'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyCheatCode('atul@bhimshakti.org', 'password')}
                      className="w-full flex items-center justify-between text-left p-1.5 px-2 bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-lg text-[10.5px] transition cursor-pointer hover:text-white"
                    >
                      <span className="font-semibold text-slate-350">
                        Atul Gaikwad (<span className="text-amber-400">atul@bhimshakti.org</span>)
                      </span>
                      <span className="text-[9px] text-indigo-400 font-bold">Apply</span>
                    </button>
                  </div>

                  {/* Category 2: Village Coordinator */}
                  <div className="bg-slate-950/60 p-2.5 border border-indigo-500/10 rounded-xl space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-550/20 px-1.5 py-0.5 rounded font-black uppercase">
                        Village Admin
                      </span>
                      <span className="text-[9px] font-bold text-slate-500">Wagholi Coord</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyCheatCode('rahul@bhimshakti.org', 'password')}
                      className="w-full flex items-center justify-between text-left p-1.5 px-2 bg-slate-900 border border-slate-800 hover:border-indigo-500/40 rounded-lg text-[10.5px] transition cursor-pointer hover:text-white"
                    >
                      <span className="font-semibold text-slate-350">
                        Rahul Kamble (<span className="text-indigo-305">rahul@bhimshakti.org</span>)
                      </span>
                      <span className="text-[9px] text-indigo-400 font-bold">Apply</span>
                    </button>
                  </div>

                  {/* Instructions */}
                  <div className="p-2 border border-slate-800 rounded-lg text-[9.5px] text-slate-400 leading-normal flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 mt-0.5" />
                    <span>
                      {language === 'en'
                        ? 'Alternatively, tap Register, submit your information and photos, and enter a Village Code on the purpose landing page to map your feed!'
                        : 'किंवा "नोंदणी" टॅब निवडून स्वतःचे नवीन खाते व फोटो जोडून घ्या. त्यानंतर ध्येय-उद्दिष्ट पानावरील रकान्यात गावाचा प्रवेश कोड टाकून सक्रिय व्हा!'}
                    </span>
                  </div>

                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
