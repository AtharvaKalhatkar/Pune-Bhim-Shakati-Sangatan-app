import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole, Village, Post, Comment, PostType, Poll, ChatMessage, RegisteredUser, ChatRoom } from './types';
import { INITIAL_VILLAGES, INITIAL_POSTS, INITIAL_COMMENTS, INITIAL_POLLS, INITIAL_CHAT_MESSAGES } from './data';
import { supabase, isSupabaseConfigured } from './lib/supabase';

interface JobApplication {
  id: string;
  job_id: string;
  applicant_name: string;
  applicant_phone: string;
  applied_at: string;
}

interface AppStateContextType {
  // Localization & Persona States
  language: 'en' | 'mr';
  setLanguage: (lang: 'en' | 'mr') => void;
  currentUser: UserProfile;
  setCurrentUser: (user: UserProfile) => void;
  simulateRoleChange: (role: UserRole) => void;
  
  // Village lists & actions
  villages: Village[];
  addVillage: (nameEn: string, nameMr: string) => boolean;
  selectedVillageId: string;
  setSelectedVillageId: (id: string) => void;

  // Social feed, likes, filtering
  posts: Post[];
  addPost: (postData: Omit<Post, 'id' | 'author_id' | 'created_at' | 'likes_count' | 'comments_count' | 'author_name' | 'author_avatar' | 'author_role'>) => void;
  deletePost: (id: string) => void;
  toggleLikePost: (postId: string) => void;
  userLikedPosts: Record<string, boolean>; // map of post_id -> liked

  // Comments
  comments: Comment[];
  getCommentsForPost: (postId: string) => Comment[];
  addComment: (postId: string, text: string) => void;

  // Specialized interaction states
  rsvpEvents: Record<string, boolean>; // map of event_id -> rsvpd_status
  toggleEventRSVP: (eventId: string) => void;
  jobApplications: JobApplication[];
  applyForJob: (jobId: string, name: string, phone: string) => void;

  // Filter keys
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activePostType: PostType | 'all';
  setActivePostType: (type: PostType | 'all') => void;

  // Bookmarking posts
  userBookmarkedPosts: Record<string, boolean>;
  toggleBookmarkPost: (postId: string) => void;

  // Interactive Polls
  polls: Poll[];
  userVotedPolls: Record<string, string>;
  voteInPoll: (pollId: string, optionId: string) => void;

  // Live Chat Room
  chatRooms: ChatRoom[];
  addChatRoom: (nameEn: string, nameMr: string, descEn: string, descMr: string, villageId: string) => Promise<boolean>;
  chatMessages: ChatMessage[];
  addChatMessage: (
    text: string, 
    villageId?: string, 
    mediaUrl?: string, 
    mediaType?: 'image' | 'video' | 'file', 
    fileName?: string, 
    recipientId?: string,
    senderOverride?: { id: string; name: string; avatar: string; role: UserRole }
  ) => void;

  // Code security & gatekeeper system
  isLoggedIn: boolean;
  setIsLoggedIn: (status: boolean) => void;
  adminCodes: Record<string, string>;
  memberCodes: Record<string, string>;
  generateAdminCode: (villageId: string) => string;
  generateMemberCode: (villageId: string) => string;
  loginWithCode: (code: string, fullName: string, phone: string) => { success: boolean; errorEn?: string; errorMr?: string };
  logout: () => void;
  registeredUsers: RegisteredUser[];
  registerNewUser: (data: Omit<RegisteredUser, 'id' | 'role'>) => { success: boolean; errorEn?: string; errorMr?: string };
  loginWithCredentials: (usernameOrEmailOrMobile: string, pass: string) => { success: boolean; errorEn?: string; errorMr?: string };
  activateVillageWithCode: (code: string) => { success: boolean; errorEn?: string; errorMr?: string };
  
  // Simulated Date state for user-centric birthdays and active overlays
  simulatedDate: string;
  setSimulatedDate: (date: string) => void;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  // One-time cleanup of legacy demo data so user can start testing fresh
  if (typeof window !== 'undefined' && !localStorage.getItem('bps_demo_data_cleaned_final')) {
    localStorage.removeItem('bps_posts');
    localStorage.removeItem('bps_comments');
    localStorage.removeItem('bps_chat');
    localStorage.removeItem('bps_polls');
    localStorage.removeItem('bps_user_likes');
    localStorage.removeItem('bps_rsvp_events');
    localStorage.removeItem('bps_polls_voted');
    localStorage.removeItem('bps_bookmarks');
    localStorage.removeItem('bps_persistent_profiles');
    localStorage.setItem('bps_demo_data_cleaned_final', 'true');
  }

  // --- LOCAL STORAGE KEY HELPERS ---
  const storageGet = <T,>(key: string, defaultValue: T): T => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  };

  const storageSet = <T,>(key: string, value: T): void => {
    localStorage.setItem(key, JSON.stringify(value));
  };

  // --- PERSISTED STATE INITIALIZATIONS ---
  const [language, setLanguageState] = useState<'en' | 'mr'>(() => storageGet('bps_lang', 'en'));
  
  const [currentUser, setCurrentUserState] = useState<UserProfile>(() => 
    storageGet('bps_user_profile', {
      id: 'current-user-id',
      full_name: 'Atul Gaikwad',
      role: 'SUPER_ADMIN', // Defaults to SUPER_ADMIN to show full powers out of the box
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      phone: '+91 98342 12345',
      dob: '1990-10-21',
      bio: 'Dedicated coordinator representing the Pune Bhim Shakti Sanghatan youth division.',
      village_id: 'v1'
    })
  );

  const [villages, setVillages] = useState<Village[]>(() => 
    storageGet('bps_villages', INITIAL_VILLAGES)
  );

  const [posts, setPosts] = useState<Post[]>(() => 
    storageGet('bps_posts', INITIAL_POSTS)
  );

  const [comments, setComments] = useState<Comment[]>(() => 
    storageGet('bps_comments', INITIAL_COMMENTS)
  );

  const [userLikedPosts, setUserLikedPosts] = useState<Record<string, boolean>>(() => 
    storageGet('bps_user_likes', { 'post-1': true, 'post-5': true })
  );

  const [rsvpEvents, setRsvpEvents] = useState<Record<string, boolean>>(() => 
    storageGet('bps_rsvp_events', { 'post-3': true })
  );

  const [jobApplications, setJobApplications] = useState<JobApplication[]>(() => 
    storageGet('bps_job_applications', [])
  );

  const [userBookmarkedPosts, setUserBookmarkedPosts] = useState<Record<string, boolean>>(() =>
    storageGet('bps_bookmarks', {})
  );

  const [polls, setPolls] = useState<Poll[]>(() =>
    storageGet('bps_polls', INITIAL_POLLS)
  );

  const [userVotedPolls, setUserVotedPolls] = useState<Record<string, string>>(() =>
    storageGet('bps_polls_voted', {})
  );

  const [chatRooms, setChatRooms] = useState<ChatRoom[]>(() =>
    storageGet('bps_chat_rooms', [
      {
        id: 'global-room-1',
        name_en: 'General Town Hall',
        name_mr: 'पुणे टाऊन हॉल संवाद मंच',
        desc_en: 'Live discussion for entire Pune District coordination',
        desc_mr: 'संपूर्ण पुणे जिल्हा समन्वयाची अधिकृत संवाद रूम',
        village_id: 'all',
        created_at: new Date().toISOString()
      },
      {
        id: 'water-issues-v1',
        name_en: 'Wagholi Water Security',
        name_mr: 'वाघोली पाणी प्रश्न मंच',
        desc_en: 'Coordination cell for scheduling private water tankers and local pipeline queries.',
        desc_mr: 'पिण्याच्या पाण्याच्या समस्या निवारण व टँकर नियोजनासाठी तयार केलेली स्थानिक रूम',
        village_id: 'v1',
        created_at: new Date().toISOString()
      },
      {
        id: 'youth-cell-v2',
        name_en: 'Kharadi Careers Cell',
        name_mr: 'खराडी करिअर मार्गदर्शन रूप',
        desc_en: 'Connecting young professionals and mentors in Kharadi village.',
        desc_mr: 'खराडी परिसरातील युवकांना नोकरी व विविध स्पर्धा परीक्षांच्या तयारीसाठी मदत करणारा गट',
        village_id: 'v2',
        created_at: new Date().toISOString()
      }
    ])
  );

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    storageGet('bps_chat', INITIAL_CHAT_MESSAGES)
  );

  const [isLoggedIn, setIsLoggedInState] = useState<boolean>(() =>
    storageGet('bps_is_logged_in', true)
  );

  const [simulatedDate, setSimulatedDate] = useState<string>(() =>
    storageGet('bps_simulated_date', '05-24')
  );

  const [adminCodes, setAdminCodes] = useState<Record<string, string>>(() => 
    storageGet('bps_admin_codes', {
      'v1': 'WAG-99-ADM',
      'v2': 'KHA-88-ADM',
      'v3': 'HAD-77-ADM',
      'v4': 'PAS-66-ADM',
      'v5': 'YER-55-ADM'
    })
  );

  const [memberCodes, setMemberCodes] = useState<Record<string, string>>(() => 
    storageGet('bps_member_codes', {
      'v1': 'WAG-11-MEM',
      'v2': 'KHA-22-MEM',
      'v3': 'HAD-33-MEM',
      'v4': 'PAS-44-MEM',
      'v5': 'YER-55-MEM'
    })
  );

  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>(() => 
    storageGet('bps_registered_users', [
      {
        id: 'current-user-id',
        full_name: 'Atul Gaikwad',
        email: 'atul@bhimshakti.org',
        phone: '9834212345',
        password: 'password',
        role: 'SUPER_ADMIN',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
        village_id: 'all',
        bio: 'Dedicated coordinator representing the Pune Bhim Shakti Sanghatan youth division.'
      },
      {
        id: 'reg-va-1',
        full_name: 'Rahul Kamble',
        email: 'rahul@bhimshakti.org',
        phone: '9800000000',
        password: 'password',
        role: 'VILLAGE_ADMIN',
        avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
        village_id: 'v1',
        bio: 'Active Village Admin for Wagholi Unit'
      }
    ])
  );

  const [selectedVillageId, setSelectedVillageId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activePostType, setActivePostType] = useState<PostType | 'all'>('all');

  // --- WRITE PERSISTENCE EFFECTS ---
  useEffect(() => { storageSet('bps_lang', language); }, [language]);
  useEffect(() => { storageSet('bps_user_profile', currentUser); }, [currentUser]);
  useEffect(() => { storageSet('bps_villages', villages); }, [villages]);
  useEffect(() => { storageSet('bps_posts', posts); }, [posts]);
  useEffect(() => { storageSet('bps_comments', comments); }, [comments]);
  useEffect(() => { storageSet('bps_user_likes', userLikedPosts); }, [userLikedPosts]);
  useEffect(() => { storageSet('bps_rsvp_events', rsvpEvents); }, [rsvpEvents]);
  useEffect(() => { storageSet('bps_job_applications', jobApplications); }, [jobApplications]);
  useEffect(() => { storageSet('bps_bookmarks', userBookmarkedPosts); }, [userBookmarkedPosts]);
  useEffect(() => { storageSet('bps_polls', polls); }, [polls]);
  useEffect(() => { storageSet('bps_polls_voted', userVotedPolls); }, [userVotedPolls]);
  useEffect(() => { storageSet('bps_chat', chatMessages); }, [chatMessages]);
  useEffect(() => { storageSet('bps_chat_rooms', chatRooms); }, [chatRooms]);
  useEffect(() => { storageSet('bps_is_logged_in', isLoggedIn); }, [isLoggedIn]);
  useEffect(() => { storageSet('bps_simulated_date', simulatedDate); }, [simulatedDate]);
  useEffect(() => { storageSet('bps_admin_codes', adminCodes); }, [adminCodes]);
  useEffect(() => { storageSet('bps_member_codes', memberCodes); }, [memberCodes]);
  useEffect(() => { storageSet('bps_registered_users', registeredUsers); }, [registeredUsers]);

  // Local BroadcastChannel helper for multi-tab/iframe real-time sync
  const broadcastLocalUpdate = (type: 'NEW_CHAT_MESSAGE' | 'NEW_CHAT_ROOM', data: any) => {
    if (typeof window !== 'undefined') {
      try {
        const bChannel = new BroadcastChannel('bps_realtime_chat_room_channel');
        bChannel.postMessage({ type, data });
        bChannel.close();
      } catch (e) {
        console.warn('BroadcastChannel not supported or active:', e);
      }
    }
  };

  // 1. Standalone BroadcastChannel listener for instant Tab-to-Tab syncing
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const channel = new BroadcastChannel('bps_realtime_chat_room_channel');
      channel.onmessage = (event) => {
        const { type, data } = event.data;
        if (type === 'NEW_CHAT_MESSAGE') {
          setChatMessages(prev => {
            if (prev.some(m => m.id === data.id)) return prev;
            return [...prev, data];
          });
        } else if (type === 'NEW_CHAT_ROOM') {
          setChatRooms(prev => {
            if (prev.some(r => r.id === data.id)) return prev;
            return [...prev, data];
          });
        }
      };
      return () => {
        channel.close();
      };
    } catch (e) {
      console.warn('BroadcastChannel initialization bypassed:', e);
    }
  }, []);

  // 2. Real-time Supabase remote synchronization (if configured in .env variables)
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      const fetchSupabaseChat = async () => {
        try {
          const { data: dbRooms, error: rErr } = await supabase
            .from('chat_rooms')
            .select('*')
            .order('created_at', { ascending: true });
          
          if (!rErr && dbRooms && dbRooms.length > 0) {
            setChatRooms(dbRooms);
          }
          
          const { data: dbMsgs, error: mErr } = await supabase
            .from('chat_messages')
            .select('*')
            .order('created_at', { ascending: true });
            
          if (!mErr && dbMsgs && dbMsgs.length > 0) {
            setChatMessages(dbMsgs);
          }
        } catch (e) {
          console.error('Supabase Chat records loading failed:', e);
        }
      };
      fetchSupabaseChat();

      // Subscribe to public.chat_rooms updates
      const roomsChannel = supabase
        .channel('supabase_chat_rooms_realtime')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_rooms' }, payload => {
          const r = payload.new as ChatRoom;
          setChatRooms(prev => {
            if (prev.some(x => x.id === r.id)) return prev;
            return [...prev, r];
          });
        })
        .subscribe();

      // Subscribe to public.chat_messages updates
      const msgsChannel = supabase
        .channel('supabase_chat_messages_realtime')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages' }, payload => {
          const m = payload.new as ChatMessage;
          setChatMessages(prev => {
            if (prev.some(x => x.id === m.id)) return prev;
            return [...prev, m];
          });
        })
        .subscribe();

      return () => {
        supabase.removeChannel(roomsChannel);
        supabase.removeChannel(msgsChannel);
      };
    }
  }, []);

  // --- ACTIONS IMPLEMENTATION ---

  const setLanguage = (lang: 'en' | 'mr') => {
    setLanguageState(lang);
  };

  const setCurrentUser = (user: UserProfile) => {
    setCurrentUserState(user);
  };

  const simulateRoleChange = (role: UserRole) => {
    setCurrentUserState(prev => ({
      ...prev,
      role
    }));
  };

  const addVillage = (nameEn: string, nameMr: string): boolean => {
    // Validate duplicates
    const exists = villages.some(v => v.name_en.toLowerCase() === nameEn.toLowerCase());
    if (exists) return false;

    const newVillage: Village = {
      id: `village-${Date.now()}`,
      name_en: nameEn,
      name_mr: nameMr,
      member_count: Math.floor(Math.random() * 150) + 10,
      admin_name: 'Vacant - Assign Now'
    };

    setVillages(prev => [...prev, newVillage]);
    return true;
  };

  const addPost = (postData: Omit<Post, 'id' | 'author_id' | 'created_at' | 'likes_count' | 'comments_count' | 'author_name' | 'author_avatar' | 'author_role'>) => {
    const newPost: Post = {
      ...postData,
      id: `post-${Date.now()}`,
      author_id: currentUser.id || 'current-user-id',
      created_at: new Date().toISOString(),
      author_name: currentUser.full_name,
      author_avatar: currentUser.avatar_url,
      author_role: currentUser.role,
      likes_count: 0,
      comments_count: 0
    };

    setPosts(prev => [newPost, ...prev]);

    // If village-specific, increment village member count a little to simulate activity
    if (postData.village_id !== 'all') {
      setVillages(prevVillages => 
        prevVillages.map(v => 
          v.id === postData.village_id 
            ? { ...v, member_count: v.member_count + 1 } 
            : v
        )
      );
    }
  };

  const deletePost = (postId: string) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
    setComments(prev => prev.filter(c => c.post_id !== postId));
  };

  const toggleLikePost = (postId: string) => {
    const currentlyLiked = !!userLikedPosts[postId];
    setUserLikedPosts(prev => ({
      ...prev,
      [postId]: !currentlyLiked
    }));

    setPosts(prev => 
      prev.map(post => {
        if (post.id === postId) {
          return {
            ...post,
            likes_count: post.likes_count + (currentlyLiked ? -1 : 1)
          };
        }
        return post;
      })
    );
  };

  const getCommentsForPost = (postId: string) => {
    return comments.filter(c => c.post_id === postId);
  };

  const addComment = (postId: string, text: string) => {
    if (!text.trim()) return;

    const newComment: Comment = {
      id: `c-${Date.now()}`,
      post_id: postId,
      author_id: currentUser.id,
      author_name: currentUser.full_name,
      author_avatar: currentUser.avatar_url,
      author_role: currentUser.role,
      body: text,
      created_at: new Date().toISOString()
    };

    setComments(prev => [...prev, newComment]);

    // Update comments count on post
    setPosts(prev => 
      prev.map(p => 
        p.id === postId 
          ? { ...p, comments_count: p.comments_count + 1 } 
          : p
      )
    );
  };

  const toggleEventRSVP = (eventId: string) => {
    const currentlyRsvpd = !!rsvpEvents[eventId];
    setRsvpEvents(prev => ({
      ...prev,
      [eventId]: !currentlyRsvpd
    }));
  };

  const applyForJob = (jobId: string, name: string, phone: string) => {
    const newApplication: JobApplication = {
      id: `app-${Date.now()}`,
      job_id: jobId,
      applicant_name: name,
      applicant_phone: phone,
      applied_at: new Date().toISOString()
    };

    setJobApplications(prev => [...prev, newApplication]);
    
    // Increment comments of the job post as a simple visual tracker of interest
    setPosts(prev => 
      prev.map(p => 
        p.id === jobId 
          ? { ...p, comments_count: p.comments_count + 1 } 
          : p
      )
    );
  };

  const toggleBookmarkPost = (postId: string) => {
    setUserBookmarkedPosts(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  const voteInPoll = (pollId: string, optionId: string) => {
    // If already voted, ignore
    if (userVotedPolls[pollId]) return;

    setUserVotedPolls(prev => ({
      ...prev,
      [pollId]: optionId
    }));

    setPolls(prevPolls => 
      prevPolls.map(poll => {
        if (poll.id === pollId) {
          const updatedOptions = poll.options.map(opt => {
            if (opt.id === optionId) {
              return { ...opt, votes: opt.votes + 1 };
            }
            return opt;
          });
          return {
            ...poll,
            options: updatedOptions
          };
        }
        return poll;
      })
    );
  };

  const addChatMessage = async (
    text: string, 
    villageId: string = 'all', 
    mediaUrl?: string, 
    mediaType?: 'image' | 'video' | 'file', 
    fileName?: string,
    recipientId?: string,
    senderOverride?: { id: string; name: string; avatar: string; role: UserRole }
  ) => {
    if (!text.trim() && !mediaUrl) return;

    const newMsg: ChatMessage = {
      id: `chat-msg-${Date.now()}`,
      sender_id: senderOverride ? senderOverride.id : (currentUser.id || 'current-user-id'),
      sender_name: senderOverride ? senderOverride.name : currentUser.full_name,
      sender_avatar: senderOverride ? senderOverride.avatar : currentUser.avatar_url,
      sender_role: senderOverride ? senderOverride.role : currentUser.role,
      text: text,
      created_at: new Date().toISOString(),
      village_id: villageId,
      recipient_id: recipientId,
      media_url: mediaUrl,
      media_type: mediaType,
      file_name: fileName
    };

    // 1. Add locally
    setChatMessages(prev => {
      if (prev.some(m => m.id === newMsg.id)) return prev;
      return [...prev, newMsg];
    });

    // 2. Broadcast to other tabs/iframes
    broadcastLocalUpdate('NEW_CHAT_MESSAGE', newMsg);

    // 3. Write to Supabase if configured
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('chat_messages').insert([newMsg]);
      } catch (err) {
        console.error('Supabase message ingestion failed:', err);
      }
    }
  };

  const addChatRoom = async (
    nameEn: string,
    nameMr: string,
    descEn: string,
    descMr: string,
    villageId: string
  ): Promise<boolean> => {
    const exists = chatRooms.some(r => r.name_en.toLowerCase() === nameEn.toLowerCase() && r.village_id === villageId);
    if (exists) return false;

    const newRoom: ChatRoom = {
      id: `room-${Date.now()}`,
      name_en: nameEn,
      name_mr: nameMr,
      desc_en: descEn,
      desc_mr: descMr,
      village_id: villageId,
      created_at: new Date().toISOString(),
      created_by: currentUser.id
    };

    // 1. Add locally
    setChatRooms(prev => [...prev, newRoom]);

    // 2. Broadcast to other tabs/iframes
    broadcastLocalUpdate('NEW_CHAT_ROOM', newRoom);

    // 3. Write to Supabase if configured
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('chat_rooms').insert([newRoom]);
      } catch (err) {
        console.error('Supabase chat room insertion failed:', err);
      }
    }

    return true;
  };

  const generateAdminCode = (villageId: string): string => {
    const village = villages.find(v => v.id === villageId);
    if (!village) return '';
    const prefix = village.name_en.substring(0, 3).toUpperCase();
    const nonce = Math.floor(10 + Math.random() * 90);
    const code = `${prefix}-${nonce}-ADM`;
    setAdminCodes(prev => ({ ...prev, [villageId]: code }));
    return code;
  };

  const generateMemberCode = (villageId: string): string => {
    const village = villages.find(v => v.id === villageId);
    if (!village) return '';
    const prefix = village.name_en.substring(0, 3).toUpperCase();
    const nonce = Math.floor(10 + Math.random() * 90);
    const code = `${prefix}-${nonce}-MEM`;
    setMemberCodes(prev => ({ ...prev, [villageId]: code }));
    return code;
  };

  const loginWithCode = (codeInput: string, fullName: string, phone: string) => {
    const trimmedCode = codeInput.trim().toUpperCase();
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      return { 
        success: false, 
        errorEn: 'Full Name is required', 
        errorMr: 'पूर्ण नाव आवश्यक आहे' 
      };
    }

    // 1. Super Admin bypass
    if (trimmedCode === 'SUPER-BOSS') {
      const user: UserProfile = {
        id: 'super-admin-user',
        full_name: trimmedName,
        role: 'SUPER_ADMIN',
        avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
        phone: phone || '+91 99999 99999',
        bio: 'Pune District Super Admin of Bhim Shakti Sanghatan'
      };
      setCurrentUserState(user);
      setIsLoggedInState(true);
      return { success: true };
    }

    // 2. Village Admin Code match
    for (const [villageId, code] of Object.entries(adminCodes)) {
      if (code === trimmedCode) {
        const village = villages.find(v => v.id === villageId);
        const user: UserProfile = {
          id: `admin-${Date.now()}`,
          full_name: trimmedName,
          role: 'VILLAGE_ADMIN',
          village_id: villageId,
          avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
          phone: phone || '+91 98888 88888',
          bio: `Active Village Admin for ${(village ? village.name_en : 'Local Unit')}`
        };
        setCurrentUserState(user);
        setIsLoggedInState(true);
        setSelectedVillageId(villageId);
        return { success: true };
      }
    }

    // 3. Member Code match
    for (const [villageId, code] of Object.entries(memberCodes)) {
      if (code === trimmedCode) {
        const village = villages.find(v => v.id === villageId);
        const user: UserProfile = {
          id: `member-${Date.now()}`,
          full_name: trimmedName,
          role: 'MEMBER',
          village_id: villageId,
          avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
          phone: phone || '+91 97777 77777',
          bio: `Registered member of ${(village ? village.name_en : 'Local Unit')} Community Group`
        };
        setCurrentUserState(user);
        setIsLoggedInState(true);
        setSelectedVillageId(villageId);
        return { success: true };
      }
    }

    return {
      success: false,
      errorEn: 'Invalid registration/login code. Please contact your village coordinator or super admin.',
      errorMr: 'अवैध मतदार/नोंदणी कोड. सविस्तर माहितीसाठी आपल्या ग्राम प्रमुखांशी किंवा मुख्य व्यवस्थापकांशी संपर्क साधा.'
    };
  };

  const registerNewUser = (data: Omit<RegisteredUser, 'id' | 'role'>) => {
    // Check if user with same email or phone already exists
    const emailExists = registeredUsers.some(u => u.email.trim().toLowerCase() === data.email.trim().toLowerCase());
    const phoneExists = registeredUsers.some(u => u.phone.trim() === data.phone.trim());

    if (emailExists) {
      return {
        success: false,
        errorEn: 'An account with this email address already exists.',
        errorMr: 'या ईमेल आयडीसह आधीच एक खाते अस्तित्वात आहे.'
      };
    }
    if (phoneExists) {
      return {
        success: false,
        errorEn: 'An account with this mobile number already exists.',
        errorMr: 'या मोबाईल क्रमांकासह आधीच एक खाते अस्तित्वात आहे.'
      };
    }

    const newUser: RegisteredUser = {
      ...data,
      id: `reg-${Date.now()}`,
      role: 'MEMBER', // Default role until updated via code
    };

    setRegisteredUsers(prev => [...prev, newUser]);
    
    // Auto login
    const profile: UserProfile = {
      id: newUser.id,
      full_name: newUser.full_name,
      role: newUser.role,
      avatar_url: newUser.avatar_url,
      phone: newUser.phone,
      email: newUser.email,
      bio: newUser.bio || 'Registered Member of Bhim Shakti Youth Grid'
    };
    setCurrentUserState(profile);
    setIsLoggedInState(true);

    return { success: true };
  };

  const loginWithCredentials = (usernameOrEmailOrMobile: string, pass: string) => {
    const term = usernameOrEmailOrMobile.trim().toLowerCase();
    
    // Find matching user by email, phone, or full_name
    const user = registeredUsers.find(u => 
      u.email.toLowerCase() === term || 
      u.phone === term || 
      u.full_name.toLowerCase() === term
    );

    if (!user) {
      return {
        success: false,
        errorEn: 'User account not found. Please verify details.',
        errorMr: 'वापरकर्ता खाते सापडले नाही. कृपया पुन्हा तपासा.'
      };
    }

    if (user.password !== pass) {
      return {
        success: false,
        errorEn: 'Incorrect password. Please verify and try again.',
        errorMr: 'चुकीचा पासवर्ड. कृपया तपासून पुन्हा प्रयत्न करा.'
      };
    }

    // Set logged-in profile
    const profile: UserProfile = {
      id: user.id,
      full_name: user.full_name,
      role: user.role,
      avatar_url: user.avatar_url,
      phone: user.phone,
      email: user.email,
      bio: user.bio,
      village_id: user.village_id
    };

    setCurrentUserState(profile);
    setIsLoggedInState(true);
    if (user.village_id) {
      setSelectedVillageId(user.village_id);
    }
    return { success: true };
  };

  const activateVillageWithCode = (codeInput: string) => {
    const trimmedCode = codeInput.trim().toUpperCase();

    let targetRole: UserRole | null = null;
    let targetVillageId: string | undefined = undefined;

    // 1. Check Super Admin
    if (trimmedCode === 'SUPER-BOSS') {
      targetRole = 'SUPER_ADMIN';
      targetVillageId = 'all';
    } else {
      // 2. Check Village Admin code
      for (const [vId, code] of Object.entries(adminCodes)) {
        if (code === trimmedCode) {
          targetRole = 'VILLAGE_ADMIN';
          targetVillageId = vId;
          break;
        }
      }

      // 3. Check Member code
      if (!targetRole) {
        for (const [vId, code] of Object.entries(memberCodes)) {
          if (code === trimmedCode) {
            targetRole = 'MEMBER';
            targetVillageId = vId;
            break;
          }
        }
      }
    }

    if (!targetRole) {
      return {
        success: false,
        errorEn: 'Invalid Village Access Code. Please consult your coordinator or super admin.',
        errorMr: 'अवैध प्रवेश कोड. कृपया तुमच्या ग्राम प्रमुखांशी किंवा मुख्य व्यवस्थापकांशी संपर्क साधा.'
      };
    }

    // Upgrade current user profile
    const updatedUser: UserProfile = {
      ...currentUser,
      role: targetRole,
      village_id: targetVillageId
    };

    setCurrentUserState(updatedUser);
    
    // Also update this user in registeredUsers database so password authentication includes their upgraded role & village
    setRegisteredUsers(prev => 
      prev.map(u => 
        u.id === currentUser.id 
          ? { ...u, role: targetRole!, village_id: targetVillageId } 
          : u
      )
    );

    if (targetVillageId) {
      setSelectedVillageId(targetVillageId);
    }

    return { success: true };
  };

  const logout = () => {
    setIsLoggedInState(false);
  };

  return (
    <AppStateContext.Provider value={{
      language,
      setLanguage,
      currentUser,
      setCurrentUser,
      simulateRoleChange,
      villages,
      addVillage,
      selectedVillageId,
      setSelectedVillageId,
      posts,
      addPost,
      deletePost,
      toggleLikePost,
      userLikedPosts,
      comments,
      getCommentsForPost,
      addComment,
      rsvpEvents,
      toggleEventRSVP,
      jobApplications,
      applyForJob,
      searchQuery,
      setSearchQuery,
      activePostType,
      setActivePostType,
      userBookmarkedPosts,
      toggleBookmarkPost,
      polls,
      userVotedPolls,
      voteInPoll,
      chatRooms,
      addChatRoom,
      chatMessages,
      addChatMessage,
      isLoggedIn,
      setIsLoggedIn: setIsLoggedInState,
      adminCodes,
      memberCodes,
      generateAdminCode,
      generateMemberCode,
      loginWithCode,
      logout,
      registeredUsers,
      registerNewUser,
      loginWithCredentials,
      activateVillageWithCode,
      simulatedDate,
      setSimulatedDate
    }}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
}
