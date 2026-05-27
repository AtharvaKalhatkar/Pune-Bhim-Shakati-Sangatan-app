import React, { useState, FormEvent } from 'react';
import { useAppState } from '../store';
import { translations } from '../localization';
import { Briefcase, GraduationCap, CheckCircle, Smartphone, UserCheck, ShieldPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function JobsSection({ category }: { category?: 'all' | 'job' | 'scholarship' }) {
  const { language, posts, jobApplications, applyForJob } = useAppState();
  const t = translations[language];

  // Filters candidates
  const jobPosts = posts.filter(p => {
    if (p.post_type !== 'education_job') return false;
    if (category === 'scholarship') {
      const isSch = p.body.toLowerCase().includes('scholarship') || 
                    p.body.toLowerCase().includes('coaching') || 
                    p.body_mr.toLowerCase().includes('शिष्यवृत्ती') || 
                    p.body_mr.toLowerCase().includes('कोचिंग');
      return isSch;
    }
    if (category === 'job') {
      const isSch = p.body.toLowerCase().includes('scholarship') || 
                    p.body.toLowerCase().includes('coaching') || 
                    p.body_mr.toLowerCase().includes('शिष्यवृत्ती') || 
                    p.body_mr.toLowerCase().includes('कोचिंग');
      return !isSch;
    }
    return true;
  });

  const [applyPostId, setApplyPostId] = useState<string | null>(null);
  const [applicantName, setApplicantName] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [successApply, setSuccessApply] = useState(false);

  const handleApply = (e: FormEvent) => {
    e.preventDefault();
    if (!applicantName.trim() || !applicantPhone.trim() || !applyPostId) return;

    applyForJob(applyPostId, applicantName.trim(), applicantPhone.trim());
    setSuccessApply(true);
    setTimeout(() => {
      setApplyPostId(null);
      setSuccessApply(false);
      setApplicantName('');
      setApplicantPhone('');
    }, 1800);
  };

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-left">
          <h2 className="text-lg font-black tracking-tight text-white flex items-center gap-1.5">
            <GraduationCap className="w-5.5 h-5.5 text-emerald-400" />
            <span>Education & Employment Support Desk</span>
          </h2>
          <p className="text-xs text-slate-400">
            Access free Competitive Exams coaching guidance (MPSC/UPSC), software skills learning, and local job vacancies.
          </p>
        </div>
      </div>

      {jobPosts.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 p-12 text-center rounded-2xl text-slate-505">
          <Briefcase className="w-8 h-8 mx-auto text-slate-600 mb-2" />
          <h4 className="text-slate-200 font-bold text-sm">No Open Openings Found</h4>
          <p className="text-xs">Any scholarship courses or private/government employment opportunities will be displayed here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobPosts.map((job) => {
            // Count actual applications submitted
            const applicationsCount = jobApplications.filter(app => app.job_id === job.id).length;
            const hasApplied = jobApplications.some(app => app.job_id === job.id);

            return (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -2 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl hover:border-slate-750 transition flex flex-col justify-between text-left"
              >
                <div>
                  <div className="flex items-center justify-between gap-2.5 mb-3.5">
                    <span className="text-[9px] bg-emerald-950 text-emerald-300 font-black uppercase px-2.5 py-0.5 rounded border border-emerald-900/40 tracking-wider">
                      Opportunity
                    </span>
                    <span className="text-[10px] text-slate-500 font-semibold uppercase">
                      Jobs Board
                    </span>
                  </div>

                  <h3 className="text-slate-100 font-extrabold text-sm mb-1 leading-tight">
                    {language === 'en' ? job.body.split(':')[0] : job.body_mr.split(':')[0]}
                  </h3>
                  <p className="text-xs font-semibold text-indigo-400 mb-3">
                    {job.job_company || 'Pune Bhim Shakti Sanghatan'}
                  </p>

                  <p className="text-xs text-slate-450 line-clamp-3 leading-relaxed mb-4">
                    {language === 'en' ? job.body : job.body_mr}
                  </p>

                  <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-850 text-[10px] space-y-2 mb-4">
                    <div className="flex items-center justify-between text-slate-350">
                      <span className="font-bold flex items-center gap-1.5 text-slate-400">
                        <span>💰 Package:</span>
                      </span>
                      <span className="text-indigo-300 font-bold">{job.job_salary || 'Scholarship Supported'}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-350">
                      <span className="font-bold flex items-center gap-1.5 text-slate-400">
                        <span>📋 Criteria:</span>
                      </span>
                      <span className="text-slate-200 font-semibold">{job.job_qualification || 'All aspirants'}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between gap-2 flex-wrap">
                  <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wide">
                    {applicationsCount > 0 ? `🔥 ${applicationsCount} Applicants` : 'No submissions yet'}
                  </div>

                  {hasApplied ? (
                    <span className="text-emerald-400 text-xs font-bold flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" />
                      Applied
                    </span>
                  ) : (
                    <button
                      onClick={() => setApplyPostId(job.id)}
                      className="bg-emerald-600 hover:bg-emerald-500 transition text-white font-bold py-1 px-3 rounded-lg text-xs cursor-pointer"
                    >
                      {t.applyNow}
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Apply Modal Drawer */}
      <AnimatePresence>
        {applyPostId && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl relative text-left"
            >
              <h3 className="text-sm font-black uppercase text-slate-100 mb-2 flex items-center gap-2">
                <ShieldPlus className="w-5 h-5 text-emerald-400" />
                <span>Job Interest Registration</span>
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Enter your details to register interest. A coordinator will verify your eligibility profile.
              </p>

              {successApply ? (
                <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="h-12 w-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                    <UserCheck className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-200">Registration Success!</h4>
                    <p className="text-xs text-slate-400 mt-1">Details submitted in regional Postgres/Supabase tables.</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleApply} className="space-y-4">
                  <div>
                    <label className="block text-xs text-slate-400 font-bold mb-1.5 uppercase tracking-wide">
                      Applicant Full Name
                    </label>
                    <input 
                      type="text" 
                      required
                      value={applicantName}
                      onChange={(e) => setApplicantName(e.target.value)}
                      placeholder="e.g. Ramesh Kamble"
                      className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 font-bold mb-1.5 uppercase tracking-wide">
                      Mobile Number (WhatsApp preferred)
                    </label>
                    <input 
                      type="tel" 
                      required
                      value={applicantPhone}
                      onChange={(e) => setApplicantPhone(e.target.value)}
                      placeholder="e.g. +91 91234 56789"
                      className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="flex gap-2.5 pt-2">
                    <button 
                      type="button"
                      onClick={() => setApplyPostId(null)}
                      className="bg-slate-800 hover:bg-slate-700 transition text-slate-350 font-bold text-xs py-2 px-4 rounded-lg flex-1 cursor-pointer"
                    >
                      {t.cancel}
                    </button>
                    <button 
                      type="submit"
                      className="bg-emerald-600 hover:bg-emerald-500 transition text-white font-bold text-xs py-2 px-4 rounded-lg flex-1 cursor-pointer shadow-lg shadow-emerald-950/50"
                    >
                      Submit Application
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
