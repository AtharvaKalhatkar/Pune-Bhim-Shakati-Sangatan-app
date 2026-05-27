import React, { useState, useEffect, useRef } from 'react';
import { useAppState } from '../store';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  MessageSquare, 
  AlertCircle, 
  Search, 
  ChevronLeft, 
  Phone, 
  Users, 
  Clock, 
  Check, 
  Paperclip, 
  FileText, 
  Image, 
  Video, 
  Download, 
  X, 
  Info,
  Plus,
  Compass,
  User,
  Copy,
  Database,
  Sparkles,
  Award
} from 'lucide-react';
import { ChatRoom, ChatMessage, UserRole } from '../types';
import { isSupabaseConfigured } from '../lib/supabase';

export default function ChatSection() {
  const { 
    language, 
    chatRooms,
    addChatRoom,
    chatMessages, 
    addChatMessage,
    currentUser,
    villages 
  } = useAppState();

  const [sidebarTab, setSidebarTab] = useState<'rooms' | 'dms'>('rooms');
  const [selectedChannelId, setSelectedChannelId] = useState<string>('global-room-1');
  const [selectedDmUserId, setSelectedDmUserId] = useState<string>('');
  
  const [chatInput, setChatInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Create Room modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoomNameEn, setNewRoomNameEn] = useState('');
  const [newRoomNameMr, setNewRoomNameMr] = useState('');
  const [newRoomDescEn, setNewRoomDescEn] = useState('');
  const [newRoomDescMr, setNewRoomDescMr] = useState('');
  const [newRoomVillageId, setNewRoomVillageId] = useState('all');
  const [createSuccess, setCreateSuccess] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // SQL Schema Drawer state
  const [showSqlSetup, setShowSqlSetup] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  // Group / Member Roster Drawer
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const [memberSearchQuery, setMemberSearchQuery] = useState('');

  // Loaded profiles from central register to support direct messaging lists
  const [localProfiles] = useState(() => {
    try {
      const stored = localStorage.getItem('bps_persistent_profiles');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    // Fallback default set
    return [
      {
        id: 'p1',
        full_name: 'Adv. Chandrasekhar Jadhav',
        role: 'SUPER_ADMIN',
        avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
        phone: '+91 99999 11111',
        village_id: 'all',
        bio: 'Founder and Chief Mentor of Pune Bhim Shakti Sanghatan central committee.'
      },
      {
        id: 'p2',
        full_name: 'Rahul Kamble',
        role: 'VILLAGE_ADMIN',
        avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
        phone: '+91 98888 22222',
        village_id: 'v1',
        bio: 'Wagholi Village unit executive head, organizing water and youth cells.'
      },
      {
        id: 'p3',
        full_name: 'Sunita Thorat',
        role: 'VILLAGE_ADMIN',
        avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
        phone: '+91 97777 33333',
        village_id: 'v2',
        bio: 'Kharadi Village unit lead. Active social welfare researcher and volunteer.'
      },
      {
        id: 'p4',
        full_name: 'Prof. Dilip Salve',
        role: 'SUPER_ADMIN',
        avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200',
        phone: '+91 96666 44444',
        village_id: 'v4',
        bio: 'Academic and Chief Career Mentor for the Sanghatan Civil Service cells.'
      },
      {
        id: 'p5',
        full_name: 'Sachin Gaikwad',
        role: 'MEMBER',
        avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
        phone: '+91 95555 55555',
        village_id: 'v1',
        bio: 'Active member and grassroot coordinator from Wagholi.'
      },
      {
        id: 'p6',
        full_name: 'Vidya Kamble',
        role: 'MEMBER',
        avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200',
        phone: '+91 94444 66666',
        village_id: 'v4',
        bio: 'Lead member of the Womens Cell, supporting legal resources.'
      },
      {
        id: 'p7',
        full_name: 'Atul Gaikwad',
        role: 'SUPER_ADMIN',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
        phone: '+91 98342 12345',
        village_id: 'v1',
        bio: 'Dedicated coordinator representing the Pune Bhim Shakti Sanghatan youth development cell.'
      }
    ];
  });
  
  // Responsive mobile active screen toggle
  const [mobileShowChat, setMobileShowChat] = useState(false);
  
  // Unread indicators per channel or user ID
  const [unreads, setUnreads] = useState<Record<string, number>>({
    'water-issues-v1': 1,
    'youth-cell-v2': 0
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto Scroll Chat list
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, selectedChannelId, selectedDmUserId, sidebarTab, mobileShowChat]);

  // Reactive unread counter for incoming simulated replies
  useEffect(() => {
    if (chatMessages.length === 0) return;
    const lastMsg = chatMessages[chatMessages.length - 1];
    
    // Check if the sender is not current user
    if (lastMsg.sender_name !== currentUser.full_name) {
      if (lastMsg.recipient_id) {
        // Direct Message unread increment
        if (sidebarTab !== 'dms' || selectedDmUserId !== lastMsg.sender_id) {
          setUnreads(prev => ({
            ...prev,
            [lastMsg.sender_id || '']: (prev[lastMsg.sender_id || ''] || 0) + 1
          }));
        }
      } else {
        // Group channel unread increment
        const msgChannel = lastMsg.village_id || 'all';
        if (sidebarTab !== 'rooms' || msgChannel !== selectedChannelId) {
          setUnreads(prev => ({
            ...prev,
            [msgChannel]: (prev[msgChannel] || 0) + 1
          }));
        }
      }
    }
  }, [chatMessages]);

  const selectChannel = (channelId: string) => {
    setSelectedChannelId(channelId);
    setUnreads(prev => ({
      ...prev,
      [channelId]: 0
    }));
    setMobileShowChat(true);
  };

  const selectDmUser = (userId: string) => {
    setSelectedDmUserId(userId);
    setUnreads(prev => ({
      ...prev,
      [userId]: 0
    }));
    setMobileShowChat(true);
  };

  const [attachedMediaUrl, setAttachedMediaUrl] = useState<string>('');
  const [attachedMediaType, setAttachedMediaType] = useState<'image' | 'video' | 'file' | null>(null);
  const [attachedFileName, setAttachedFileName] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() && !attachedMediaUrl) return;

    if (sidebarTab === 'rooms') {
      addChatMessage(
        chatInput.trim(), 
        selectedChannelId, 
        attachedMediaUrl || undefined, 
        attachedMediaType || undefined, 
        attachedFileName || undefined,
        undefined // recipientId
      );
    } else {
      addChatMessage(
        chatInput.trim(), 
        undefined, // no village ID for direct dm
        attachedMediaUrl || undefined, 
        attachedMediaType || undefined, 
        attachedFileName || undefined,
        selectedDmUserId // recipient ID
      );
    }

    setChatInput('');
    setAttachedMediaUrl('');
    setAttachedMediaType(null);
    setAttachedFileName('');
  };

  // Quick reply messages
  const quickReplies = language === 'en' 
    ? [
        'Jai Bhim! ✊',
        'Strong community work! 🌟',
        'Updates noted, thank you! 👍',
        'Let us arrange a youth meet! 📚',
        'Pune District Sanghatan rocks!'
      ]
    : [
        'जय भीम! ✊',
        'उत्कृष्ट कार्य! 🌟',
        'माहिती मिळाली, धन्यवाद! 👍',
        'लवकरच बैठक आयोजित करूया! 📚',
        'जिल्ха समितीचा विजय असो!'
      ];

  // Rights gate parameters
  const isSuperAdmin = currentUser.role === 'SUPER_ADMIN';
  const myVillageId = currentUser.village_id || 'v1';

  // Build the channels list joining mock/static village blocks + newly registered dynamic ChatRooms
  const channels: any[] = [];
  
  // Load dynamic chat rooms that are registered under the central state
  chatRooms.forEach(room => {
    // Accessibility: Super Admins view all rooms. Village Admins/Members view public "all" rooms or matching village block rooms
    const isAccessible = isSuperAdmin || room.village_id === 'all' || room.village_id === myVillageId;
    if (isAccessible) {
      const associatedVillageObj = villages.find(v => v.id === room.village_id);
      const suffix = associatedVillageObj && room.village_id !== 'all'
        ? ` [${language === 'en' ? associatedVillageObj.name_en : associatedVillageObj.name_mr}]`
        : '';

      channels.push({
        id: room.id,
        name_en: room.name_en + suffix,
        name_mr: room.name_mr + suffix,
        desc_en: room.desc_en,
        desc_mr: room.desc_mr,
        village_id: room.village_id,
        avatar: room.village_id === 'all'
          ? 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&q=80&w=200'
          : 'https://images.unsplash.com/photo-1544535830-9d5a41a49704?auto=format&fit=crop&q=80&w=200'
      });
    }
  });

  // Safeguard: make sure we always have a default room
  if (channels.length === 0) {
    channels.push({
      id: 'global-room-1',
      name_en: 'General Town Hall',
      name_mr: 'पुणे टाऊन हॉल संवाद मंच',
      desc_en: 'Live discussion for entire Pune District coordination',
      desc_mr: 'संपूर्ण पुणे जिल्हा समन्वयाची अधिकृत संवाद रूम',
      avatar: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&q=80&w=200'
    });
  }

  // Active channel context
  const activeChannel = channels.find(c => c.id === selectedChannelId) || channels[0];

  // Active DM Target user context
  const targetDmProfile = localProfiles.find(u => u.id === selectedDmUserId) || localProfiles[0];

  // Search filters
  const filteredChannels = channels.filter(ch => {
    const term = searchQuery.toLowerCase().trim();
    if (!term) return true;
    return ch.name_en.toLowerCase().includes(term) || ch.name_mr.toLowerCase().includes(term);
  });

  const filteredDmUsers = localProfiles.filter(u => {
    // Exclude myself from the direct messaging roster
    if (u.full_name === currentUser.full_name) return false;
    
    // Gating check: standard members can only coordinate DM with members of their same village, Admins can coordinate with anyone
    if (currentUser.role !== 'SUPER_ADMIN') {
      if (u.village_id !== 'all' && u.village_id !== myVillageId) return false;
    }

    const term = searchQuery.toLowerCase().trim();
    if (!term) return true;
    return u.full_name.toLowerCase().includes(term);
  });

  // Automatically initialize first items on tab alterations
  useEffect(() => {
    if (sidebarTab === 'rooms') {
      if (filteredChannels.length > 0 && !selectedChannelId) {
        setSelectedChannelId(filteredChannels[0].id);
      }
    } else {
      if (filteredDmUsers.length > 0 && !selectedDmUserId) {
        setSelectedDmUserId(filteredDmUsers[0].id);
      }
    }
  }, [sidebarTab]);

  // Load correct active messages stream based on Rooms vs. DMs tabs
  const activeMessages = chatMessages.filter(msg => {
    if (sidebarTab === 'rooms') {
      // In room mode: message village_id must match our selectedRoomId
      return msg.village_id === selectedChannelId && !msg.recipient_id;
    } else {
      // In DM mode: message must be specific to sender and recipient coordinates
      const hasMeAndRecipient = 
        (msg.sender_id === (currentUser.id || 'current-user-id') && msg.recipient_id === selectedDmUserId) ||
        (msg.sender_id === selectedDmUserId && msg.recipient_id === (currentUser.id || 'current-user-id'));
      return hasMeAndRecipient && !msg.village_id;
    }
  });

  // Calculate previews in sidebar
  const getChannelPreviewText = (id: string, isDm: boolean) => {
    const stream = chatMessages.filter(m => {
      if (isDm) {
        return (
          (m.sender_id === (currentUser.id || 'current-user-id') && m.recipient_id === id) ||
          (m.sender_id === id && m.recipient_id === (currentUser.id || 'current-user-id'))
        );
      } else {
        return m.village_id === id && !m.recipient_id;
      }
    });

    if (stream.length === 0) {
      return {
        text: language === 'en' ? 'No messages here yet' : 'अद्याप संवाद नाही',
        time: ''
      };
    }
    const last = stream[stream.length - 1];
    return {
      text: `${last.sender_name.split(' ')[0]}: ${last.text}`,
      time: new Date(last.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  };

  // Chat Room registration orchestrator
  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    setCreateSuccess(false);

    if (!newRoomNameEn.trim() || !newRoomNameMr.trim()) {
      setCreateError(language === 'en' ? 'Both English and Marathi Room titles are required' : 'इंग्रजी आणि मराठी दोन्ही नावे आवश्यक आहेत');
      return;
    }

    try {
      // village assignment: if not super admin, assign standard village ID strictly
      const roomVilId = isSuperAdmin ? newRoomVillageId : myVillageId;

      const success = await addChatRoom(
        newRoomNameEn.trim(),
        newRoomNameMr.trim(),
        newRoomDescEn.trim() || 'Cooperative community room',
        newRoomDescMr.trim() || 'सहयोगी स्थानिक संवाद रूम',
        roomVilId
      );

      if (success) {
        setCreateSuccess(true);
        setNewRoomNameEn('');
        setNewRoomNameMr('');
        setNewRoomDescEn('');
        setNewRoomDescMr('');
        setTimeout(() => {
          setCreateSuccess(false);
          setShowCreateModal(false);
        }, 1500);
      } else {
        setCreateError(language === 'en' ? 'A room with this name already exists in this unit.' : 'या नावाची खोली या गावात आधीपासूनच अस्तित्वात आहे.');
      }
    } catch (e: any) {
      setCreateError(e?.message || 'Error executing room creation');
    }
  };

  // Automated live chat simulation responders
  useEffect(() => {
    if (chatMessages.length === 0) return;
    const lastMsg = chatMessages[chatMessages.length - 1];
    
    // Respond only if the last message came from the user
    if (lastMsg.sender_name !== currentUser.full_name) return;
    
    const text = lastMsg.text?.toLowerCase() || '';
    
    // Group channel dynamic answering engine
    if (lastMsg.village_id && !lastMsg.recipient_id) {
      const activeRoom = chatRooms.find(r => r.id === lastMsg.village_id);
      if (!activeRoom) return;

      const timer = setTimeout(() => {
        let replier = {
          id: 'p2',
          name: 'Rahul Kamble',
          avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
          role: 'VILLAGE_ADMIN' as UserRole
        };

        if (activeRoom.village_id === 'v2') {
          replier = {
            id: 'p3',
            name: 'Sunita Thorat',
            avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
            role: 'VILLAGE_ADMIN' as UserRole
          };
        } else if (activeRoom.village_id === 'all') {
          replier = {
            id: 'p1',
            name: 'Adv. Chandrasekhar Jadhav',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
            role: 'SUPER_ADMIN' as UserRole
          };
        }

        let responseText = language === 'en'
          ? `Jai Bhim, ${currentUser.full_name}! Thanks for bringing this post here. We are coordinating the details with the local committee soon!`
          : `जय भीम, ${currentUser.full_name}! हा संवाद गट अत्यंत सक्रिय असून आपण लवकरच यासंबंधी सविस्तर बैठक आयोजित करणार आहोत.`;

        if (text.includes('urgent') || text.includes('तात्काळ')) {
          responseText = language === 'en'
            ? `Noted, let me connect our village leads and volunteers to address this query immediately.`
            : `लक्षात आले, मी तातडीने गाव समितीच्या कार्यकर्त्यांना कार्यरत राहून यावर लक्ष देण्यास सांगत आहे.`;
        } else if (text.includes('water') || text.includes('पाणी')) {
          responseText = language === 'en'
            ? `Wagholi water tanker scheduling is on track. PMRDA water connections are being discussed.`
            : `पिण्याच्या पाण्याच्या टँकर नियोजनासाठी आपण ग्रामपंचायतेवर निवेदन दिले आहे. लवकरच पाणी प्रश्न सुटेल.`;
        }

        addChatMessage(
          responseText,
          activeRoom.id,
          undefined,
          undefined,
          undefined,
          undefined,
          replier
        );
      }, 1800);

      return () => clearTimeout(timer);
    }

    // Direct message private reply simulator
    if (lastMsg.recipient_id && !lastMsg.village_id) {
      const targetUserObj = localProfiles.find(u => u.id === lastMsg.recipient_id);
      if (!targetUserObj) return;

      const timer = setTimeout(() => {
        let responseText = language === 'en'
          ? `Jai Bhim! Appreciate your direct coordinates. I am on field duty right now but let's sync up on call if urgent.`
          : `जय भीम! आपण पाठवलेला थेट संदेश मिळाला आहे. मी सध्या समाजकार्यात व्यस्त आहे. अत्यंत महत्वाचे असल्यास कॉल करा किंवा इथेच तपशील शेअर करा.`;

        if (text.includes('meeting') || text.includes('बैठक')) {
          responseText = language === 'en'
            ? `Understood. Let us coordinate an executive session at Yerawada head office on Saturday at 5 PM.`
            : `समजले. आपण येत्या शनिवारी संध्याकाळी ५ वाजता येरवडा मध्यवर्ती कार्यालयात बसून यावर चर्चा करूया.`;
        }

        addChatMessage(
          responseText,
          undefined, // no village block ID for DMs
          undefined,
          undefined,
          undefined,
          currentUser.id || 'current-user-id', // recipient is the user
          {
            id: targetUserObj.id,
            name: targetUserObj.full_name,
            avatar: targetUserObj.avatar_url,
            role: targetUserObj.role as UserRole
          }
        );
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [chatMessages]);

  const sqlSetupCode = `-- Run this in your Supabase SQL Editor to support persistent database chatting
CREATE TABLE IF NOT EXISTS public.chat_rooms (
  id text PRIMARY KEY,
  name_en text NOT NULL,
  name_mr text NOT NULL,
  desc_en text,
  desc_mr text,
  village_id text DEFAULT 'all',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  created_by text
);

CREATE TABLE IF NOT EXISTS public.chat_messages (
  id text PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name text NOT NULL,
  sender_avatar text,
  sender_role text NOT NULL,
  sender_id text,
  text text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  village_id text DEFAULT 'all',
  recipient_id text,
  media_url text,
  media_type text,
  file_name text
);

-- Enable Realtime publications for instant chat updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_rooms;
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;

-- Enable Row Level Security (RLS)
ALTER TABLE public.chat_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- Set up policies
CREATE POLICY "Allow public select rooms" ON public.chat_rooms FOR SELECT USING (true);
CREATE POLICY "Allow public insert rooms" ON public.chat_rooms FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public select messages" ON public.chat_messages FOR SELECT USING (true);
CREATE POLICY "Allow public insert messages" ON public.chat_messages FOR INSERT WITH CHECK (true);
`;

  return (
    <div className="space-y-6">
      
      {/* REALTIME SYSTEM CONTROL PANEL BANNER */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-4 text-left">
        <div className="space-y-1">
          <h2 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
            <span>{language === 'en' ? 'Live Real-time Communication Center' : 'थेट आणि रिअल-टाइम भीम संवाद केंद्र'}</span>
          </h2>
          <p className="text-xs text-slate-400 leading-normal">
            {language === 'en' 
              ? 'Multi-User active synchronization enabled via secure Web Standatd BroadcastChannels and remote Supabase server bindings.' 
              : 'वेब-स्टँडर्ड ब्रॉडकास्ट चॅनेल आणि सुपाबेस डेटाबेसद्वारे सक्षम करण्यात आलेली वेगवान संवाद प्रणाली.'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {isSupabaseConfigured ? (
            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1.5 rounded-xl text-[11px] text-emerald-400 font-bold font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Supabase Live</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/25 px-3 py-1.5 rounded-xl text-[11px] text-amber-400 font-bold font-mono">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
              <span>Local Multi-Tab Live Sync</span>
            </div>
          )}

          <button
            onClick={() => setShowSqlSetup(!showSqlSetup)}
            className="text-[10px] font-black uppercase tracking-wide bg-slate-800 hover:bg-slate-705 border border-slate-700 text-slate-300 px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer transition"
          >
            <Database className="w-3.5 h-3.5 text-indigo-400" />
            <span>SQL Schema Setup</span>
          </button>
        </div>
      </div>

      {/* SQL SHEETS SETUP WRAPPER */}
      <AnimatePresence>
        {showSqlSetup && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-left overflow-hidden space-y-4"
          >
            <div className="flex items-start justify-between border-b border-slate-850 pb-3">
              <div>
                <h4 className="text-xs font-black uppercase text-indigo-400 tracking-wider flex items-center gap-1.5">
                  <Database className="w-4 h-4 text-indigo-400" />
                  <span>Configure database keys for Supabase Realtime Deployments</span>
                </h4>
                <p className="text-[11px] text-slate-450 mt-1">
                  Run this SQL in your Supabase dashboard editor to initialize the necessary table relations and pub/sub parameters.
                </p>
              </div>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(sqlSetupCode);
                  setCopiedSql(true);
                  setTimeout(() => setCopiedSql(false), 2000);
                }}
                className="px-3 py-1.5 h-8 bg-slate-800 hover:bg-slate-750 text-indigo-400 border border-slate-700 hover:text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedSql ? 'Copied ✓' : 'Copy SQL Script'}</span>
              </button>
            </div>

            <pre className="p-3 bg-slate-950 border border-slate-850 font-mono text-[11px] text-indigo-400 rounded-xl max-h-[160px] overflow-y-auto select-all leading-relaxed">
              {sqlSetupCode}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CHAT APPLICATION CORE */}
      <div className="max-w-6xl mx-auto bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl font-sans flex h-[620px]">
        
        {/* LEFT DIRECTORY / CONVERSATIONS PANEL (350px width) */}
        <div className={`w-full md:w-[350px] border-r border-slate-800 flex flex-col bg-slate-950/90 h-full ${
          mobileShowChat ? 'hidden md:flex' : 'flex'
        }`}>
          
          {/* Header Controls */}
          <div className="p-4 border-b border-slate-850 bg-slate-950 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black uppercase text-slate-100 tracking-wider">
                {language === 'en' ? 'Bhim Communication Center' : 'भीम संवाद संकुल'}
              </h2>
              
              {/* Trigger create Room tool */}
              <button
                onClick={() => setShowCreateModal(true)}
                className="p-1.5 bg-indigo-600/10 hover:bg-indigo-600/25 text-indigo-400 hover:text-white rounded-xl border border-indigo-500/20 cursor-pointer transition"
                title={language === 'en' ? 'Create Dynamic Chat Room' : 'नवीन संवाद गट तयार करा'}
              >
                <Plus className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* SEGMENT TAB CONTROLS (Group Rooms vs. Private Direct Messaging) */}
            <div className="grid grid-cols-2 bg-slate-900 p-1 rounded-xl border border-slate-800/80">
              <button
                onClick={() => setSidebarTab('rooms')}
                className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  sidebarTab === 'rooms' 
                    ? 'bg-indigo-600 text-white shadow shadow-indigo-950/60' 
                    : 'text-slate-400 hover:text-slate-205'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>{language === 'en' ? 'Group Chats' : 'संवाद गट'}</span>
              </button>
              
              <button
                onClick={() => setSidebarTab('dms')}
                className={`py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                  sidebarTab === 'dms' 
                    ? 'bg-indigo-600 text-white shadow shadow-indigo-950/60' 
                    : 'text-slate-400 hover:text-slate-205'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>{language === 'en' ? 'Private DMs' : 'थेट संवाद'}</span>
              </button>
            </div>

            {/* Dynamic Search Box */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-505" />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  sidebarTab === 'rooms' 
                    ? (language === 'en' ? 'Search group topics...' : 'संवाद गट शोधा...')
                    : (language === 'en' ? 'Search registered members...' : 'सभासद शोधा...')
                }
                className="w-full bg-slate-900 border border-slate-850 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
          </div>

          {/* STREAM STREAM LIST CONTAINER */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-900/60 scrollbar-none">
            
            {/* GROUP CHAT RENDER (ROOMS TAB) */}
            {sidebarTab === 'rooms' && (
              filteredChannels.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  {language === 'en' ? 'No discussion channels matched.' : 'कोणताही संवाद गट सापडला नाही.'}
                </div>
              ) : (
                filteredChannels.map(ch => {
                  const isActive = selectedChannelId === ch.id;
                  const preview = getChannelPreviewText(ch.id, false);
                  const unreadCount = unreads[ch.id] || 0;

                  return (
                    <button
                      key={ch.id}
                      onClick={() => selectChannel(ch.id)}
                      className={`w-full p-4 flex items-start gap-3 text-left transition relative border-l-4 cursor-pointer ${
                        isActive 
                          ? 'bg-slate-900/90 border-indigo-500 text-slate-100' 
                          : 'hover:bg-slate-900/30 border-transparent text-slate-300'
                      }`}
                    >
                      <img 
                        src={ch.avatar} 
                        alt={ch.name_en} 
                        className="w-11 h-11 rounded-full object-cover border border-slate-800 flex-shrink-0"
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-xs font-extrabold text-slate-200 truncate">
                            {language === 'en' ? ch.name_en : ch.name_mr}
                          </span>
                          {preview.time && (
                            <span className="text-[9.5px] text-slate-505 font-mono font-bold">
                              {preview.time}
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-slate-400 truncate leading-snug">
                          {preview.text}
                        </p>

                        {unreadCount > 0 && (
                          <span className="absolute top-4 right-4 bg-emerald-500 text-slate-950 font-black text-[9px] h-4.5 w-4.5 rounded-full flex items-center justify-center border border-slate-950">
                            {unreadCount}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )
            )}

            {/* DIRECT MESSAGE RENDERING (DMS TAB) */}
            {sidebarTab === 'dms' && (
              filteredDmUsers.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 select-none">
                  {language === 'en' ? 'No cooperative members matched.' : 'सभासद सापडला नाही.'}
                </div>
              ) : (
                filteredDmUsers.map(member => {
                  const isActive = selectedDmUserId === member.id;
                  const preview = getChannelPreviewText(member.id, true);
                  const unreadCount = unreads[member.id] || 0;

                  return (
                    <button
                      key={member.id}
                      onClick={() => selectDmUser(member.id)}
                      className={`w-full p-4 flex items-start gap-3 text-left transition relative border-l-4 cursor-pointer ${
                        isActive 
                          ? 'bg-slate-900/90 border-indigo-500 text-slate-100' 
                          : 'hover:bg-slate-900/30 border-transparent text-slate-300'
                      }`}
                    >
                      <div className="relative flex-shrink-0">
                        <img 
                          src={member.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'} 
                          alt={member.full_name} 
                          className="w-11 h-11 rounded-full object-cover border border-slate-800"
                        />
                        {/* Live active indicator badge node */}
                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-slate-950 rounded-full"></span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <span className="text-xs font-extrabold text-slate-100 truncate">
                            {member.full_name}
                          </span>
                          {preview.time && (
                            <span className="text-[9.5px] text-slate-505 font-mono font-bold">
                              {preview.time}
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-slate-400 truncate leading-snug">
                          {preview.text}
                        </p>

                        <div className="flex items-center gap-1 mt-1 font-bold">
                          <span className="text-[8px] uppercase font-mono tracking-wide bg-slate-800 text-indigo-300 px-1.5 rounded">
                            {member.role === 'SUPER_ADMIN' ? 'Admin' : member.role === 'VILLAGE_ADMIN' ? 'Lead' : 'Member'}
                          </span>
                        </div>

                        {unreadCount > 0 && (
                          <span className="absolute top-4 right-4 bg-emerald-500 text-slate-950 font-black text-[9px] h-4.5 w-4.5 rounded-full flex items-center justify-center border border-slate-950">
                            {unreadCount}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )
            )}

          </div>
        </div>

        {/* RIGHT ACTIVE CONVERSATION PANE */}
        <div className={`flex-1 flex flex-col h-full bg-slate-950/20 ${
          mobileShowChat ? 'flex' : 'hidden md:flex'
        }`}>
          
          {/* Header */}
          <div 
            onClick={() => {
              if (sidebarTab === 'rooms') {
                setShowGroupInfo(prev => !prev);
              }
            }}
            className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-900/40 transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              
              {/* Responsive mobile back */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setMobileShowChat(false);
                }}
                className="md:hidden p-1.5 -ml-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition flex-shrink-0 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <img 
                src={sidebarTab === 'rooms' ? activeChannel.avatar : targetDmProfile.avatar_url} 
                alt={sidebarTab === 'rooms' ? activeChannel.name_en : targetDmProfile.full_name} 
                className="w-10 h-10 rounded-full object-cover border border-slate-800 flex-shrink-0"
              />

              <div className="min-w-0 text-left">
                <h3 className="text-xs sm:text-sm font-extrabold text-slate-100 truncate flex items-center gap-1.5 hover:text-indigo-400 transition">
                  <span>{sidebarTab === 'rooms' ? (language === 'en' ? activeChannel.name_en : activeChannel.name_mr) : targetDmProfile.full_name}</span>
                  {sidebarTab === 'rooms' && <Info className="w-3.5 h-3.5 text-indigo-400 opacity-70 animate-pulse" />}
                </h3>

                <p className="text-[10px] sm:text-[10.5px] text-slate-400 truncate mt-0.5">
                  {sidebarTab === 'rooms' 
                    ? (language === 'en' ? 'Click to view members • ' + activeChannel.desc_en : 'सभासद पाहण्यासाठी क्लिक करा • ' + activeChannel.desc_mr)
                    : (language === 'en' ? 'Direct Message (वैयक्तिक चॅट) • ' + targetDmProfile.phone : 'थेट संवाद मार्ग • ' + targetDmProfile.phone)
                  }
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 flex-shrink-0">
              {sidebarTab === 'rooms' ? (
                <span className="hidden sm:inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-405 border border-emerald-500/15 px-2.5 py-1 rounded-full text-[9px] uppercase font-black tracking-wider">
                  <Users className="w-3 h-3 text-emerald-400" />
                  <span>{language === 'en' ? 'Group Circle' : 'गट संवाद'}</span>
                </span>
              ) : (
                <span className="hidden sm:inline-flex items-center gap-1 bg-sky-500/10 text-sky-400 border border-sky-500/15 px-2.5 py-1 rounded-full text-[9px] uppercase font-black tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse mr-1"></span>
                  <span>{language === 'en' ? 'Online' : 'सक्रिय'}</span>
                </span>
              )}
            </div>
          </div>

          {/* MESSAGES CORE VIEW BOX */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-950/30 scrollbar-none">
            
            {/* Rules guidelines */}
            <div className="p-3 bg-slate-950/80 border border-slate-850 rounded-xl flex items-start gap-2.5 max-w-2xl mx-auto text-left">
              <AlertCircle className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
              <p className="text-[10px] sm:text-[11.5px] text-slate-400 leading-normal">
                {language === 'en' 
                  ? 'Official Pune Bhim Shakti discussion cell. Please maintain respectful speech, focused strictly on social welfare schemes and administrative coordination.' 
                  : 'अधिकृत पुणे जिल्हा भीम शक्ती सांगठन चर्चा कक्ष. संवाद साधताना समाजकार्य, शिक्षण, भरती व जनकल्याणकारी योजनांविषयी चर्चा करावी.'}
              </p>
            </div>

            {activeMessages.length === 0 ? (
              <div className="py-20 text-center space-y-2">
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-full w-14 h-14 flex items-center justify-center mx-auto text-slate-400">
                  <MessageSquare className="w-6 h-6 text-indigo-400" />
                </div>
                <p className="text-xs text-slate-500">
                  {language === 'en' 
                    ? 'No conversation history yet. Send a polite initial greeting to start cooperating!' 
                    : 'या मंचावर अद्याप संवाद नाही. संवाद साधण्यासाठी पहिला संदेश पाठावा!'}
                </p>
              </div>
            ) : (
              activeMessages.map(msg => {
                const isMe = msg.sender_name === currentUser.full_name;
                const isAdmin = msg.sender_role === 'SUPER_ADMIN' || msg.sender_role === 'VILLAGE_ADMIN';

                return (
                  <div 
                    key={msg.id}
                    className={`flex items-start gap-2.5 max-w-[85%] ${isMe ? 'ml-auto flex-row-reverse' : ''}`}
                  >
                    <img 
                      src={msg.sender_avatar} 
                      alt={msg.sender_name} 
                      className="w-8.5 h-8.5 rounded-full object-cover border border-slate-850 flex-shrink-0"
                    />

                    <div className="space-y-1 text-left">
                      <div className={`flex items-center gap-2 flex-wrap ${isMe ? 'justify-end' : ''}`}>
                        <span className="text-[11px] font-black text-slate-200">{msg.sender_name}</span>
                        {isAdmin && (
                          <span className="text-[7.5px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-450 border border-amber-500/25 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                            <Award className="w-2.5 h-2.5" />
                            <span>Admin</span>
                          </span>
                        )}
                        <span className="text-[9px] text-slate-500 font-mono">
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* Bubble styling */}
                      <div className={`p-3 rounded-2xl text-xs sm:text-sm border leading-relaxed select-text ${
                        isMe 
                          ? 'bg-indigo-600/15 text-indigo-100 border-indigo-500/30 rounded-tr-none' 
                          : 'bg-slate-900 text-slate-300 border-slate-850 rounded-tl-none'
                      }`}>
                        
                        {/* Media rendering hooks */}
                        {msg.media_url && msg.media_type === 'image' && (
                          <div className="mb-2.5 rounded-xl overflow-hidden border border-slate-850 bg-slate-950 max-w-[280px]">
                            <img 
                              src={msg.media_url} 
                              alt="Attachment" 
                              className="w-full h-auto max-h-48 object-cover cursor-pointer hover:opacity-90 transition"
                              onClick={() => window.open ? window.open(msg.media_url, '_blank') : null}
                            />
                          </div>
                        )}

                        {msg.media_url && msg.media_type === 'video' && (
                          <div className="mb-2.5 rounded-xl overflow-hidden border border-slate-850 bg-slate-950 max-w-[280px]">
                            <video src={msg.media_url} controls className="w-full h-auto max-h-48 rounded" />
                          </div>
                        )}

                        {msg.media_url && msg.media_type === 'file' && (
                          <div className="mb-2.5 p-2 rounded-xl border border-slate-800 bg-slate-950/80 flex items-center gap-2 max-w-[280px]">
                            <div className="p-1.5 bg-slate-900 border border-slate-800 text-amber-500 rounded-lg">
                              <FileText className="w-5 h-5 flex-shrink-0" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[10px] font-bold text-slate-300 truncate">{msg.file_name || 'Document File'}</p>
                              <p className="text-[8.5px] text-slate-500 font-mono">PDF/DOC File</p>
                            </div>
                            <a 
                              href={msg.media_url}
                              download={msg.file_name || 'attached_doc'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1 px-2.5 bg-slate-805 hover:bg-slate-750 text-indigo-400 hover:text-white rounded text-[10px] font-bold transition flex items-center gap-0.5 cursor-pointer"
                            >
                              <Download className="w-3 h-3" />
                              <span>Get</span>
                            </a>
                          </div>
                        )}

                        {msg.text && <p className="break-words">{msg.text}</p>}
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Quick Replies Tag Bar */}
          <div className="bg-slate-900/60 border-t border-slate-850 p-2.5 flex items-center gap-2 overflow-x-auto scrollbar-none">
            <span className="text-[9px] uppercase font-black text-slate-500 tracking-wider">
              {language === 'en' ? 'Quick reply:' : 'झटपट संदेश:'}
            </span>
            {quickReplies.map(reply => (
              <button
                key={reply}
                type="button"
                onClick={() => {
                  if (sidebarTab === 'rooms') {
                    addChatMessage(reply, selectedChannelId);
                  } else {
                    addChatMessage(reply, undefined, undefined, undefined, undefined, selectedDmUserId);
                  }
                }}
                className="text-[10px] bg-slate-950 border border-slate-850 hover:border-indigo-500/40 hover:text-white text-indigo-400 px-3 py-1.5 rounded-full cursor-pointer transition whitespace-nowrap"
              >
                {reply}
              </button>
            ))}
          </div>

          {/* Attachment Selected indicators */}
          {attachedMediaUrl && (
            <div className="bg-slate-950 border-t border-slate-850 p-3 px-6 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                {attachedMediaType === 'image' && (
                  <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-800 flex-shrink-0">
                    <img src={attachedMediaUrl} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
                {attachedMediaType === 'video' && (
                  <div className="w-10 h-10 rounded-lg border border-slate-800 bg-slate-900 flex items-center justify-center text-indigo-455 flex-shrink-0">
                    <Video className="w-5 h-5 text-indigo-450" />
                  </div>
                )}
                {attachedMediaType === 'file' && (
                  <div className="w-10 h-10 rounded-lg border border-slate-800 bg-slate-905 flex items-center justify-center text-amber-500 flex-shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                )}

                <div className="min-w-0 text-left">
                  <span className="block text-[9px] font-black uppercase text-slate-500 tracking-wider">Attachment ready to upload</span>
                  <span className="block text-xs text-slate-200 truncate font-mono max-w-sm">{attachedFileName || 'attached_doc'}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setAttachedMediaUrl('');
                  setAttachedMediaType(null);
                  setAttachedFileName('');
                }}
                className="p-1 px-2.5 bg-slate-900 hover:bg-slate-85 transition border border-slate-800 rounded-lg text-[9px] uppercase font-black text-rose-455 cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}

          {/* Message Input Submission Form */}
          <form 
            onSubmit={handleSubmit}
            className="bg-slate-950 px-4 py-3 border-t border-slate-850 flex items-center gap-2"
          >
            {/* Native uploads bindings */}
            <input 
              type="file" 
              id="chat-media-section-attachment"
              accept="image/*,video/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setAttachedMediaUrl(reader.result as string || '');
                    setAttachedMediaType(file.type.startsWith('video/') ? 'video' : 'image');
                    setAttachedFileName(file.name);
                  };
                  reader.readAsDataURL(file);
                }
              }}
            />

            <input 
              type="file" 
              id="chat-doc-section-attachment"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.txt"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setAttachedMediaUrl(reader.result as string || '');
                    setAttachedMediaType('file');
                    setAttachedFileName(file.name);
                  };
                  reader.readAsDataURL(file);
                }
              }}
            />

            <div className="flex items-center gap-1.5 flex-shrink-0">
              <label 
                htmlFor="chat-media-section-attachment"
                title="Photo/Video"
                className="p-2.5 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white border border-slate-800 rounded-xl cursor-pointer transition flex items-center justify-center h-10 w-10"
              >
                <Image className="w-4 h-4 text-emerald-400" />
              </label>

              <label 
                htmlFor="chat-doc-section-attachment"
                title="Attach Document"
                className="p-2.5 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white border border-slate-800 rounded-xl cursor-pointer transition flex items-center justify-center h-10 w-10"
              >
                <Paperclip className="w-4 h-4 text-amber-500" />
              </label>
            </div>

            <input 
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={
                sidebarTab === 'rooms'
                  ? (language === 'en' ? `Type a message in ${activeChannel.name_en}...` : `${activeChannel.name_mr} मध्ये संदेश लिहा...`)
                  : (language === 'en' ? `Direct coordinate message with ${targetDmProfile.full_name}...` : `${targetDmProfile.full_name} यांच्याशी थेट संदेश समन्वय...`)
              }
              className="bg-slate-900 border border-slate-850 hover:border-slate-800 text-xs sm:text-sm rounded-xl px-4 py-2.5 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 flex-1 min-w-0"
            />

            <button
              type="submit"
              disabled={!chatInput.trim() && !attachedMediaUrl}
              className="px-4.5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer shadow-md flex-shrink-0 transition h-10"
            >
              <span>{language === 'en' ? 'Send' : 'पाठवा'}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

        </div>

        {/* ROOM DETAILS DRAWER (WHO'S HERE SCREEN) */}
        <AnimatePresence>
          {showGroupInfo && sidebarTab === 'rooms' && (
            <motion.div
              initial={{ opacity: 0, x: 100, width: 0 }}
              animate={{ opacity: 1, x: 0, width: '310px' }}
              exit={{ opacity: 0, x: 100, width: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="border-l border-slate-800/80 flex flex-col bg-slate-950/95 h-full relative overflow-hidden z-20 flex-shrink-0"
            >
              <div className="p-4 border-b border-slate-800 bg-slate-950 flex items-center justify-between">
                <div className="text-left">
                  <h4 className="text-xs font-black uppercase text-indigo-400 tracking-wider">
                    {language === 'en' ? 'Joined Members' : 'संवाद सभासद यादी'}
                  </h4>
                  <p className="text-[9px] text-slate-500 font-mono uppercase tracking-wide">
                    {language === 'en' ? 'Unit Directory' : 'स्थानिक समिती सदस्य'}
                  </p>
                </div>
                <button 
                  onClick={() => setShowGroupInfo(false)}
                  className="p-1.5 hover:bg-slate-850 rounded-xl text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 text-center border-b border-slate-900 bg-slate-900/5 flex flex-col items-center">
                <img 
                  src={activeChannel.avatar} 
                  alt={activeChannel.name_en} 
                  className="w-14 h-14 rounded-full object-cover border-2 border-indigo-500 shadow mb-2"
                />
                <h3 className="text-xs sm:text-sm font-extrabold text-slate-150">
                  {language === 'en' ? activeChannel.name_en : activeChannel.name_mr}
                </h3>
                <p className="text-[10px] text-slate-450 mt-1 leading-normal max-w-[240px]">
                  {language === 'en' ? activeChannel.desc_en : activeChannel.desc_mr}
                </p>
              </div>

              <div className="p-3 border-b border-slate-900 bg-slate-950/45">
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-slate-500" />
                  <input 
                    type="text"
                    value={memberSearchQuery}
                    onChange={(e) => setMemberSearchQuery(e.target.value)}
                    placeholder={language === 'en' ? 'Search members...' : 'सभासद शोधा...'}
                    className="w-full bg-slate-900 text-[11px] text-slate-100 placeholder:text-slate-500 rounded-lg pl-8 p-1.5 border border-slate-800 focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>
              </div>

              {/* Members of this specific village circle */}
              <div className="flex-1 overflow-y-auto p-2.5 space-y-2 divider-y divide-slate-900">
                {(() => {
                  const s = memberSearchQuery.toLowerCase().trim();
                  const roomMembers = localProfiles.filter(p => {
                    // If room is village selective, only display matching village members or all superadmins
                    if (activeChannel.village_id !== 'all') {
                      if (p.village_id !== 'all' && p.village_id !== activeChannel.village_id) {
                        return false;
                      }
                    }

                    if (s) {
                      return p.full_name.toLowerCase().includes(s) || p.phone.includes(s) || p.role.includes(s);
                    }
                    return true;
                  });

                  if (roomMembers.length === 0) {
                    return (
                      <div className="p-6 text-center text-[10px] text-slate-500 italic">
                        No community members in this block.
                      </div>
                    );
                  }

                  return roomMembers.map(member => {
                    const isCur = member.full_name === currentUser.full_name;
                    const tagStyle = member.role === 'SUPER_ADMIN'
                      ? 'bg-amber-500/10 text-amber-450 border-amber-500/20'
                      : member.role === 'VILLAGE_ADMIN'
                      ? 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                      : 'bg-emerald-500/10 text-emerald-450 border-emerald-500/20';

                    return (
                      <div 
                        key={member.id}
                        className="p-2 rounded-xl bg-slate-900/50 border border-slate-850/60 flex items-start gap-2.5 text-left"
                      >
                        <img 
                          src={member.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150'} 
                          alt={member.full_name} 
                          className="w-7 h-7 rounded-full object-cover border border-slate-800 flex-shrink-0"
                        />
                        <div className="min-w-0 flex-1 font-sans">
                          <p className="text-[11px] font-bold text-slate-200 truncate">
                            {member.full_name} {isCur && `(${language === 'en' ? 'You' : 'आपण'})`}
                          </p>
                          <span className="block text-[8px] font-mono text-slate-500 mt-0.5">{member.phone}</span>
                          <span className={`inline-block text-[7.5px] font-black border tracking-wide p-0.5 px-1.5 rounded-full mt-1 ${tagStyle}`}>
                            {member.role === 'SUPER_ADMIN' ? 'SUPER ADMIN' : member.role === 'VILLAGE_ADMIN' ? 'UNIT LEAD' : 'MEMBER'}
                          </span>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>

            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* CREATE DYNAMIC CHAT ROOM MODAL WRAPPER */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 w-full max-w-md text-left space-y-4 shadow-2xl relative"
            >
              <button
                onClick={() => setShowCreateModal(false)}
                className="absolute top-4 right-4 p-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-405 hover:text-white rounded-full cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-1">
                <h3 className="text-sm font-black uppercase text-indigo-400 tracking-wider flex items-center gap-1.5">
                  <Compass className="w-5 h-5" />
                  <span>{language === 'en' ? 'Create Dynamic Chat Room' : 'नवीन संवाद गट तयार करा'}</span>
                </h3>
                <p className="text-[11px] text-slate-450 leading-relaxed">
                  {language === 'en' 
                    ? 'Register cooperative topics specifically targeted for your village administrative duties or career guidance circles.' 
                    : 'निवडलेल्या गावात प्रशासकीय कामे, जनसंपर्क किंवा समाजकार्यासाठी चर्चा करण्यासाठी नवीन खोली स्थापित करा.'}
                </p>
              </div>

              <form onSubmit={handleCreateRoom} className="space-y-4">
                {createError && (
                  <div className="p-2.5 bg-rose-500/15 border border-rose-500/25 text-rose-400 text-[10.5px] rounded-xl flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    <span>{createError}</span>
                  </div>
                )}

                {createSuccess && (
                  <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10.5px] rounded-xl font-bold">
                    Room successfully configured! Broadcasting across instances... ✓
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wide">English Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Wagholi Drainage Cell"
                      value={newRoomNameEn}
                      onChange={(e) => setNewRoomNameEn(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 w-full"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wide">मराठी नाव</label>
                    <input
                      type="text"
                      required
                      placeholder="उदा. वाघोली स्वच्छता गट"
                      value={newRoomNameMr}
                      onChange={(e) => setNewRoomNameMr(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 w-full"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wide">English Description</label>
                  <input
                    type="text"
                    placeholder="Short summary of this group's goal"
                    value={newRoomDescEn}
                    onChange={(e) => setNewRoomDescEn(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 w-full"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wide">मराठी संक्षिप्त माहिती</label>
                  <input
                    type="text"
                    placeholder="या चर्चा समूहाचा मुख्य उद्देश"
                    value={newRoomDescMr}
                    onChange={(e) => setNewRoomDescMr(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 w-full"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-450 uppercase tracking-wide">Village block alignment</label>
                  {isSuperAdmin ? (
                    <select
                      value={newRoomVillageId}
                      onChange={(e) => setNewRoomVillageId(e.target.value)}
                      className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-amber-450 focus:outline-none focus:border-indigo-500 w-full cursor-pointer"
                    >
                      <option value="all">Central Coordination (All Villages)</option>
                      {villages.filter(v => v.id !== 'all').map(v => (
                        <option key={v.id} value={v.id}>
                          {language === 'en' ? v.name_en : v.name_mr} Unit
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="bg-slate-950 border border-slate-900 rounded-xl p-3 text-xs text-slate-400 font-bold select-none">
                      {(() => {
                        const vObj = villages.find(v => v.id === myVillageId);
                        return vObj ? (language === 'en' ? vObj.name_en : vObj.name_mr) : 'Your District Block';
                      })()}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs sm:text-sm rounded-xl transition shadow shadow-indigo-950 cursor-pointer"
                >
                  Create Chat Room Now
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
