import React, { useState, FormEvent } from 'react';
import { Post, Comment, UserRole } from '../types';
import { useAppState } from '../store';
import { translations } from '../localization';
import { 
  Heart, MessageSquare, Share2, Pin, Trash2, 
  MapPin, Calendar, Clock, Briefcase, ChevronRight, Send, Download, Check, Bookmark,
  Volume2, VolumeX, Copy, ExternalLink, Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Help formatDate
const formatDate = (isoStr: string) => {
  try {
    const d = new Date(isoStr);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return isoStr;
  }
};

export default function PostCard({ 
  post, 
  onViewMedia 
}: { 
  post: Post; 
  onViewMedia: (url: string) => void;
  key?: string | number;
}) {
  const { 
    language, 
    currentUser, 
    deletePost, 
    toggleLikePost, 
    userLikedPosts,
    getCommentsForPost,
    addComment,
    villages,
    rsvpEvents,
    toggleEventRSVP,
    applyForJob,
    userBookmarkedPosts,
    toggleBookmarkPost
  } = useAppState();

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [lastTap, setLastTap] = useState(0);
  const [showHeartPop, setShowHeartPop] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyName, setApplyName] = useState('');
  const [applyPhone, setApplyPhone] = useState('');
  const [appliedSuccessfully, setAppliedSuccessfully] = useState(false);
  const [shareToast, setShareToast] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);

  // Advanced features state
  const [showShareModal, setShowShareModal] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingLanguage, setSpeakingLanguage] = useState<'mr' | 'en'>('en');
  const [copiedTemplate, setCopiedTemplate] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const t = translations[language];
  const postComments = getCommentsForPost(post.id);
  const isPostLiked = !!userLikedPosts[post.id];
  const isRsvpd = !!rsvpEvents[post.id];
  const villageName = villages.find(v => v.id === post.village_id);

  // Can the current user edit/delete this post?
  // 1. Super Admin can do anything
  // 2. Village Admin can delete if post belongs to their specific village
  // 3. Normal users can't delete administrative posts
  const canModify = currentUser?.role === 'SUPER_ADMIN' || 
                    (currentUser?.role === 'VILLAGE_ADMIN' && currentUser?.village_id === post?.village_id);

  // Handle Double Tap to Like
  const handleDoubleTap = () => {
    const now = Date.now();
    const DOUBLE_PRESS_DELAY = 300;
    if (now - lastTap < DOUBLE_PRESS_DELAY) {
      if (!isPostLiked) {
        toggleLikePost(post.id);
      }
      setShowHeartPop(true);
      setTimeout(() => setShowHeartPop(false), 900);
    }
    setLastTap(now);
  };

  React.useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSpeak = (langCode: 'mr' | 'en') => {
    if (!('speechSynthesis' in window)) {
      alert(language === 'en' ? 'Speech translation not supported in this browser.' : 'या ब्राऊजरमध्ये आवाज वाचन उपलब्ध नाही.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToSpeak = langCode === 'mr' ? (post.body_mr || post.body) : post.body;
    if (!textToSpeak) return;

    window.speechSynthesis.cancel();
    
    // Create new speech utterance
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = langCode === 'mr' ? 'mr-IN' : 'en-IN';
    utterance.rate = 0.88; // clear pacing for older/rural village community folks
    
    utterance.onend = () => {
      setIsSpeaking(false);
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
    };

    setSpeakingLanguage(langCode);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleShare = () => {
    setShowShareModal(true);
  };

  const handleCopyLinkOnly = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/post/${post.id}`);
    }
    setShareToast(true);
    setTimeout(() => setShareToast(false), 2050);
  };

  const getShareTemplate = () => {
    const vName = villageName ? (language === 'en' ? villageName.name_en : villageName.name_mr) : (language === 'en' ? 'Central HQ' : 'मुख्य संघटन कार्यालय');
    const postEmoji = post.post_type === 'notice' ? '📣' : post.post_type === 'event' ? '📅' : post.post_type === 'education_job' ? '💼' : '📰';
    const typeLabelEn = post.post_type === 'notice' ? 'OFFICIAL NOTICE' : post.post_type === 'event' ? 'COMMUNITY EVENT' : post.post_type === 'education_job' ? 'CAREER/JOB ALERT' : 'DISTRICT BULLETIN';
    const typeLabelMr = post.post_type === 'notice' ? 'महत्वाची अधिकृत सूचना' : post.post_type === 'event' ? 'सार्वजनिक कार्यक्रम' : post.post_type === 'education_job' ? 'शिक्षण व रोजगार संधी' : 'ग्रामवार्ता विशेष';
    
    const titleText = language === 'en' ? `📌 ${typeLabelEn}` : `📌 ${typeLabelMr}`;
    const header = `✊ *पवित्र पुणे भीम शक्ती संघटन* ✊\n📍 ग्राम घटक: *${vName}*\n${postEmoji} *[${titleText}]*\n----------------------------------------\n\n`;
    
    const rawBody = language === 'en' ? post.body : (post.body_mr || post.body);
    const cleanedBody = rawBody.substring(0, 220) + (rawBody.length > 220 ? '...' : '');
    
    const footer = `\n\n----------------------------------------\n👇 संपूर्ण वृत्त वाचण्यासाठी, रोटेशन व चर्चासत्रात सामील होण्यासाठी आमच्या अधिकृत क्षेत्रीय मंच ग्रिडला भेट द्या:\n🔗 ${window.location.origin}/post/${post.id}\n\n✊ *जय भीम!*`;
    
    return `${header}${cleanedBody}${footer}`;
  };

  const handleCopyFullTemplate = () => {
    const fullText = getShareTemplate();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fullText);
    }
    setCopiedTemplate(true);
    setTimeout(() => setCopiedTemplate(false), 2050);
  };

  const handleApplySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!applyName.trim() || !applyPhone.trim()) return;
    
    applyForJob(post.id, applyName, applyPhone);
    setAppliedSuccessfully(true);
    setTimeout(() => {
      setShowApplyModal(false);
      setAppliedSuccessfully(false);
      setApplyName('');
      setApplyPhone('');
    }, 1800);
  };

  // Decide body to render
  const primaryBody = language === 'en' ? (post.body || '') : (post.body_mr || post.body || '');
  const secondaryBody = language === 'en' ? post.body_mr : post.body;

  const CHARACTER_LIMIT = 110;
  const isDescriptionLong = primaryBody && primaryBody.length > CHARACTER_LIMIT;
  const displayBodyText = isDescriptionLong && !isExpanded 
    ? primaryBody.substring(0, CHARACTER_LIMIT) 
    : primaryBody;

  return (
    <motion.article 
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`relative bg-slate-900 border overflow-hidden rounded-2xl shadow-xl transition-all duration-300 ${
        post.is_urgent 
          ? 'border-red-500/40 shadow-red-950/25 ring-1 ring-red-500/20' 
          : 'border-slate-800 hover:border-slate-700/80 shadow-slate-950/40'
      }`}
    >
      {/* Urgent Pulsing Alert Border Overlay */}
      {post.is_urgent && (
        <span className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-red-600 via-rose-500 to-red-600 animate-pulse" />
      )}

      {/* Card Header information */}
      <div className="p-4 sm:p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img 
            src={post.author_avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'} 
            alt={post.author_name} 
            className="w-10 h-10 rounded-full border border-slate-700 object-cover"
          />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-bold text-slate-100 hover:text-indigo-400 cursor-pointer">
                {post.author_name}
              </span>
              
              {/* Role badge */}
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wide ${
                post.author_role === 'SUPER_ADMIN' 
                  ? 'bg-amber-600/10 text-amber-400 border border-amber-500/20' 
                  : post.author_role === 'VILLAGE_ADMIN'
                  ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20'
                  : 'bg-emerald-600/10 text-emerald-400 border border-emerald-500/20'
              }`}>
                {post.author_role === 'SUPER_ADMIN' ? 'HQ' : 'ADMIN'}
              </span>

              {/* Village Association tag */}
              {villageName && (
                <span className="text-[10px] bg-slate-800 text-indigo-300 px-2 py-0.5 rounded-full border border-slate-700/60 font-semibold">
                  📌 {language === 'en' ? villageName.name_en : villageName.name_mr}
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1.5 font-medium">
              <Clock className="w-3 h-3 text-slate-500" />
              <span>{formatDate(post.created_at)}</span>
            </p>
          </div>
        </div>

        {/* Action Widgets (Delete, Pin, Bookmarks, and Premium Small Read-Aloud Speaker Hub) */}
        <div className="flex items-center gap-2">
          
          {/* Micro voice read aloud pill - Small, compact, at the top */}
          <div className="flex items-center gap-1.5 bg-slate-950/40 p-1 rounded-full border border-slate-800/60 shadow-inner">
            <button
              onClick={() => handleSpeak(language === 'en' ? 'en' : 'mr')}
              className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider flex items-center gap-1 transition-all duration-200 cursor-pointer ${
                isSpeaking && speakingLanguage === (language === 'en' ? 'en' : 'mr')
                  ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold' 
                  : 'text-indigo-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              {isSpeaking && speakingLanguage === (language === 'en' ? 'en' : 'mr') ? (
                <VolumeX className="w-2.5 h-2.5" />
              ) : (
                <Volume2 className="w-2.5 h-2.5" />
              )}
              <span>{language === 'en' ? 'Listen' : 'ऐका'}</span>
            </button>

            {post.body_mr && post.body && post.body_mr !== post.body && (
              <button
                onClick={() => handleSpeak(language === 'en' ? 'mr' : 'en')}
                className={`px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase transition-all duration-250 cursor-pointer ${
                  isSpeaking && speakingLanguage === (language === 'en' ? 'mr' : 'en')
                    ? 'bg-amber-550 text-slate-955 shadow-md font-extrabold'
                    : 'text-slate-500 hover:text-slate-350'
                }`}
                title="Listen translation"
              >
                <span>{language === 'en' ? 'मराठी' : 'EN'}</span>
              </button>
            )}

            {isSpeaking && (
              <div className="flex items-end gap-[2px] h-2.5 px-1 self-center">
                <span className="w-[1.5px] bg-amber-400 h-1.5 rounded-full animate-bounce" style={{ animationDuration: '0.4s' }} />
                <span className="w-[1.5px] bg-indigo-500 h-2.5 rounded-full animate-bounce" style={{ animationDelay: '100ms', animationDuration: '0.6s' }} />
                <span className="w-[1.5px] bg-emerald-500 h-2 rounded-full animate-bounce" style={{ animationDelay: '200ms', animationDuration: '0.5s' }} />
              </div>
            )}
          </div>

          {post.is_pinned && (
            <span className="bg-amber-500/10 text-amber-400 border border-amber-600/20 p-1.5 rounded-lg flex items-center justify-center animate-pulse" title="Pinned Post">
              <Pin className="w-3.5 h-3.5 fill-amber-400" />
            </span>
          )}

          {canModify && (
            <button 
              onClick={() => deletePost(post.id)}
              className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-800/80 transition cursor-pointer"
              title="Delete Post"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Specialized content frames based on post_type - Kept above media */}
      {/* Notice Info Frame */}
      {post.post_type === 'notice' && post.notice_authority && (
        <div className="mx-4 sm:mx-5 mb-3 p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
            <span className="text-slate-400">Notice Authority:</span>
            <span className="text-slate-205 font-bold">{post.notice_authority}</span>
          </div>
          <span className="text-[10px] bg-red-950 text-red-400 px-2 py-0.5 rounded uppercase font-bold tracking-wider">Official</span>
        </div>
      )}

      {/* Event Info Frame */}
      {post.post_type === 'event' && (
        <div className="mx-4 sm:mx-5 mb-3 p-4 bg-indigo-950/30 rounded-xl border border-indigo-900/40 text-xs">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-slate-205 font-semibold">
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>{post.event_date ? formatDate(post.event_date) : 'Upcoming'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <MapPin className="w-4 h-4 text-indigo-400" />
              <span className="truncate">{post.event_location || 'Pune Office'}</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-indigo-900/40 flex items-center justify-between gap-2 flex-wrap font-sans">
            <span className="text-[10px] text-slate-400 font-medium">Join other community members at the event venue.</span>
            <button
              onClick={() => toggleEventRSVP(post.id)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all cursor-pointer ${
                isRsvpd 
                  ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30' 
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
            >
              {isRsvpd ? t.rsvpd : t.rsvpNow}
            </button>
          </div>
        </div>
      )}

      {/* Careers Education Job Frame */}
      {post.post_type === 'education_job' && (
        <div className="mx-4 sm:mx-5 mb-3 p-4 bg-slate-950/80 rounded-xl border border-slate-800 text-xs flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-slate-205 font-bold">
              <Briefcase className="w-4 h-4 text-emerald-400" />
              <span>{post.job_company || 'Pune Bhim Shakti Sanghatan'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-404">
              <span className="bg-slate-800 px-2.5 py-0.5 rounded text-slate-300 border border-slate-705 font-semibold pb-1.5 pt-1">
                💰 {post.job_salary || 'Scholarship supported'}
              </span>
              <span className="text-slate-505">•</span>
              <span>{post.job_qualification || 'All open candidates'}</span>
            </div>
          </div>
          <button
            onClick={() => setShowApplyModal(true)}
            className="bg-emerald-600 hover:bg-emerald-505 transition text-white font-bold py-1.5 px-4 rounded-lg self-end md:self-auto cursor-pointer"
          >
            {t.applyNow}
          </button>
        </div>
      )}

      {/* Media Image / Video / Double Tap container */}
      {post.media_urls && post.media_urls.length > 0 && (() => {
        const isVideo = post.media_type === 'video' || 
          post.media_urls[0].startsWith('data:video/') || 
          /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(post.media_urls[0]);

        return (
          <div 
            onClick={!isVideo ? handleDoubleTap : undefined}
            className="relative aspect-video w-full bg-slate-950 flex items-center justify-center overflow-hidden group border-y border-slate-800/80"
          >
            {isVideo ? (
              <video 
                src={post.media_urls[0]} 
                controls 
                className="w-full h-full object-contain"
                preload="metadata"
              />
            ) : (
              <img 
                src={post.media_urls[0]} 
                alt="Post content illustration" 
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                loading="lazy"
              />
            )}

            {!isVideo && (
              <>
                {/* Overlay to tell double tap gesture */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3 pointer-events-none">
                  <span className="text-[10px] text-slate-300 bg-slate-950/70 py-1 px-2.5 rounded-full border border-slate-800 flex items-center gap-1">
                    <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
                    {t.doubleTapLike}
                  </span>
                </div>

                {/* Giant bouncy pop heart animation */}
                <AnimatePresence>
                  {showHeartPop && (
                    <motion.div 
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: [0, 1.3, 0.9, 1], opacity: [0, 0.9, 0.9, 0] }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="absolute inset-0 m-auto w-24 h-24 text-rose-500 drop-shadow-lg flex items-center justify-center pointer-events-none"
                    >
                      <Heart className="w-full h-full fill-rose-500" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}

            {/* Expand / View Full Screen Button */}
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onViewMedia(post.media_urls[0]);
              }}
              className="absolute top-3 right-3 p-1.5 bg-slate-955/85 border border-slate-800 text-slate-305 hover:text-white rounded-full hover:scale-105 transition cursor-pointer"
              title="Expand Media"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })()}

      {/* FEEDBACK METRICS - Instagram Style Left Right Action Icons Row */}
      <div className="p-3 sm:px-5 flex items-center justify-between border-t border-slate-800/40 text-slate-300 font-sans">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => toggleLikePost(post.id)}
            className={`flex items-center gap-1.5 p-1 rounded-lg hover:bg-slate-800/50 transition cursor-pointer font-bold text-xs ${
              isPostLiked ? 'text-rose-500' : 'text-slate-300 hover:text-rose-500'
            }`}
          >
            <Heart className={`w-4 h-4 ${isPostLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
          </button>

          <button 
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1.5 p-1 rounded-lg hover:bg-slate-800/50 transition cursor-pointer text-slate-300 hover:text-indigo-400 font-bold text-xs"
          >
            <MessageSquare className="w-4 h-4" />
          </button>

          <button 
            onClick={handleShare}
            className="flex items-center gap-1.5 p-1 rounded-lg hover:bg-slate-800/50 transition cursor-pointer text-slate-300 hover:text-indigo-400 font-bold text-xs"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        {/* Bookmark on the bottom right like Instagram */}
        <div className="relative">
          <button 
            onClick={() => toggleBookmarkPost(post.id)}
            className={`p-1.5 rounded-lg hover:bg-slate-800/55 transition cursor-pointer ${
              userBookmarkedPosts[post.id] ? 'text-amber-400' : 'text-slate-500 hover:text-slate-350'
            }`}
            title={userBookmarkedPosts[post.id] ? "Saved in Bookmarks" : "Save to Bookmarks"}
          >
            <Bookmark className={`w-4 h-4 ${userBookmarkedPosts[post.id] ? 'fill-amber-400 text-amber-400' : ''}`} />
          </button>

          {/* Share toast overlay */}
          <AnimatePresence>
            {shareToast && (
              <motion.span 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className="absolute right-0 bottom-10 bg-indigo-650 text-[10px] text-white py-1 px-2.5 rounded-lg shadow-md whitespace-nowrap border border-indigo-400/25 block z-30 font-bold"
              >
                ✓ Link copied!
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* LIKES & DESCRIPTION (CAPTION) - At the bottom, exactly like Instagram */}
      <div className="px-4 sm:px-5 pb-4 space-y-2.5 text-left font-sans border-t border-slate-850/35 pt-3">
        
        {/* Likes Count */}
        <p className="text-xs font-black text-slate-205 tracking-wide">
          {post.likes_count} {post.likes_count === 1 ? 'like' : 'likes'}
        </p>

        {/* Captioned Post Body */}
        <div className="text-xs sm:text-sm leading-relaxed text-slate-200">
          <span className="font-extrabold text-white mr-2 hover:text-indigo-400 cursor-pointer text-xs sm:text-sm">
            {post.author_name}
          </span>
          <span className="whitespace-pre-wrap font-normal align-middle">
            {displayBodyText}
          </span>
          
          {isDescriptionLong && !isExpanded && (
            <button
              onClick={() => setIsExpanded(true)}
              className="text-indigo-400 hover:text-indigo-305 font-extrabold text-xs ml-1 transition cursor-pointer uppercase tracking-wider"
            >
              ... more
            </button>
          )}
        </div>

        {/* Toggle secondary translation inline inside caption */}
        {post.body_mr && post.body && post.body_mr !== post.body && (
          <div className="pt-0.5">
            <button 
              onClick={() => setIsTranslating(!isTranslating)}
              className="text-[10px] text-indigo-400 hover:text-indigo-305 font-bold cursor-pointer flex items-center gap-1"
            >
              <span>{isTranslating ? 'Hide translation' : 'See translation / भाषांतर पहा'}</span>
              <ChevronRight className={`w-2.5 h-2.5 transition-transform ${isTranslating ? 'rotate-90' : ''}`} />
            </button>
            <AnimatePresence>
              {isTranslating && (
                <motion.p 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-slate-400 text-xs italic leading-relaxed mt-2 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/40 whitespace-pre-line"
                >
                  {secondaryBody}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Mini quick-link to comments list if closed */}
        {!showComments && postComments.length > 0 && (
          <button
            onClick={() => setShowComments(true)}
            className="text-[11px] text-slate-500 hover:text-slate-450 font-semibold cursor-pointer block"
          >
            {language === 'en' ? `View all ${postComments.length} comments` : `सर्व ${postComments.length} प्रतिक्रिया पहा`}
          </button>
        )}
      </div>

      {/* Bottom Sheet Drawer Integration for comments */}
      <AnimatePresence>
        {showComments && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-slate-950/70 border-t border-slate-800/60 overflow-hidden"
          >
            <div className="p-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase text-indigo-400 tracking-wider">
                  {t.comments} ({postComments.length})
                </h4>
              </div>

              {/* Comments Scroller */}
              <div className="max-h-56 overflow-y-auto space-y-3 pr-1">
                {postComments.length === 0 ? (
                  <p className="text-xs text-slate-500 italic py-2">No comments yet. Start the discussion!</p>
                ) : (
                  postComments.map((comment) => (
                    <div key={comment.id} className="text-xs flex gap-2.5 items-start bg-slate-900/65 p-2.5 rounded-xl border border-slate-800/50">
                      <img 
                        src={comment.author_avatar} 
                        alt={comment.author_name} 
                        className="w-7 h-7 rounded-full object-cover border border-slate-800 mt-0.5"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-semibold text-slate-200">{comment.author_name}</span>
                          <span className="text-[8px] bg-slate-800 text-slate-400 px-1 rounded uppercase">
                            {comment.author_role === 'SUPER_ADMIN' ? 'HQ' : comment.author_role === 'VILLAGE_ADMIN' ? 'ADMIN' : 'MEMBER'}
                          </span>
                        </div>
                        <p className="text-slate-300 mt-1 leading-relaxed">{comment.body}</p>
                        <span className="text-[8px] text-slate-500 mt-1.5 block">{formatDate(comment.created_at)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add Comment Inline Drawer */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!commentText.trim()) return;
                  addComment(post.id, commentText);
                  setCommentText('');
                }}
                className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-800/40"
              >
                <input 
                  type="text" 
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={t.addComment}
                  className="bg-slate-900 text-xs text-slate-100 placeholder:text-slate-500 rounded-lg py-2 px-3 border border-slate-800/80 focus:outline-none focus:border-indigo-500 flex-1"
                />
                <button 
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 p-2 text-white rounded-lg transition-all cursor-pointer flex items-center justify-center"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Career Apply Drawer Modal */}
      <AnimatePresence>
        {showApplyModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl relative"
            >
              <h3 className="text-base font-bold text-slate-150 mb-1 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-emerald-400" />
                <span>Job/Course Registration Portal</span>
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Registering for: <span className="text-indigo-300 font-semibold">{post.job_company}</span>
              </p>

              {appliedSuccessfully ? (
                <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
                  <div className="h-12 w-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                    <Check className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-200">Application Submitted!</h4>
                    <p className="text-xs text-slate-400 mt-1">Our Sanghatan learning coordinator will contact you shortly.</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleApplySubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs text-slate-400 font-bold mb-1.5 uppercase tracking-wide">
                      Full Name
                    </label>
                    <input 
                      type="text" 
                      required
                      value={applyName}
                      onChange={(e) => setApplyName(e.target.value)}
                      placeholder="e.g. Atharva Kamble"
                      className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 font-bold mb-1.5 uppercase tracking-wide">
                      Mobile Number
                    </label>
                    <input 
                      type="tel" 
                      required
                      value={applyPhone}
                      onChange={(e) => setApplyPhone(e.target.value)}
                      placeholder="e.g. +91 94220 xxxxx"
                      className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button 
                      type="button"
                      onClick={() => setShowApplyModal(false)}
                      className="bg-slate-800 hover:bg-slate-700 transition text-slate-300 font-bold text-xs py-2 px-4 rounded-lg flex-1 cursor-pointer"
                    >
                      {t.cancel}
                    </button>
                    <button 
                      type="submit"
                      className="bg-emerald-600 hover:bg-emerald-500 transition text-white font-bold text-xs py-2 px-4 rounded-lg flex-1 cursor-pointer"
                    >
                      {t.publish}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Advanced Gated Share Dialog Drawer Modal */}
      <AnimatePresence>
        {showShareModal && (
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.94, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 15 }}
              className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl relative text-left overflow-hidden"
            >
              <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-500" />

              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-indigo-400" />
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-white">
                      {language === 'en' ? 'Share Gated Community Bulletin' : 'समुदाय वृत्त प्रसारित करा'}
                    </h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">
                      {language === 'en' 
                        ? 'Broadcasting Pune district updates securely to villages' 
                        : 'पुणे जिल्हा ग्रामीण जन कल्याण मंचाचे वृत्त अधिकृतरीत्या पाठवा'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowShareModal(false)}
                  className="rounded-lg p-1 text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                >
                  <span className="text-xl font-bold leading-none">×</span>
                </button>
              </div>

              <div className="space-y-4">
                
                {/* Custom Card showing Whatsapp formatted text preview */}
                <div className="space-y-1.5 text-xs">
                  <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block">
                    {language === 'en' ? 'WhatsApp Status & Message Poster Template' : 'व्हॉट्सॲप स्टेटस व मेसेज फॉरमॅट प्रिव्ह्यू'}
                  </label>
                  <div className="bg-slate-950 border border-slate-850/80 rounded-2xl p-4 font-mono text-[10px] text-slate-300 leading-relaxed max-h-48 overflow-y-auto whitespace-pre-line relative">
                    {getShareTemplate()}
                    
                    <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleCopyFullTemplate}
                        className="p-2 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition text-[9px] font-bold flex items-center gap-1 cursor-pointer shadow-lg"
                      >
                        {copiedTemplate ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-355" />
                            <span>COPIED!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>COPY POSTER TEXT</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Direct quick action triggers row */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  
                  {/* WhatsApp Quick share button with prefilled content */}
                  <a
                    href={`https://api.whatsapp.com/send?text=${encodeURIComponent(getShareTemplate())}`}
                    target="_blank"
                    rel="noreferrer referrer"
                    className="bg-emerald-605/10 hover:bg-emerald-600 text-emerald-400 font-extrabold border border-emerald-500/20 rounded-2xl p-3 text-xs flex flex-col items-center justify-center gap-1 text-center transition duration-300 cursor-pointer shadow hover:text-white"
                  >
                    <span className="text-xl">💬</span>
                    <span>{language === 'en' ? 'Share to WhatsApp Status' : 'व्हॉट्सॲपवर पाठवा'}</span>
                  </a>

                  {/* Copy deep link only */}
                  <button
                    type="button"
                    onClick={handleCopyLinkOnly}
                    className="bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 font-extrabold border border-indigo-500/20 rounded-2xl p-3 text-xs flex flex-col items-center justify-center gap-1 text-center transition duration-305 cursor-pointer shadow hover:text-white"
                  >
                    <Copy className="w-4.5 h-4.5 text-indigo-400" />
                    <span>
                      {shareToast ? (language === 'en' ? 'Link Copied!' : 'लिंक तयार!') : (language === 'en' ? 'Copy Access Link Only' : 'फक्त पोस्ट लिंक कॉपी करा')}
                    </span>
                  </button>

                </div>

                {/* Footer hints */}
                <p className="text-[10px] text-slate-500 italic mt-1 text-center leading-relaxed">
                  📢 {language === 'en' 
                    ? 'Note: Access is gated. Only users authenticated with village codes can join discussions on the grid.' 
                    : 'महत्वाची नोंद: केवळ गावाचा अधिकृत कोड असलेल्या ग्रामस्थांनाच पूर्ण मंच तसेच चर्चेमध्ये सामील होता येईल.'}
                </p>

                <button
                  type="button"
                  onClick={() => setShowShareModal(false)}
                  className="w-full bg-slate-800 hover:bg-slate-750 transition text-slate-350 font-bold py-2.5 rounded-xl text-xs text-center cursor-pointer mt-1"
                >
                  {language === 'en' ? 'Close Share Hub' : 'खिडकी बंद करा'}
                </button>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
