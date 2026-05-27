import React, { useState, FormEvent, ChangeEvent } from 'react';
import { useAppState } from '../store';
import { translations } from '../localization';
import { PostType } from '../types';
import { X, Image, AlertTriangle, Pin, Sparkles, UploadCloud, Video, Trash, Check } from 'lucide-react';
import { motion } from 'motion/react';

const MEDIA_PRESETS = [
  { label: 'Youth Rally', url: 'https://images.unsplash.com/photo-1544535830-9d5a41a49704?auto=format&fit=crop&q=80&w=600' },
  { label: 'Counseling', url: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&q=80&w=600' },
  { label: 'Conference', url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=600' },
  { label: 'Village Sanitation', url: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&q=80&w=600' },
];

export default function CreatePostModal({ onClose }: { onClose: () => void }) {
  const { 
    language, 
    currentUser, 
    villages, 
    addPost 
  } = useAppState();

  const t = translations[language];

  // Form states
  const [body, setBody] = useState('');
  const [postType, setPostType] = useState<PostType>('community');
  const [villageId, setVillageId] = useState<string>(currentUser.village_id || 'all');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [isPinned, setIsPinned] = useState(false);
  const [isUrgent, setIsUrgent] = useState(false);

  // Specialized parameters based on postType
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [jobCompany, setJobCompany] = useState('');
  const [jobSalary, setJobSalary] = useState('');
  const [jobQual, setJobQual] = useState('');
  const [noticeAuth, setNoticeAuth] = useState('');

  // Rights Enforcement
  const isSuperAdmin = currentUser.role === 'SUPER_ADMIN';
  const isVillageAdmin = currentUser.role === 'VILLAGE_ADMIN';
  const isMember = currentUser.role === 'MEMBER';

  // Allowed categories
  const categories: { key: PostType; label: string }[] = [];
  if (isSuperAdmin) {
    categories.push(
      { key: 'community', label: 'Community Feed' },
      { key: 'announcement', label: 'Global Announcement' },
      { key: 'notice', label: 'Official Notice' },
      { key: 'event', label: 'Event Agenda' },
      { key: 'education_job', label: 'Career / Job' }
    );
  } else if (isVillageAdmin) {
    categories.push(
      { key: 'community', label: 'Community Post' },
      { key: 'announcement', label: 'Village Announcement' },
      { key: 'notice', label: 'Village Notice' }
    );
  } else {
    // Normal members can only submit community chatter
    categories.push({ key: 'community', label: 'Member Post' });
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;

    // Build media array if URL exists
    const media_urls = mediaUrl.trim() ? [mediaUrl.trim()] : [];

    addPost({
      village_id: isMember ? (currentUser.village_id || 'v1') : villageId,
      body: body.trim(),
      body_mr: body.trim(),
      media_urls,
      media_type: mediaType,
      post_type: isMember ? 'community' : postType,
      is_pinned: (isSuperAdmin || isVillageAdmin) ? isPinned : false,
      is_urgent: (isSuperAdmin || isVillageAdmin) ? isUrgent : false,
      event_date: postType === 'event' ? eventDate : undefined,
      event_location: postType === 'event' ? eventLocation : undefined,
      job_company: postType === 'education_job' ? jobCompany : undefined,
      job_salary: postType === 'education_job' ? jobSalary : undefined,
      job_qualification: postType === 'education_job' ? jobQual : undefined,
      notice_authority: postType === 'notice' ? noticeAuth : undefined
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
      <motion.div 
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        className="bg-slate-900 border border-slate-850 w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl my-8"
      >
        {/* Modal Header */}
        <div className="bg-slate-950 p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span className="text-sm font-black uppercase text-slate-100 tracking-wider">
              {t.createPost}
            </span>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          
          {/* Post Category selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wide">
                {t.postType}
              </label>
              <select 
                value={postType}
                onChange={(e) => setPostType(e.target.value as PostType)}
                className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
              >
                {categories.map((cat) => (
                  <option key={cat.key} value={cat.key}>{cat.label}</option>
                ))}
              </select>
            </div>

            {/* Target Village select (only visible to admins, members auto-target their village) */}
            {!isMember && (
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wide">
                  Target Village Scope
                </label>
                <select 
                  value={villageId}
                  onChange={(e) => setVillageId(e.target.value)}
                  className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                >
                  <option value="all">Global / All Pune</option>
                  {villages.filter(v => v.id !== 'all').map((v) => (
                    <option key={v.id} value={v.id}>
                      {language === 'en' ? v.name_en : v.name_mr} Unit
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Unified Text Field - Multi-lingual support */}
          <div>
            <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wide">
              {language === 'en' ? 'Post Content / संदेश' : 'मजकूर लिहा / संदेश प्रविष्ट करा'}
            </label>
            <textarea 
              rows={4}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={language === 'en' ? 'What’s on your mind? Write in English, Marathi or any language...' : 'आपल्या मनात काय आहे? इंग्रजी, मराठी किंवा कोणत्याही भाषेत संदेश प्रविष्ट करा...'}
              className="bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-3 w-full text-xs focus:outline-none focus:border-indigo-500 placeholder:text-slate-600 font-sans"
            />
          </div>

          {/* Specialized Parameters Panel for Events / Jobs / Notices */}
          {postType === 'notice' && (
            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 space-y-3">
              <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wide">Notice Context</h4>
              <div>
                <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Notice Issuing Authority</label>
                <input 
                  type="text"
                  value={noticeAuth}
                  onChange={(e) => setNoticeAuth(e.target.value)}
                  placeholder="e.g. Pune Central Youth Committee, Wagholi General Assembly"
                  className="bg-slate-900 border border-slate-800 text-slate-200 rounded-lg p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          )}

          {postType === 'event' && (
            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 space-y-3.5">
              <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wide">Setup Event Agenda</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Event Schedule Date & Time</label>
                  <input 
                    type="datetime-local"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="bg-slate-900 border border-slate-800 text-slate-200 rounded-lg p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Event Location Venue</label>
                  <input 
                    type="text"
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    placeholder="e.g. Ambedkar Bhavan Hall, Station Rd, Pune"
                    className="bg-slate-900 border border-slate-800 text-slate-200 rounded-lg p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}

          {postType === 'education_job' && (
            <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 space-y-3">
              <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wide">Job / Educational Scheme Details</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Organization/Company</label>
                  <input 
                    type="text"
                    value={jobCompany}
                    onChange={(e) => setJobCompany(e.target.value)}
                    placeholder="e.g. Bhim Shakti Education Foundation"
                    className="bg-slate-900 border border-slate-800 text-slate-200 rounded-lg p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Salary or Cost support</label>
                  <input 
                    type="text"
                    value={jobSalary}
                    onChange={(e) => setJobSalary(e.target.value)}
                    placeholder="e.g. Free Scholarship / ₹20,000 pm"
                    className="bg-slate-900 border border-slate-800 text-slate-200 rounded-lg p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase">Eligibility Criteria</label>
                  <input 
                    type="text"
                    value={jobQual}
                    onChange={(e) => setJobQual(e.target.value)}
                    placeholder="e.g. Graduate, 10th pass, etc."
                    className="bg-slate-900 border border-slate-800 text-slate-200 rounded-lg p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Media Attachments Section with Genuine Local Device Upload */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wide">
                Upload Media Device Attachment
              </label>

              {mediaUrl ? (
                /* Beautiful Rich Live Preview from Upload */
                <div className="relative border border-slate-800 rounded-xl overflow-hidden bg-slate-950 p-2">
                  <div className="aspect-video w-full rounded-lg overflow-hidden relative group bg-black flex items-center justify-center">
                    {mediaType === 'video' ? (
                      <video 
                        src={mediaUrl} 
                        controls 
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <img 
                        src={mediaUrl} 
                        alt="Uploaded preview" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    
                    <div className="absolute top-3 right-3 flex gap-2">
                      <span className="bg-slate-900/80 border border-slate-700 text-xs px-2.5 py-1 rounded-md font-bold text-slate-200 uppercase tracking-wider backdrop-blur-sm">
                        {mediaType}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setMediaUrl('');
                          setMediaType('image');
                        }}
                        className="p-1 px-2.5 bg-rose-650 hover:bg-rose-600 text-white rounded-md text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <Trash className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* Interactive Browse/Upload Dropzone */
                <label className="border-2 border-dashed border-slate-800 hover:border-indigo-505/60 rounded-xl p-6 bg-slate-950/40 flex flex-col items-center justify-center text-center cursor-pointer transition select-none group">
                  <input 
                    type="file" 
                    accept="image/*,video/*"
                    onChange={(e: ChangeEvent<HTMLInputElement>) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setMediaUrl(reader.result as string);
                          setMediaType(file.type.startsWith('video/') ? 'video' : 'image');
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                  />
                  <div className="p-3 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400 group-hover:text-indigo-455 group-hover:bg-slate-850 transition mb-3">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <span className="block text-xs font-bold text-slate-300">
                    Choose local photos & videos
                  </span>
                  <span className="block text-[10px] text-slate-500 mt-1 max-w-xs leading-normal">
                    Supports PNG, JPG, GIF, or MP4, WebM/OGG layout videos.
                  </span>
                </label>
              )}
            </div>

            {/* Hybrid Fallback paste Option */}
            <div className="pt-2 border-t border-slate-900">
              <span className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-2">
                Or paste internet resource link
              </span>
              <div className="flex gap-2">
                <input 
                  type="url" 
                  value={mediaUrl}
                  onChange={(e) => {
                    const text = e.target.value;
                    setMediaUrl(text);
                    const isVid = /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(text);
                    setMediaType(isVid ? 'video' : 'image');
                  }}
                  placeholder="Paste static image/video url (e.g. https://images.unsplash.com/photo...)"
                  className="bg-slate-950 border border-slate-850 hover:border-slate-800 text-slate-200 rounded-lg p-2 px-3 text-xs w-full focus:outline-none focus:border-indigo-500 transition placeholder:text-slate-605"
                />
                <button
                  type="button"
                  onClick={() => {
                    setMediaType(prev => prev === 'image' ? 'video' : 'image');
                  }}
                  className="px-3 bg-slate-900 hover:bg-slate-850 hover:text-white border border-slate-800 text-slate-405 rounded-lg text-[10px] font-bold uppercase transition"
                >
                  Type: {mediaType}
                </button>
              </div>
            </div>

            {/* Quick Presets Builder (Clean and emoji-free banner) */}
            <div>
              <span className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5">
                Quick Template Media Presets
              </span>
              <div className="flex gap-2 overflow-x-auto pb-1 max-w-full scrollbar-none">
                {MEDIA_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setMediaUrl(p.url);
                      setMediaType('image');
                    }}
                    className="flex-shrink-0 text-[10px] bg-slate-950 hover:bg-slate-850 font-bold text-slate-300 py-1.5 px-3 rounded-lg border border-slate-800 hover:border-indigo-500/40 cursor-pointer transition"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Urgent & Pin Switches (Super Admin/Village Admin choices only) */}
          {!isMember && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2.5 border-t border-slate-800/40">
              <label className="flex items-center gap-2.5 bg-slate-955 p-3 rounded-xl border border-slate-850 select-none cursor-pointer hover:bg-slate-955 transition">
                <input 
                  type="checkbox" 
                  checked={isUrgent}
                  onChange={(e) => setIsUrgent(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500/50 bg-slate-900 border-slate-800 h-4 w-4"
                />
                <div className="text-left">
                  <span className="text-xs font-bold text-red-400 flex items-center gap-1.5 uppercase tracking-wide">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {t.isUrgent}
                  </span>
                  <p className="text-[10px] text-slate-500">Highlight this post immediately across the feed.</p>
                </div>
              </label>

              <label className="flex items-center gap-2.5 bg-slate-955 p-3 rounded-xl border border-slate-850 select-none cursor-pointer hover:bg-slate-955 transition">
                <input 
                  type="checkbox" 
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500/50 bg-slate-900 border-slate-800 h-4 w-4"
                />
                <div className="text-left">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wide">
                    <Pin className="w-3.5 h-3.5" />
                    {t.isPinned}
                  </span>
                  <p className="text-[10px] text-slate-500">Pin to the top of the community feeds list.</p>
                </div>
              </label>
            </div>
          )}

          {/* Form Actions Buttons */}
          <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
            <button 
              type="button"
              onClick={onClose}
              className="bg-slate-800 hover:bg-slate-700 transition text-slate-300 font-bold text-xs py-3 px-6 rounded-xl flex-1 cursor-pointer"
            >
              {t.cancel}
            </button>
            <button 
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-500 transition text-white font-bold text-xs py-3 px-6 rounded-xl flex-1 cursor-pointer shadow-lg shadow-indigo-950/50"
            >
              {t.publish}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
