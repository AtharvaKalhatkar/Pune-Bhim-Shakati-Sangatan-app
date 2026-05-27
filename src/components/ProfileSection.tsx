import React, { useState, useEffect, useRef, FormEvent } from 'react';
import { useAppState } from '../store';
import { translations } from '../localization';
import { User, Phone, BookOpen, Check, MapPin, ShieldAlert, Award, Cake, Gift, Calendar, Mail, Sparkles, RefreshCw, Heart, MessageSquare, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const AVATAR_OPTIONS = [
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=150',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=150',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=150'
];

export default function ProfileSection() {
  const { 
    language, 
    currentUser, 
    setCurrentUser, 
    villages,
    jobApplications,
    posts,
    simulatedDate,
    setSimulatedDate,
    chatMessages,
    addChatMessage
  } = useAppState();

  const [chatInput, setChatInput] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Scroll live chat on new messages
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const t = translations[language];

  // Anniversary and Birthday simulation local states
  const [wishSentNotification, setWishSentNotification] = useState<string | null>(null);
  const [broadcastDoneNotification, setBroadcastDoneNotification] = useState<string | null>(null);
  const [localProfiles] = useState(() => {
    try {
      const stored = localStorage.getItem('bps_persistent_profiles');
      if (stored) return JSON.parse(stored);
    } catch {
      // Return beautiful default fallbacks matching MemberSection's data
      return [
        { id: 'p1', full_name: 'Adv. Chandrasekhar Jadhav', role: 'SUPER_ADMIN', avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200', phone: '+91 99999 11111', dob: '1984-05-24', village_id: 'all', bio: 'Founder and Chief Mentor Pune Bhim Shakti Sanghatan.' },
        { id: 'p2', full_name: 'Rahul Kamble', role: 'VILLAGE_ADMIN', avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200', phone: '+91 98888 22222', dob: '1992-08-15', village_id: 'v1', bio: 'Wagholi Village unit executive head.' },
        { id: 'p3', full_name: 'Sunita Thorat', role: 'VILLAGE_ADMIN', avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200', phone: '+91 97777 33333', dob: '1995-05-24', village_id: 'v2', bio: 'Kharadi Village unit lead.' },
        { id: 'p4', full_name: 'Prof. Dilip Salve', role: 'SUPER_ADMIN', avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200', phone: '+91 96666 44444', dob: '1976-03-10', village_id: 'v4', bio: 'Academic and Chief Career Mentor.' },
        { id: 'p5', full_name: 'Sachin Gaikwad', role: 'MEMBER', avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200', phone: '+91 95555 55555', dob: '1999-12-05', village_id: 'v1', bio: 'Active member and grassroot coordinator.' },
        { id: 'p6', full_name: 'Vidya Kamble', role: 'MEMBER', avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200', phone: '+91 94444 66666', dob: '1994-05-28', village_id: 'v4', bio: 'Lead member of the Womens Cell.' },
        { id: 'p7', full_name: 'Atul Gaikwad', role: 'SUPER_ADMIN', avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200', phone: '+91 98342 12345', dob: '1990-10-21', village_id: 'v1', bio: 'Dedicated coordinator youth development cell.' }
      ];
    }
  });

  // Forms states
  const [name, setName] = useState(currentUser.full_name);
  const [bio, setBio] = useState(currentUser.bio || '');
  const [phone, setPhone] = useState(currentUser.phone);
  const [selectedVillageId, setSelectedVillageId] = useState(currentUser.village_id || 'v1');
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatar_url);
  const [saveStatus, setSaveStatus] = useState(false);

  const myApplications = jobApplications.filter(app => app.applicant_phone === currentUser.phone || app.applicant_name === currentUser.full_name);

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault();
    setSaveStatus(false);

    setCurrentUser({
      ...currentUser,
      full_name: name.trim(),
      bio: bio.trim(),
      phone: phone.trim(),
      village_id: selectedVillageId,
      avatar_url: avatarUrl
    });

    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 2400);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      
      {/* Left Column: Editor Cards */}
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-5 sm:p-6 rounded-2xl shadow-xl text-left space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-base font-black uppercase text-indigo-400 tracking-wider">
            {t.editProfile}
          </h2>
          <span className="text-[10px] bg-slate-800 text-slate-400 px-2.5 py-1 rounded font-bold">
            Profile Settings
          </span>
        </div>

        <form onSubmit={handleProfileSave} className="space-y-4">
          
          {saveStatus && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-xs flex items-center gap-2">
              <Check className="w-4.5 h-4.5 text-emerald-500" />
              <span>{language === 'en' ? 'Profile synchronized successfully!' : 'प्रोफाइल माहिती बदलली आहे!'}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 font-bold mb-1.5 uppercase tracking-wide">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 h-4 w-4 text-slate-500" />
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Atul Gaikwad"
                  className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg pl-9 pr-3 py-3 w-full text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 font-bold mb-1.5 uppercase tracking-wide">
                {t.phoneLabel}
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-3.5 h-4 w-4 text-slate-500" />
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 94220 xxxxx"
                  className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg pl-9 pr-3 py-3 w-full text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 font-bold mb-1.5 uppercase tracking-wide">
              {t.villageLabel} (Affiliated Unit)
            </label>
            <select 
              value={selectedVillageId}
              onChange={(e) => setSelectedVillageId(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-3 w-full text-xs focus:outline-none focus:border-indigo-500"
            >
              {villages.filter(v => v.id !== 'all').map((v) => (
                <option key={v.id} value={v.id}>
                  {language === 'en' ? v.name_en : v.name_mr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 font-bold mb-1.5 uppercase tracking-wide">
              {t.bioLabel}
            </label>
            <textarea 
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell our community about your contribution, qualifications, or village role..."
              className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-3 w-full text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Avatar Option Grid selector */}
          <div>
            <span className="block text-xs text-slate-400 font-bold mb-2 uppercase tracking-wide">
              Personalize Avatar Icon
            </span>
            <div className="flex gap-2.5 items-center flex-wrap">
              {AVATAR_OPTIONS.map((av) => {
                const isSelected = avatarUrl === av;
                return (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setAvatarUrl(av)}
                    className={`relative w-12 h-12 rounded-full overflow-hidden border-2 cursor-pointer hover:scale-105 transition-transform ${
                      isSelected ? 'border-indigo-500 shadow-md ring-2 ring-indigo-950' : 'border-slate-850'
                    }`}
                  >
                    <img src={av} alt="Avatar option option" className="w-full h-full object-cover" />
                    {isSelected && (
                      <div className="absolute inset-0 bg-indigo-600/30 flex items-center justify-center">
                        <Check className="w-4 h-4 text-white font-bold" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 transition text-white font-bold py-3 px-6 rounded-xl text-xs cursor-pointer shadow-lg shadow-indigo-950/40"
            >
              {t.saveProfile}
            </button>
          </div>
        </form>
      </div>

      {/* Right Column: Mini Dashboard */}
      <div className="space-y-6 lg:col-span-1">
        
        {/* User Identity Summary Profile Icon */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl text-center flex flex-col items-center space-y-4">
          <div className="relative">
            <img 
              src={currentUser.avatar_url} 
              alt={currentUser.full_name} 
              className="w-20 h-20 rounded-full border-4 border-indigo-500 object-cover shadow-lg"
            />
            <span className="absolute bottom-0 right-1 bg-amber-500 text-slate-950 p-1.5 rounded-full border-2 border-slate-900 flex items-center justify-center">
              <Award className="w-3.5 h-3.5 font-bold" />
            </span>
          </div>

          <div>
            <h3 className="text-base font-black text-slate-100">{currentUser.full_name}</h3>
            <p className="text-xs text-indigo-400 font-bold tracking-wide uppercase mt-0.5">
              {currentUser.role === 'SUPER_ADMIN' ? 'Central HQ officer' : currentUser.role === 'VILLAGE_ADMIN' ? 'Village Administrator' : 'Sanghatan Member'}
            </p>
          </div>

          {currentUser.bio && (
            <p className="text-xs text-slate-400 italic leading-relaxed text-center px-2 bg-slate-950/40 p-3 rounded-xl border border-slate-850">
              "{currentUser.bio}"
            </p>
          )}

          <div className="w-full border-t border-slate-800 pt-3 text-xs space-y-2.5 text-left">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-medium">Registered Unit:</span>
              <span className="text-slate-200 font-semibold mb-0.5">
                {villages.find(v => v.id === currentUser.village_id)?.name_en || 'Wagholi Unit'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 font-medium">Authorization Scope:</span>
              <span className="text-[10px] bg-indigo-950 p-1 px-2.5 rounded text-indigo-300 font-black tracking-wider uppercase">
                {currentUser.role}
              </span>
            </div>
          </div>
        </div>

        {/* User Interactive Submissions Log List */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl text-left space-y-3.5">
          <h3 className="text-xs font-black uppercase text-indigo-400 tracking-wider">
            My Registered Opportunities ({myApplications.length})
          </h3>

          <div className="space-y-2.5">
            {myApplications.length === 0 ? (
              <p className="text-[11px] text-slate-500 italic">You haven't registered for any jobs or scholarships yet. Registered ones persist here.</p>
            ) : (
              myApplications.map((app) => {
                const originalJob = posts.find(p => p.id === app.job_id);
                return (
                  <div key={app.id} className="bg-slate-950 p-3 rounded-xl border border-slate-850 text-xs flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-slate-250 truncate max-w-[130px]">
                        {originalJob ? originalJob.body.split(':')[0] : 'Career Scheme Enrollment'}
                      </h4>
                      <span className="text-[9px] text-indigo-450 uppercase font-black tracking-wide">
                        Applied: {new Date(app.applied_at).toLocaleDateString()}
                      </span>
                    </div>

                    <span className="text-[9px] bg-emerald-950 text-emerald-300 font-bold py-1 px-2 rounded-lg tracking-wide uppercase">
                      ✓ Submitted
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* State Town Hall Live Chat Widget */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col h-[320px] justify-between relative overflow-hidden font-sans text-left">
          
          {/* Header chat metadata line */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2 font-black">
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs uppercase text-slate-205 tracking-wider">
                {language === 'en' ? 'Pune Town Hall Discussion' : 'पुणे टाऊन हॉल संवाद'}
              </h4>
            </div>
            <span className="inline-flex items-center gap-1 text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded px-2 py-0.5 tracking-wider uppercase font-bold animate-pulse">
              Online
            </span>
          </div>

          {/* Simulated Chat List viewport container */}
          <div className="flex-1 overflow-y-auto space-y-2.5 py-3 pr-1 scrollbar-none scroll-smooth">
            {chatMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4 space-y-2">
                <span className="text-2xl animate-bounce">💬</span>
                <p className="text-[11px] font-bold text-slate-300">
                  {language === 'en' ? 'Start of Town Hall Chat' : 'टाऊन हॉल संवादाची सुरुवात'}
                </p>
                <p className="text-[9px] text-slate-500 leading-normal max-w-[170px] mx-auto">
                  {language === 'en' 
                    ? 'Type below or tap a quick chip to join the official discussion room.' 
                    : 'खाली संदेश लिहा किंवा अधिकृत संवादात सामील होण्यासाठी वरील बटन दाबा.'}
                </p>
              </div>
            ) : (
              chatMessages.map((msg) => {
                const isAdmin = msg.sender_role === 'SUPER_ADMIN' || msg.sender_role === 'VILLAGE_ADMIN';
                return (
                  <div key={msg.id} className="text-[11px] flex items-start gap-2 max-w-[90%]">
                    <img 
                      src={msg.sender_avatar} 
                      alt={msg.sender_name} 
                      className="w-5 h-5 rounded-full object-cover border border-slate-800 mt-0.5 flex-shrink-0"
                    />
                    <div className="bg-slate-950/70 p-2 rounded-xl border border-slate-850">
                      <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                        <span className="font-extrabold text-slate-300 truncate max-w-[120px]">{msg.sender_name}</span>
                        {isAdmin && (
                          <span className="text-[7px] bg-amber-500/15 text-amber-500 border border-amber-500/10 px-1 rounded font-black tracking-wide uppercase">
                            Admin
                          </span>
                        )}
                      </div>
                      <p className="text-slate-300 break-words leading-relaxed select-text">{msg.text}</p>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Fast Quick Suggestion Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-none pt-1">
            {(language === 'en' 
              ? ['Jai Bhim! ✊', 'Excellent work! 🌟', 'Need support here', 'Youth power! ⚡']
              : ['जय भीम! ✊', 'उत्कृष्ट उपक्रम! 🌟', 'मदत पाहिजे', 'युवा शक्ती! ⚡']
            ).map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  addChatMessage(chip);
                }}
                className="bg-slate-950 border border-slate-800 text-[9px] font-semibold text-indigo-305 px-2.5 py-1 rounded-full cursor-pointer hover:border-indigo-500/50 hover:bg-indigo-950/20 whitespace-nowrap transition"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Submission layout */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              if (!chatInput.trim()) return;
              addChatMessage(chatInput);
              setChatInput('');
            }}
            className="flex items-center gap-1.5 border-t border-slate-800/60 pt-2"
          >
            <input 
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={language === 'en' ? 'Type and press send...' : 'संदेश लिहा...'}
              className="bg-slate-950 border border-slate-800/80 rounded-xl px-3 py-2 text-xs text-slate-105 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 flex-1 min-w-0"
            />
            <button 
              type="submit"
              className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition cursor-pointer flex items-center justify-center flex-shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

      </div>

      {/* 🔮 USER-CENTRIC BIRTHDAY SYSTEM SECTION */}
      <div className="lg:col-span-3 mt-4 text-left">
        {currentUser.role === 'SUPER_ADMIN' ? (
          /* ONLY SUPER_ADMINS CAN VIEW OTHER USERS' BIRTHDAYS AND BROADCAST CARD TRIGGERS */
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950/20 to-slate-900 border border-indigo-500/15 p-5 rounded-2xl shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-3">
              <div className="space-y-1">
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Cake className="w-5 h-5 text-amber-400 animate-bounce" />
                  <span>वर्धापन दिन व भेटकार्ड केंद्र (Admin Birthday Center)</span>
                </h3>
                <p className="text-[11px] text-slate-400">
                  पुणे जिल्ह्यातील सभासदांच्या वाढदिवसानिमित्त स्वयंचलित मराठी शुभेच्छा पत्र आणि सन्मान भेटकार्ड प्रसारण व्यवस्था (Super Admin Only Access).
                </p>
              </div>

              {/* Date simulator widget */}
              <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl border border-slate-850">
                <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Simulate Date:</span>
                </span>
                <select
                  value={simulatedDate}
                  onChange={(e) => setSimulatedDate(e.target.value)}
                  className="bg-slate-900 border border-slate-800 text-amber-400 rounded px-2 py-0.5 text-xs font-bold focus:outline-none transition cursor-pointer"
                >
                  <option value="05-24">May 24 (Adv. C. Jadhav & Sunita Thorat)</option>
                  <option value="08-15">August 15 (Rahul Kamble)</option>
                  <option value="10-21">October 21 (Atul Gaikwad / You!)</option>
                  <option value="12-05">December 05 (Sachin Gaikwad)</option>
                  <option value="05-28">May 28 (Vidya Kamble)</option>
                  <option value="03-10">March 10 (Prof. Dilip Salve)</option>
                </select>
              </div>
            </div>

            {/* Action notification overlays */}
            <AnimatePresence>
              {wishSentNotification && (
                <motion.div 
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 rounded-xl text-xs flex items-center gap-2 font-mono"
                >
                  <Mail className="w-4 h-4 text-indigo-400 animate-bounce" />
                  <span>{wishSentNotification}</span>
                </motion.div>
              )}
              {broadcastDoneNotification && (
                <motion.div 
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-3 bg-amber-500/10 border border-amber-500/20 text-text-amber-300 rounded-xl text-xs flex items-center gap-2 font-mono mt-1"
                >
                  <Gift className="w-4 h-4 text-amber-400 animate-pulse" />
                  <span>{broadcastDoneNotification}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Find celebrants of the selected month-day */}
            {(() => {
              const celebrants = localProfiles.filter(p => {
                if (!p.dob) return false;
                const parts = p.dob.split('-');
                return parts.length >= 3 && `${parts[1]}-${parts[2]}` === simulatedDate;
              });

              return celebrants.length === 0 ? (
                <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-850 text-center text-slate-500 text-xs">
                  😴 निवडलेल्या दिनांकाला ({simulatedDate}) कोणत्याही सभासदाचा वाढदिवस नाही.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {celebrants.map(celebrant => {
                    return (
                      <div 
                        key={celebrant.id}
                        className="bg-slate-950 p-4 rounded-xl border border-indigo-500/10 flex items-center justify-between gap-4 relative overflow-hidden"
                      >
                        <div className="flex items-center gap-3">
                          <img 
                            src={celebrant.avatar_url} 
                            alt={celebrant.full_name} 
                            className="w-12 h-12 rounded-full border-2 border-amber-500/80 object-cover"
                          />
                          <div>
                            <h4 className="text-xs font-black text-slate-150 flex items-center gap-1">
                              <span>{celebrant.full_name}</span>
                              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                            </h4>
                            <p className="text-[10px] text-slate-500">Birthdate: {celebrant.dob}</p>
                            <span className="inline-block text-[8px] bg-slate-900 border border-slate-800 text-indigo-400 px-2 py-0.5 rounded font-bold mt-1">
                              {celebrant.role}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5 shrink-0">
                          <button
                            onClick={() => {
                              setWishSentNotification(`SMS/WhatsApp greeting sent successfully to ${celebrant.full_name}!`);
                              setTimeout(() => setWishSentNotification(null), 3500);
                            }}
                            className="px-3 py-1 bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white rounded text-[10px] font-bold transition cursor-pointer"
                          >
                            Send Wish
                          </button>
                          <button
                            onClick={() => {
                              setBroadcastDoneNotification(`Broadcast card congratulating ${celebrant.full_name} is live on town feed!`);
                              setTimeout(() => setBroadcastDoneNotification(null), 3500);
                            }}
                            className="px-3 py-1 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 rounded text-[10px] font-bold transition cursor-pointer"
                          >
                            Broadcast Card
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        ) : (
          /* REGULAR USER MODE - RESTRICTED FROM VIEWING OTHERS' BIRTHDAYS, RECEIVES ONLY PERSONAL NOTIFICATION IF APPLICABLE */
          (() => {
            const userDobParts = (currentUser?.dob || '').split('-');
            const isMyBirthdayToday = userDobParts.length >= 3 && `${userDobParts[1]}-${userDobParts[2]}` === simulatedDate;

            if (!isMyBirthdayToday) return null;

            return (
              <motion.div 
                initial={{ scale: 0.96, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-gradient-to-r from-indigo-950 via-purple-900/45 to-slate-900 border-2 border-amber-500/30 p-6 rounded-2xl shadow-2xl relative overflow-hidden"
              >
                {/* Interactive Celebratory Balloons Decoration */}
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

                <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
                  <div className="text-center md:text-left space-y-3.5 flex-1">
                    <div className="flex items-center justify-center md:justify-start gap-2.5">
                      <span className="p-2.5 bg-amber-400 text-slate-950 rounded-full animate-bounce">
                        <Cake className="w-5 h-5 font-black" />
                      </span>
                      <span className="text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/30 px-3 py-1 rounded-full font-black uppercase tracking-wider">
                        वाढदिवस संदेश (Birthday Greeting)
                      </span>
                    </div>

                    <h2 className="text-lg sm:text-2xl font-black text-white leading-tight">
                      प्रिय {currentUser.full_name}, आपणास वाढदिवसाच्या अनंत शुभेच्छा! 🎂🎂
                    </h2>
                    
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-xl">
                      पुणे भीम शक्ती संघटना आपल्या ज्वलंत कार्यास व सामाजिक योगदानास वंदन करते. निळ्या आकाशासारखं विशाल यश आणि समृद्धी आपल्याला आयुष्यात मिळो हीच सदिच्छा! जय भीम! ✊✊
                    </p>

                    <div className="flex items-center gap-2.5 text-xs text-amber-400 font-mono font-bold">
                      <Heart className="w-4 h-4 fill-amber-400 animate-pulse" />
                      <span>दिनांक: {simulatedDate === '10-21' ? '२१ ऑक्टोबर (October 21)' : `${simulatedDate} (Simulated Date)`}</span>
                    </div>
                  </div>

                  {/* Interactive digital honorgard badge render */}
                  <div className="bg-slate-950 border border-amber-500/30 p-4 rounded-xl text-center shadow-lg relative min-w-[200px] shrink-0 self-center">
                    <div className="absolute top-2 right-2 flex gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                    </div>
                    <img
                      src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'}
                      alt={currentUser.full_name}
                      className="w-14 h-14 rounded-full mx-auto border-2 border-amber-400 object-cover shadow-md mb-2.5"
                    />
                    <div className="bg-amber-500 text-slate-950 text-[9px] font-black uppercase rounded p-1 tracking-wider inline-block">
                      सन्मानित सभासद
                    </div>
                    <p className="text-[11px] font-extrabold text-slate-200 mt-2">{currentUser.full_name}</p>
                    <p className="text-[9px] text-slate-500 mt-0.5">पुणे भीम शक्ती संघटन</p>
                  </div>
                </div>
              </motion.div>
            );
          })()
        )}
      </div>

    </div>
  );
}
