import React from 'react';
import { useAppState } from '../store';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, MessageSquare, Check, BarChart } from 'lucide-react';

export default function PollsSection() {
  const { 
    language, 
    polls, 
    userVotedPolls, 
    voteInPoll 
  } = useAppState();

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-2">
      {/* Immersive Header Card */}
      <div className="relative bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 overflow-hidden shadow-xl text-center space-y-4">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-600/10 rounded-full blur-2xl pointer-events-none" />
        
        <div className="inline-flex p-3 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-2xl text-white shadow-lg mx-auto">
          <Sparkles className="w-6 h-6 animate-pulse" />
        </div>
        
        <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
          {language === 'en' ? 'Democracy & Discussion polls' : 'लोकशाही आणि निवडणूक कौल मतचाचण्या'}
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
          {language === 'en' 
            ? 'Bhim Shakti members can participate in anonymous official surveys to decide village policies, community welfare funds allocation, and holiday celebrations.' 
            : 'भीम शक्ती सदस्य गावातील महत्त्वाचे धोरणात्मक निर्णय, समाज कल्याण निधीचे वितरण आणि सण-उत्सव नियोजनासाठी मत नोंदवू शकतात.'}
        </p>
      </div>

      {/* Active Polls Row */}
      <div className="space-y-6">
        {polls.length === 0 ? (
          <div className="bg-slate-900 border border-dashed border-slate-800 rounded-3xl p-8 text-center text-slate-400 space-y-3 shadow-lg">
            <div className="inline-flex p-3 bg-slate-950 rounded-2xl text-slate-550 border border-slate-800/40 mx-auto">
              <BarChart className="w-5 h-5 text-slate-455" />
            </div>
            <p className="text-sm font-black text-slate-200">
              {language === 'en' ? 'No Active Surveys' : 'सध्या कोणतीही मतचाचणी उपलब्ध नाही'}
            </p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              {language === 'en' 
                ? 'The Central Committee will organize and distribute survey topics here as new community guidelines arise.' 
                : 'नवीन सामूहिक विषयांवर निर्णय घेण्यासाठी मध्यवर्ती समितीद्वारे इथे लवकरच अधिकृत चाचण्या सुरू केल्या जातील.'}
            </p>
          </div>
        ) : (
          polls.map((poll) => {
            const votedOptionId = userVotedPolls[poll.id];
            const hasVoted = !!votedOptionId;
            const pollQuestion = language === 'en' ? poll.question_en : poll.question_mr;
            const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);

            return (
              <motion.div 
                key={poll.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] bg-indigo-500/15 text-indigo-400 border border-indigo-500/10 px-2.5 py-1 rounded-full font-extrabold uppercase tracking-widest">
                    {language === 'en' ? 'Active Survey' : 'सक्रिय चाचणी'}
                  </span>
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-bold">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                    {language === 'en' ? 'Realtime Results' : 'रिअलटाइम निकाल'}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-bold text-slate-100 leading-snug">
                  {pollQuestion}
                </h3>

                <div className="space-y-3 mt-3">
                  {poll.options.map((option) => {
                    const optionText = language === 'en' ? option.text_en : option.text_mr;
                    const votesCount = option.votes;
                    const percent = totalVotes > 0 ? Math.round((votesCount / totalVotes) * 100) : 0;
                    const isUserSelection = votedOptionId === option.id;

                    return (
                      <button
                        key={option.id}
                        disabled={hasVoted}
                        onClick={() => voteInPoll(poll.id, option.id)}
                        className={`w-full text-left relative p-4 rounded-xl border text-xs sm:text-sm transition duration-300 overflow-hidden ${
                          hasVoted 
                            ? 'border-slate-800 bg-slate-950/20 cursor-default' 
                            : 'border-slate-800 hover:border-indigo-500 bg-slate-950/40 hover:bg-slate-950/80 cursor-pointer text-slate-300'
                        }`}
                      >
                        {hasVoted && (
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percent}%` }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className={`absolute inset-y-0 left-0 ${
                              isUserSelection ? 'bg-indigo-600/20' : 'bg-slate-800/25'
                            }`}
                          />
                        )}

                        <div className="relative flex justify-between items-center gap-3 z-10">
                          <span className={`font-semibold ${isUserSelection ? 'text-indigo-400 ml-1' : 'text-slate-200'}`}>
                            {optionText}
                          </span>
                          {hasVoted && (
                            <span className="text-xs sm:text-sm font-black font-mono text-indigo-400 flex items-center gap-1.5">
                              {isUserSelection && <Check className="w-4 h-4 text-emerald-400" />}
                              <span>{percent}% ({votesCount})</span>
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 border-t border-slate-800/50 pt-4 mt-2">
                  <span>🎯 {totalVotes} votes submitted globally</span>
                  <span className="font-extrabold text-slate-400">
                    {hasVoted 
                      ? (language === 'en' ? 'Thanks for participating' : 'सहभागाबद्दल धन्यवाद') 
                      : (language === 'en' ? 'Survey closes soon' : 'मतदान लवकरच बंद होईल')
                    }
                  </span>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
