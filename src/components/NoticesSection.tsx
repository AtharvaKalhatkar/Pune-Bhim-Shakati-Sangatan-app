import { useAppState } from '../store';
import { translations } from '../localization';
import { MailOpen, ShieldAlert, Pin, ArrowRight, FileText, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function NoticesSection({ onViewMedia }: { onViewMedia: (url: string) => void }) {
  const { language, posts } = useAppState();
  const t = translations[language];

  // Filter posts that are marked as 'notice' or 'announcement'
  const noticePosts = posts.filter(p => p.post_type === 'notice' || p.is_urgent);

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-red-950/20 via-slate-900 to-slate-900 border border-red-500/10 p-5 rounded-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-left">
          <h2 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-500 animate-pulse" />
            <span>Official Sanghatan Circular Board</span>
          </h2>
          <p className="text-xs text-slate-400">
            Important regulatory declarations and urgent local safety notices from Central Pune Headquarters.
          </p>
        </div>
        <span className="text-[10px] uppercase font-bold text-red-400 bg-red-950/40 px-3 py-1.5 rounded-lg border border-red-500/25 tracking-widest flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5" />
          <span>Verified Channel</span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {noticePosts.length === 0 ? (
          <div className="md:col-span-2 bg-slate-900 border border-slate-800 p-12 text-center rounded-2xl text-slate-500 space-y-2">
            <MailOpen className="w-8 h-8 mx-auto text-slate-600" />
            <h4 className="text-slate-200 font-bold text-sm">No Urgent Circulars Active</h4>
            <p className="text-xs">Any urgent notices or administrative announcements will appear immediately on this board.</p>
          </div>
        ) : (
          noticePosts.map((post) => (
            <motion.div 
              key={post.id}
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`bg-slate-900 border rounded-2xl p-5 shadow-lg flex flex-col justify-between hover:border-slate-700/80 transition-all duration-300 ${
                post.is_urgent ? 'border-red-500/30 bg-gradient-to-tr from-red-950/10 to-slate-900' : 'border-slate-800'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded-md ${
                    post.is_urgent 
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                      : 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20'
                  }`}>
                    {post.is_urgent ? t.urgentLabel : 'NOTICE'}
                  </span>
                  <span className="text-[10px] text-slate-500 font-medium">
                    {post.notice_authority || 'Central HQ'}
                  </span>
                </div>

                <h3 className="text-slate-150 font-extrabold text-sm mb-2.5 leading-snug">
                  {language === 'en' ? post.body.substring(0, 110) : post.body_mr.substring(0, 110)}...
                </h3>

                <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed mb-4">
                  {language === 'en' ? post.body : post.body_mr}
                </p>
              </div>

              {post.media_urls && post.media_urls.length > 0 && (
                <div 
                  onClick={() => onViewMedia(post.media_urls[0])}
                  className="mb-4 aspect-video rounded-xl overflow-hidden cursor-pointer border border-slate-800/80 relative group"
                >
                  <img src={post.media_urls[0]} alt="Notice attachment" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-xs text-white font-bold">
                    🔍 Expand circular
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Verified by {post.author_name}</span>
                </div>
                <span>{new Date(post.created_at).toLocaleDateString()}</span>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
