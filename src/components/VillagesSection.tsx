import React, { useState, FormEvent } from 'react';
import { useAppState } from '../store';
import { translations } from '../localization';
import { Map, MapPin, Users, PlusCircle, UserCog, Check, CircleAlert, Key, RefreshCw, Lock, Copy } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function VillagesSection() {
  const { 
    language, 
    villages, 
    addVillage, 
    currentUser,
    adminCodes,
    memberCodes,
    generateAdminCode,
    generateMemberCode
  } = useAppState();
  
  const t = translations[language];

  // Form states to add villages
  const [villageEn, setVillageEn] = useState('');
  const [villageMr, setVillageMr] = useState('');
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [successStatus, setSuccessStatus] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const isSuperAdmin = currentUser.role === 'SUPER_ADMIN';

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleAddVillageSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorStatus(null);
    setSuccessStatus(false);

    if (!villageEn.trim() || !villageMr.trim()) {
      setErrorStatus('Both English and Marathi village names are required.');
      return;
    }

    const success = addVillage(villageEn.trim(), villageMr.trim());
    if (!success) {
      setErrorStatus('This village group has already been setup.');
      return;
    }

    setSuccessStatus(true);
    setVillageEn('');
    setVillageMr('');
    setTimeout(() => setSuccessStatus(false), 2600);
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Introduction Banner */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-left">
          <h2 className="text-lg sm:text-xl font-black tracking-tight text-white flex items-center gap-2">
            <Map className="w-5 h-5 text-indigo-400" />
            <span>{language === 'en' ? 'Pune Region Village Units Code Gating' : 'पुणे विभाग ग्राम केंद्र नियंत्रण आणि संहिता व्यवस्था'}</span>
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
            {language === 'en'
              ? 'Authorized access control. Super Admin generates secret login codes for village-specific coordinators. Coordinators generate secure invitation codes for local residents.'
              : 'अधिकृत प्रवेश नियंत्रण प्रणाली. सुपर ॲडमिन ग्राम प्रमुखांसाठी तर ग्राम प्रमुख गावातील सामान्य नागरिकांसाठी स्वतंत्र लॉगिन प्रवेश कोड तयार करू शकतात.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: 2/3 lists of villages */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">
              {t.villages} List ({villages.filter(v => v.id !== 'all').length})
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {villages.filter(v => v.id !== 'all').map((v) => {
              const userRole = currentUser.role;
              const belongsToThisVillage = currentUser.village_id === v.id;
              
              // Gating policies flags
              const showSuperAdminControls = userRole === 'SUPER_ADMIN';
              const showVillageAdminControls = userRole === 'VILLAGE_ADMIN' && belongsToThisVillage;
              const isBlocked = userRole !== 'SUPER_ADMIN' && !belongsToThisVillage;

              // Current active codes from store
              const activeAdminCode = adminCodes[v.id] || `${v.name_en.substring(0,3).toUpperCase()}-99-ADM`;
              const activeMemberCode = memberCodes[v.id] || `${v.name_en.substring(0,3).toUpperCase()}-11-MEM`;

              return (
                <motion.div
                  key={v.id}
                  layout
                  className={`bg-slate-900 border rounded-2xl p-5 sm:p-6 shadow-md transition-all duration-300 flex flex-col gap-4 ${
                    isBlocked 
                      ? 'border-slate-800/40 opacity-55' 
                      : belongsToThisVillage 
                      ? 'border-emerald-500/30 ring-1 ring-emerald-500/10' 
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Top segment */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/60 pb-3">
                    <div className="text-left space-y-1">
                      <div className="flex items-center gap-2">
                        <MapPin className={`w-4 h-4 ${belongsToThisVillage ? 'text-emerald-400' : 'text-amber-500'}`} />
                        <div>
                          <h4 className="font-extrabold text-sm sm:text-base text-slate-100">
                            {v.name_en}
                          </h4>
                          <p className="text-[10px] text-slate-400">
                            {v.name_mr} गाव
                          </p>
                        </div>
                      </div>
                      
                      {belongsToThisVillage && (
                        <span className="inline-flex text-[9px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-black uppercase tracking-wider">
                          {language === 'en' ? 'Your Registered Village Group' : 'तुमचे सक्रिय अधिकृत गाव'}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 self-start sm:self-auto">
                      <div className="text-left sm:text-right">
                        <span className="block text-base font-black text-slate-100 font-mono leading-none">
                          {v.member_count}
                        </span>
                        <span className="text-[9px] text-slate-500 uppercase font-black tracking-wider">
                          {t.membersCount}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions & Code Giver section */}
                  <div className="space-y-3">
                    
                    {/* SUPER ADMIN INTERFACE */}
                    {showSuperAdminControls && (
                      <div className="bg-slate-950/80 rounded-xl p-3 sm:p-4 border border-slate-800 space-y-3 text-left">
                        <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                          <span className="text-[10px] uppercase font-black text-amber-505 tracking-wide flex items-center gap-1.5">
                            <Key className="w-3.5 h-3.5 text-amber-400" />
                            <span>Super Admin control center</span>
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {/* Admin code generator block */}
                          <div className="space-y-1 bg-slate-900 border border-slate-800/80 p-2.5 rounded-lg">
                            <span className="text-[9px] text-slate-500 font-bold block uppercase">
                              Village coordinator Admin code
                            </span>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs text-indigo-400 font-black tracking-wider">
                                {activeAdminCode}
                              </span>
                              <div className="flex items-center gap-1.5 flex-shrink-0">
                                <button
                                  onClick={() => handleCopy(activeAdminCode, `${v.id}-adm`)}
                                  className="p-1.5 bg-slate-950 hover:bg-slate-800 rounded border border-slate-800 cursor-pointer text-slate-400 hover:text-white transition"
                                  title="Copy Admin Code"
                                >
                                  {copiedId === `${v.id}-adm` ? (
                                    <Check className="w-3 h-3 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </button>
                                <button
                                  onClick={() => generateAdminCode(v.id)}
                                  className="p-1.5 bg-indigo-600 hover:bg-indigo-500 rounded text-white cursor-pointer transition"
                                  title="Rotate Admin Code"
                                >
                                  <RefreshCw className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Member code block */}
                          <div className="space-y-1 bg-slate-900 border border-slate-800/80 p-2.5 rounded-lg">
                            <span className="text-[9px] text-slate-500 font-bold block uppercase">
                              Village general user membership code
                            </span>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs text-emerald-400 font-black tracking-wider">
                                {activeMemberCode}
                              </span>
                              <button
                                onClick={() => handleCopy(activeMemberCode, `${v.id}-mem`)}
                                className="p-1.5 bg-slate-950 hover:bg-slate-800 rounded border border-slate-800 cursor-pointer text-slate-400 hover:text-white transition flex-shrink-0"
                                title="Copy Member Code"
                              >
                                {copiedId === `${v.id}-mem` ? (
                                  <Check className="w-3 h-3 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* VILLAGE ADMIN INTERFACE */}
                    {showVillageAdminControls && (
                      <div className="bg-slate-950/80 rounded-xl p-3 sm:p-4 border border-slate-800 space-y-3 text-left">
                        <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                          <span className="text-[10px] uppercase font-black text-emerald-400 tracking-wide flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Village Admin controls</span>
                          </span>
                          <span className="text-[8px] bg-indigo-500/15 text-indigo-400 px-2 py-0.5 rounded uppercase font-black tracking-widest">
                            Authorized Village manager
                          </span>
                        </div>

                        <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                            <div>
                              <span className="text-[9px] text-slate-400 font-black uppercase block tracking-wider">
                                {language === 'en' ? 'Gated Citizen access code' : 'ग्रामस्थांसाठी डिजिटल प्रवेश कोड'}
                              </span>
                              <p className="text-[10px] text-slate-500">
                                {language === 'en' 
                                  ? 'Share this code with local residents of your village to give them app authorization' 
                                  : 'आपल्या गावातील इतर नागरिकांना या मंचावर आमंत्रित करण्यासाठी हा अधिकृत कोड कॉपी करून पाठवा'}
                              </p>
                            </div>
                            
                            <div className="flex items-center gap-1.5 self-end sm:self-auto flex-shrink-0">
                              <span className="font-mono text-sm text-emerald-405 font-extrabold bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-lg tracking-wider">
                                {activeMemberCode}
                              </span>
                              
                              <button
                                onClick={() => handleCopy(activeMemberCode, `${v.id}-vmem`)}
                                className="p-2.5 bg-slate-950 hover:bg-slate-800 rounded-lg border border-slate-800 cursor-pointer text-slate-400 hover:text-white transition"
                                title="Copy Invitation Code"
                              >
                                {copiedId === `${v.id}-vmem` ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>

                              <button
                                onClick={() => generateMemberCode(v.id)}
                                className="p-2.5 bg-indigo-650 hover:bg-indigo-600 rounded-lg text-white cursor-pointer transition"
                                title="Regenerate Citizen Code"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* MEMBER / BLOCKED MESSAGE */}
                    {isBlocked && (
                      <div className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl flex items-center justify-center gap-2 py-4">
                        <Lock className="w-3.5 h-3.5 text-slate-600" />
                        <span className="text-[10.5px] font-semibold text-slate-500 uppercase tracking-wider">
                          🔒 {language === 'en' ? 'Gated Village Forum - Locked' : 'सुरक्षित गट - प्रवेश मर्यादित'}
                        </span>
                      </div>
                    )}

                    {!isBlocked && !showSuperAdminControls && !showVillageAdminControls && (
                      <div className="bg-emerald-500/5 p-3 border border-emerald-500/10 rounded-xl flex items-center gap-2 text-left">
                        <span className="text-emerald-400 text-xs">✓</span>
                        <p className="text-[11px] text-slate-400">
                          {language === 'en' 
                            ? 'Approved Membership: You are securely registered into this Village community forum.' 
                            : 'प्रवेश निश्चित: आपण या गावातील अधिकृत सभासद म्हणून लॉगइन आहात.'}
                        </p>
                      </div>
                    )}

                  </div>

                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Map/Add Village configuration (Only visible for Super Admins) */}
        <div className="lg:col-span-1 space-y-4">
          
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg text-left space-y-4">
            <h3 className="text-xs font-black uppercase text-indigo-450 tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-2.5">
              <PlusCircle className="w-4.5 h-4.5 text-indigo-400" />
              <span>Register New Village Unit</span>
            </h3>

            {isSuperAdmin ? (
              <form onSubmit={handleAddVillageSubmit} className="space-y-4">
                
                {errorStatus && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-xs flex items-center gap-2">
                    <CircleAlert className="w-4 h-4" />
                    <span>{errorStatus}</span>
                  </div>
                )}

                {successStatus && (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-lg text-xs flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-500" />
                    <span>Village setup added successfully!</span>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wide">
                    Village Name (English)
                  </label>
                  <input 
                    type="text"
                    required
                    value={villageEn}
                    onChange={(e) => setVillageEn(e.target.value)}
                    placeholder="e.g. Pashan, Yerwada"
                    className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wide">
                    Village Name (मराठी - Marathi)
                  </label>
                  <input 
                    type="text"
                    required
                    value={villageMr}
                    onChange={(e) => setVillageMr(e.target.value)}
                    placeholder="उदा. पाषाण, येरवडा"
                    className="bg-slate-950 border border-slate-800 text-slate-205 rounded-lg p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 transition text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-indigo-950/40"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Setup Village Unit</span>
                </button>
              </form>
            ) : (
              <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-850 text-center py-6">
                <span className="text-xl">🔒</span>
                <p className="text-xs text-slate-400 font-bold mt-2 uppercase tracking-wide">{t.unauthorized}</p>
                <p className="text-[10.5px] text-slate-500 mt-1 leading-relaxed">
                  Only Super Admins can map and bootstrap new regional communities. Switch role in top testing banner to try.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


