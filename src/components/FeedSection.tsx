import React, { useState, useEffect } from 'react';
import { useAppState } from '../store';
import { translations } from '../localization';
import { Post, PostType } from '../types';
import PostCard from './PostCard';
import CreatePostModal from './CreatePostModal';
import { Search, Plus, Filter, Users, MapPin, SlidersHorizontal, RefreshCw, Bookmark, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function FeedSection({ onViewMedia }: { onViewMedia: (url: string) => void }) {
  const { 
    language, 
    posts, 
    villages, 
    selectedVillageId, 
    setSelectedVillageId,
    searchQuery,
    setSearchQuery,
    activePostType,
    setActivePostType,
    userBookmarkedPosts,
    polls,
    userVotedPolls,
    voteInPoll,
    currentUser
  } = useAppState();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);
  const t = translations[language];

  // Progressive feed pagination limits
  const POSTS_PER_PAGE = 8;
  const [visibleFeedCount, setVisibleFeedCount] = useState(POSTS_PER_PAGE);

  // Reset pagination on filter change
  useEffect(() => {
    setVisibleFeedCount(POSTS_PER_PAGE);
  }, [selectedVillageId, activePostType, searchQuery, showBookmarksOnly]);

  // Map post categories into display labels for filter pills
  const contentFilters: { key: PostType | 'all'; label: string }[] = [
    { key: 'all', label: t.filterAll },
    { key: 'announcement', label: t.filterAnnouncements },
    { key: 'notice', label: t.filterNotices },
    { key: 'event', label: t.filterEvents },
    { key: 'education_job', label: t.filterEducationJobs }
  ];

  // Helper score matching engine for searching
  const filteredPosts = posts.filter(post => {
    // Security Gating: Members and Village Admins can only see posts of their own village + global ones
    const userRole = currentUser.role;
    const userVillageId = currentUser.village_id;
    if (userRole !== 'SUPER_ADMIN') {
      if (post.village_id !== 'all' && post.village_id !== userVillageId) {
        return false;
      }
    }

    // Apply bookmarked posts filter if toggled
    if (showBookmarksOnly && !userBookmarkedPosts[post.id]) {
      return false;
    }

    // 1. Filter by Village Group
    if (selectedVillageId !== 'all' && post.village_id !== 'all' && post.village_id !== selectedVillageId) {
      return false;
    }

    // 2. Filter by Category Type
    if (activePostType !== 'all' && post.post_type !== activePostType) {
      return false;
    }

    // 3. Search text scoring
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchBodyEn = post.body?.toLowerCase().includes(q);
      const matchBodyMr = post.body_mr?.toLowerCase().includes(q);
      const matchAuthor = post.author_name?.toLowerCase().includes(q);
      const matchLocation = post.event_location?.toLowerCase().includes(q);
      const matchCompany = post.job_company?.toLowerCase().includes(q);
      
      return matchBodyEn || matchBodyMr || matchAuthor || matchLocation || matchCompany;
    }

    return true;
  });

  // Sort Posts: Newest (latest) posts first, exactly like Instagram
  const sortedPosts = [...filteredPosts].sort((a, b) => {
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  return (
    <div className="space-y-6">
      
      {/* Search and Quick Header Pills Banner */}
      <div className="bg-slate-900 p-4 sm:p-5 rounded-2xl border border-slate-800 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full bg-slate-950 text-slate-100 placeholder:text-slate-500 rounded-xl pl-10 pr-4 py-3 text-xs border border-slate-800 focus:outline-none focus:border-indigo-600 transition"
            />
          </div>
          {currentUser.role !== 'MEMBER' && (
            <button 
              onClick={() => setShowCreateModal(true)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-5 rounded-xl text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-950/40"
            >
              <Plus className="w-4 h-4" />
              <span>{t.createPost}</span>
            </button>
          )}
        </div>

        {/* Categories Filters List */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none border-t border-slate-800/40 pt-3">
          <div className="p-1 px-2 border border-slate-800 rounded-lg text-slate-400 flex items-center gap-1 bg-slate-950/40 text-[10px] uppercase font-bold tracking-wider mr-2">
            <SlidersHorizontal className="w-3 h-3 text-indigo-400" />
            <span>{t.postType}</span>
          </div>
          {contentFilters.map((fl) => {
            const isSelected = activePostType === fl.key;
            return (
              <button
                key={fl.key}
                onClick={() => setActivePostType(fl.key)}
                className={`py-1.5 px-3.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-300 pointer-events-auto cursor-pointer ${
                  isSelected 
                    ? 'bg-indigo-600 font-bold text-white shadow-md' 
                    : 'bg-slate-950 border border-slate-850 text-slate-400 hover:text-slate-200 hover:border-slate-800'
                }`}
              >
                {fl.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid Layout containing sidebar filters on Desktop, and full scroller */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side Column: lg:col-span-3 (Villages Filter & Bookmarked Items Directory) */}
        <div className="lg:col-span-3 space-y-4 lg:sticky lg:top-48 z-10">
          
          {/* Saved Bookmarks Filter Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded font-bold uppercase tracking-wide">
                {language === 'en' ? 'My Library' : 'माझे संग्रहालय'}
              </span>
              <Bookmark className={`w-4 h-4 ${showBookmarksOnly ? 'text-amber-400 fill-amber-400' : 'text-slate-500'}`} />
            </div>
            
            <p className="text-xs text-slate-400 leading-normal">
              {language === 'en' 
                ? 'Save important jobs, notifications, and notices for quick access lookup.' 
                : 'महत्त्वाच्या नोकऱ्या, सूचना आणि घोषणा थेट साठवून ठेवा.'}
            </p>

            <button
              onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
              className={`w-full flex items-center justify-between p-3 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                showBookmarksOnly
                  ? 'bg-amber-500/20 text-amber-305 border-amber-500/40 shadow-md'
                  : 'bg-slate-950 border-slate-850 hover:border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <span>{language === 'en' ? 'Bookmarked Posts' : 'साठवलेल्या पोस्ट्स'}</span>
              <span className="bg-slate-900 px-2.5 py-0.5 text-[10px] text-amber-400 border border-slate-800 rounded-full font-black">
                {Object.values(userBookmarkedPosts).filter(Boolean).length}
              </span>
            </button>
          </div>

          {/* Villages List Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg space-y-4 font-sans">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase text-indigo-400 tracking-wider flex items-center gap-1.5">
                <Users className="w-4 h-4 text-amber-500" />
                <span>{t.villages}</span>
              </h3>
              <span className="text-[10px] bg-indigo-950 text-indigo-300 font-bold px-1.5 py-0.5 rounded border border-indigo-900/45">
                Pune
              </span>
            </div>

            <div className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 scrollbar-none">
              {villages.map((village) => {
                const isActive = selectedVillageId === village.id;
                const isLocked = currentUser.role !== 'SUPER_ADMIN' && village.id !== 'all' && village.id !== currentUser.village_id;

                return (
                  <button
                    key={village.id}
                    disabled={isLocked}
                    onClick={() => {
                      if (isLocked) return;
                      setSelectedVillageId(village.id);
                      setShowBookmarksOnly(false); // turn off bookmarks to show the village's active posts
                    }}
                    className={`w-full sm:w-auto lg:w-full flex-shrink-0 text-left py-2.5 px-3.5 rounded-xl transition border text-xs flex items-center justify-between gap-3 select-none ${
                      isLocked 
                        ? 'opacity-40 cursor-not-allowed bg-slate-950/20 border-slate-900/60 text-slate-500'
                        : isActive && !showBookmarksOnly
                        ? 'bg-gradient-to-r from-indigo-950/60 to-purple-950/40 text-white border-indigo-500/80 shadow-sm font-bold cursor-pointer' 
                        : 'bg-slate-950/40 border-slate-850 hover:border-slate-800 text-slate-350 hover:text-white cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <MapPin className={`w-3.5 h-3.5 ${isActive && !showBookmarksOnly && !isLocked ? 'text-amber-500' : 'text-slate-500'}`} />
                      <span className="font-semibold">
                        {language === 'en' ? village.name_en : village.name_mr}
                      </span>
                    </div>

                    {isLocked ? (
                      <span className="text-[10px] text-amber-500 font-bold flex items-center gap-0.5">
                        <span>🔒</span>
                      </span>
                    ) : (
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                        isActive && !showBookmarksOnly ? 'bg-indigo-950 text-indigo-300 border border-indigo-500/20' : 'bg-slate-800 text-slate-500'
                      }`}>
                        {village.member_count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Center main Feed Column: lg:col-span-6 */}
        <div className="lg:col-span-6 space-y-5">
          
          {/* Active Filter summary title banner */}
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] uppercase font-black tracking-wider text-slate-400">
              {showBookmarksOnly 
                ? (language === 'en' ? 'Showing bookmarked updates' : 'साठवलेल्या आवश्यक पोस्ट्स') 
                : `Showing ${sortedPosts.length} updates`
              }
            </span>
            <span className="text-xs text-slate-400 italic">
              {t.doubleTapLike}
            </span>
          </div>

          <div className="space-y-5">
            <AnimatePresence mode="popLayout">
              {sortedPosts.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  key="feed-empty-state"
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-455 shadow-md flex flex-col items-center justify-center space-y-4"
                >
                  <span className="text-4xl">📭</span>
                  <div>
                    <h4 className="text-slate-200 font-bold mb-1 text-sm">
                      {showBookmarksOnly 
                        ? (language === 'en' ? 'No bookmarked items yet.' : 'अजून कोणतीही पोस्ट साठवलेली नाही.')
                        : t.noPostsYet
                      }
                    </h4>
                    <p className="text-xs text-slate-500">
                      {showBookmarksOnly 
                        ? (language === 'en' ? 'Click the bookmark icon on any post card above to save it.' : 'साठवण्यासाठी कोणत्याही पोस्ट कार्डवरील चिन्ह दाबा.')
                        : 'Try adjusting your filters or search criteria.'
                      }
                    </p>
                  </div>
                </motion.div>
              ) : (
                sortedPosts.slice(0, visibleFeedCount).map((post) => (
                  <PostCard 
                    key={post.id} 
                    post={post} 
                    onViewMedia={onViewMedia} 
                  />
                ))
              )}
            </AnimatePresence>

            {sortedPosts.length > visibleFeedCount && (
              <div className="flex flex-col items-center justify-center pt-2 pb-6 space-y-2.5">
                <span className="text-xs text-slate-500 font-semibold">
                  Showing {Math.min(visibleFeedCount, sortedPosts.length)} of {sortedPosts.length} posts
                </span>
                <button
                  onClick={() => setVisibleFeedCount(prev => prev + POSTS_PER_PAGE)}
                  className="px-6 py-2.5 bg-slate-900 border border-slate-800 hover:border-slate-705 hover:bg-slate-850 text-indigo-400 hover:text-white rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <span>Load More Posts</span>
                  <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Side Column: lg:col-span-3 (State Polls only) */}
        <div className="lg:col-span-3 space-y-5 lg:sticky lg:top-48 z-10">
          
          {/* 1. Polls Card */}
          {polls && polls.map((poll) => {
            if (!poll) return null;
            const votedOptionId = userVotedPolls ? userVotedPolls[poll.id] : undefined;
            const hasVoted = !!votedOptionId;
            const pollQuestion = language === 'en' ? (poll.question_en || '') : (poll.question_mr || poll.question_en || '');
            const totalVotes = poll.options ? poll.options.reduce((sum, opt) => sum + (opt?.votes || 0), 0) : 0;

            return (
              <div key={poll.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg space-y-3 font-sans">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase font-black tracking-wider text-indigo-405">
                    <span className="inline-flex w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                    <span>{language === 'en' ? 'Community Opinion Poll' : 'समुदाय मत चाचणी'}</span>
                  </div>
                  <span className="text-[9px] bg-slate-950 text-slate-400 px-2 py-0.5 rounded border border-slate-850">Live</span>
                </div>
                
                <h4 className="text-xs sm:text-sm font-bold text-slate-205 leading-snug">
                  {pollQuestion}
                </h4>

                <div className="space-y-2 mt-2">
                  {poll.options && poll.options.map((option) => {
                    const optionText = language === 'en' ? option.text_en : option.text_mr;
                    const votesCount = option.votes || 0;
                    const percent = totalVotes > 0 ? Math.round((votesCount / totalVotes) * 100) : 0;
                    const isUserSelection = votedOptionId === option.id;

                    return (
                      <button
                        key={option.id}
                        disabled={hasVoted}
                        onClick={() => voteInPoll(poll.id, option.id)}
                        className={`w-full text-left relative p-3 rounded-xl border text-xs transition duration-300 overflow-hidden ${
                          hasVoted 
                            ? 'border-slate-800 bg-slate-950/20 cursor-default' 
                            : 'border-slate-800 hover:border-indigo-500 bg-slate-950/40 hover:bg-slate-950/80 cursor-pointer text-slate-300'
                        }`}
                      >
                        {/* Interactive fill percentage visual bar */}
                        {hasVoted && (
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percent}%` }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            className={`absolute inset-y-0 left-0 ${
                              isUserSelection ? 'bg-indigo-600/20' : 'bg-slate-800/20'
                            }`}
                          />
                        )}

                        <div className="relative flex justify-between items-center gap-3 z-10">
                          <span className={`font-medium ${isUserSelection ? 'text-indigo-300 font-bold' : 'text-slate-300'}`}>
                            {optionText}
                          </span>
                          {hasVoted && (
                            <span className="text-[11px] font-black font-mono text-indigo-400">
                              {percent}%
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-800/50 pt-2.5">
                  <span>🗳️ {totalVotes} votes casted</span>
                  <span className="font-semibold text-slate-400">{hasVoted ? (language === 'en' ? 'Response Received' : 'मजकूर नोंदवला') : (language === 'en' ? 'Anonymous Poll' : 'अनामित मत')}</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Render Add Post Dialog Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <CreatePostModal onClose={() => setShowCreateModal(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
