import { useAppState } from '../store';
import { translations } from '../localization';
import { Calendar, MapPin, Check, PlusCircle, Bookmark, Share2 } from 'lucide-react';
import { motion } from 'motion/react';

const formatDateTime = (isoStr: string) => {
  try {
    const d = new Date(isoStr);
    return d.toLocaleDateString(undefined, { 
      weekday: 'long', 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  } catch {
    return isoStr;
  }
};

export default function EventsSection() {
  const { language, posts, rsvpEvents, toggleEventRSVP } = useAppState();
  const t = translations[language];

  // Filter events
  const eventPosts = posts.filter(p => p.post_type === 'event');

  return (
    <div className="space-y-6">
      
      {/* Banner introduction */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-left">
          <h2 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-400" />
            <span>Community Events Schedule</span>
          </h2>
          <p className="text-xs text-slate-400">
            Confirm your attendance and collaborate in planning decentralized village social programs in Pune.
          </p>
        </div>
      </div>

      {eventPosts.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 p-12 text-center rounded-2xl text-slate-500">
          <Calendar className="w-8 h-8 mx-auto text-slate-600 mb-2" />
          <h4 className="text-slate-200 font-bold text-sm">No Events Calendared</h4>
          <p className="text-xs">Any upcoming village forums or general assembly meetings will be listed here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {eventPosts.map((ev) => {
            const isRsvpd = !!rsvpEvents[ev.id];
            return (
              <motion.div
                key={ev.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between hover:border-slate-700/80 transition-all duration-300 relative overflow-hidden group"
              >
                {/* Event decorative side decoration */}
                <div className="absolute right-0 top-0 h-16 w-16 bg-indigo-600/10 rounded-full blur-xl pointer-events-none group-hover:scale-150 transition duration-500" />
                
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 font-bold rounded-xl px-3.5 py-2.5 text-center flex flex-col items-center justify-center min-w-[55px]">
                      <span className="text-sm font-black leading-none uppercase">
                        {ev.event_date ? new Date(ev.event_date).toLocaleDateString(undefined, { day: '2-digit' }) : '01'}
                      </span>
                      <span className="text-[10px] font-bold tracking-wider uppercase mt-1">
                        {ev.event_date ? new Date(ev.event_date).toLocaleDateString(undefined, { month: 'short' }) : 'JUN'}
                      </span>
                    </div>

                    <div className="text-left flex-1">
                      <span className="text-[9px] bg-indigo-950 text-indigo-300 font-extrabold tracking-wider uppercase px-2 py-0.5 rounded border border-indigo-900/40">
                        Assembly Meet
                      </span>
                      <h3 className="text-slate-150 font-black text-sm mt-1.5 leading-snug">
                        {language === 'en' ? ev.body.split(':')[0] : ev.body_mr.split(':')[0]}
                      </h3>
                    </div>
                  </div>

                  <p className="text-xs text-slate-350 leading-relaxed line-clamp-3 mb-4 text-left">
                    {language === 'en' ? ev.body : ev.body_mr}
                  </p>

                  <div className="space-y-2 bg-slate-950/60 p-3 rounded-xl border border-slate-850 text-[11px] mb-5 text-left">
                    <div className="flex items-center gap-2 text-slate-300 font-semibold">
                      <Calendar className="w-3.5 h-3.5 text-amber-500" />
                      <span>{ev.event_date ? formatDateTime(ev.event_date) : 'Upcoming Date'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="truncate">{ev.event_location || 'Pune Office'}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-slate-800/60 flex items-center justify-between gap-3 flex-wrap">
                  <div className="text-[10px] text-slate-550 font-medium">
                    {isRsvpd ? (
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        {t.rsvpd}
                      </span>
                    ) : (
                      <span className="text-slate-500">Confirm seat to access materials</span>
                    )}
                  </div>

                  <button
                    onClick={() => toggleEventRSVP(ev.id)}
                    className={`px-4.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isRsvpd 
                        ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30' 
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-950/40'
                    }`}
                  >
                    {isRsvpd ? t.rsvpd : t.rsvpNow}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
