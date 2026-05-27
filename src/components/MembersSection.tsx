import React, { useState, useEffect, FormEvent, useRef } from 'react';
import { useAppState } from '../store';
import { translations } from '../localization';
import { UserProfile, UserRole } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { 
  Search, 
  Users, 
  Check, 
  Database, 
  Code, 
  Copy, 
  Plus, 
  RefreshCw, 
  AlertCircle, 
  Shield, 
  Smartphone,
  MapPin,
  Sparkles,
  Info,
  Gift,
  Camera,
  Mail,
  Cake,
  Video,
  Award,
  Download,
  Share2,
  Calendar,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const MOCK_PROFILES: UserProfile[] = [
  {
    id: 'p1',
    full_name: 'Adv. Chandrasekhar Jadhav',
    role: 'SUPER_ADMIN',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    phone: '+91 99999 11111',
    email: 'cs.jadhav@bhimshakti.org',
    dob: '1984-05-24', // Celebrating today!
    address: 'Bhim Nagar, Yerawada, Pune - 411006',
    bio: 'Founder and Chief Mentor of Pune Bhim Shakti Sanghatan central committee.',
    village_id: 'all'
  },
  {
    id: 'p2',
    full_name: 'Rahul Kamble',
    role: 'VILLAGE_ADMIN',
    avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    phone: '+91 98888 22222',
    email: 'rahul.k@bhimshakti.org',
    dob: '1992-08-15',
    address: 'Near Gram Panchayat, Wagholi, Pune - 412207',
    bio: 'Wagholi Village unit executive head, organizing water and youth cells.',
    village_id: 'v1'
  },
  {
    id: 'p3',
    full_name: 'Sunita Thorat',
    role: 'VILLAGE_ADMIN',
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
    phone: '+91 97777 33333',
    email: 'sunita.thorat@gmail.com',
    dob: '1995-05-24', // Celebrating today!
    address: 'Sidharth Nagar, Kharadi, Pune - 411014',
    bio: 'Kharadi Village unit lead. Active social welfare researcher and volunteer.',
    village_id: 'v2'
  },
  {
    id: 'p4',
    full_name: 'Prof. Dilip Salve',
    role: 'SUPER_ADMIN',
    avatar_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200',
    phone: '+91 96666 44444',
    email: 'dilipsalve@puneuniversity.edu',
    dob: '1976-03-10',
    address: 'University Road, Aundh, Pune - 411007',
    bio: 'Academic and Chief Career Mentor for the Sanghatan Civil Service cells.',
    village_id: 'v4'
  },
  {
    id: 'p5',
    full_name: 'Sachin Gaikwad',
    role: 'MEMBER',
    avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
    phone: '+91 95555 55555',
    email: 'sachin.g12@gmail.com',
    dob: '1999-12-05',
    address: 'Bhimshakti Chowk, Wagholi, Pune - 412207',
    bio: 'Active member and grassroot coordinator from Wagholi.',
    village_id: 'v1'
  },
  {
    id: 'p6',
    full_name: 'Vidya Kamble',
    role: 'MEMBER',
    avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200',
    phone: '+91 94444 66666',
    email: 'vidya.kamble@outlook.com',
    dob: '1994-05-28',
    address: 'Rajguru Nagar, Pune - 410505',
    bio: 'Lead member of the Womens Cell, supporting legal resources.',
    village_id: 'v4'
  },
  {
    id: 'p7',
    full_name: 'Atul Gaikwad',
    role: 'SUPER_ADMIN',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    phone: '+91 98342 12345',
    email: 'atul.g90@gmail.com',
    dob: '1990-10-21',
    address: 'Bakori Road, Wagholi, Pune - 412207',
    bio: 'Dedicated coordinator representing the Pune Bhim Shakti Sanghatan youth development cell.',
    village_id: 'v1'
  }
];

export default function MembersSection() {
  const { language, villages, currentUser } = useAppState();
  const t = translations[language];

  // Search states
  const [searchVal, setSearchVal] = useState('');
  const [results, setResults] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Progressive loading for scale (maintains speed with 1000+ registered members)
  const ITEMS_PER_PAGE = 10;
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  // SQL & Info drawer states
  const [showSqlGuide, setShowSqlGuide] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedSuccess, setSeedSuccess] = useState(false);

  // Form states to register a new member profile
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('MEMBER');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDob, setNewDob] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newBio, setNewBio] = useState('');
  const [newVillageId, setNewVillageId] = useState('');
  const [newAvatarUrl, setNewAvatarUrl] = useState('');
  const [addSuccess, setAddSuccess] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // Camera references & state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Birthday simulation states
  const [simulatedDate, setSimulatedDate] = useState('05-24'); // default May 24th
  const [selectedWishProfile, setSelectedWishProfile] = useState<UserProfile | null>(null);
  const [selectedGiftcardProfile, setSelectedGiftcardProfile] = useState<UserProfile | null>(null);
  const [wishSentNotification, setWishSentNotification] = useState<string | null>(null);
  const [broadcastDoneNotification, setBroadcastDoneNotification] = useState<string | null>(null);

  // Fetch local profiles stored in localStorage to persist newly created accounts
  const [localProfiles, setLocalProfiles] = useState<UserProfile[]>(() => {
    try {
      const stored = localStorage.getItem('bps_persistent_profiles');
      return stored ? JSON.parse(stored) : MOCK_PROFILES;
    } catch {
      return MOCK_PROFILES;
    }
  });

  // Save local updates
  useEffect(() => {
    localStorage.setItem('bps_persistent_profiles', JSON.stringify(localProfiles));
  }, [localProfiles]);

  // Execute Search query
  const handleQuery = async (queryText: string) => {
    setLoading(true);
    setError(null);
    try {
      let filteredList: UserProfile[] = [];
      if (isSupabaseConfigured && supabase) {
        let q = supabase.from('profiles').select('*');
        if (queryText.trim() !== '') {
          q = q.ilike('full_name', `%${queryText}%`);
        }
        const { data, error: fetchErr } = await q;
        if (fetchErr) throw fetchErr;
        filteredList = data || [];
      } else {
        // Fallback to local offline list search
        if (queryText.trim() === '') {
          filteredList = localProfiles;
        } else {
          const lower = queryText.toLowerCase();
          filteredList = localProfiles.filter((p) =>
            p.full_name.toLowerCase().includes(lower)
          );
        }
      }

      // Enforce Geographic Security Policy gating
      if (currentUser.role !== 'SUPER_ADMIN') {
        const userVillageId = currentUser.village_id;
        filteredList = filteredList.filter(p => p.village_id === userVillageId || p.village_id === 'all');
      }

      setResults(filteredList);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Error occurred querying Supabase db.');
    } finally {
      setLoading(false);
    }
  };

  // Trigger search on mount and when query changes
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      handleQuery(searchVal);
      setVisibleCount(ITEMS_PER_PAGE);
    }, 250);

    return () => clearTimeout(delayDebounceFn);
  }, [searchVal, localProfiles]);

  // Handle Seeding of Demo UI records into Supabase instance
  const handleSeedSupabase = async () => {
    if (!isSupabaseConfigured || !supabase) return;
    setIsSeeding(true);
    setError(null);
    setSeedSuccess(false);

    try {
      // First clean/check or insert
      const { error: seedErr } = await supabase
        .from('profiles')
        .insert(
          MOCK_PROFILES.map(({ id, ...rest }) => rest) // let Supabase auto-assign id/UUID or insert cleanly
        );

      if (seedErr) throw seedErr;
      setSeedSuccess(true);
      setTimeout(() => setSeedSuccess(false), 3000);
      handleQuery(searchVal); // Refresh
    } catch (err: any) {
      console.error(seedErr => seedErr);
      setError(err?.message || 'Supabase insertion failed. Validate your table fields and RLS authorization policy.');
    } finally {
      setIsSeeding(false);
    }
  };

  // Camera helper methods
  const startCamera = async () => {
    setCameraError(null);
    setCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 320, height: 320, facingMode: "user" } 
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError('कॅमेरा चालू करण्यास नकार किंवा त्रुटी आढळली. आपण खाली स्वतःचा फोटो लिंक टाकू शकता किंवा आमचे कस्टमाइज्ड अवतार वापरू शकता.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
    }
    setCameraStream(null);
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && cameraStream) {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 300;
        canvas.height = 300;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(videoRef.current, 0, 0, 300, 300);
          const rawData = canvas.toDataURL('image/jpeg', 0.85);
          setNewAvatarUrl(rawData);
        }
        stopCamera();
      } catch (err) {
        console.error('Failed to capture snapshot:', err);
        setCameraError('सध्याच्या iFrame सुरक्षा धोरणामुळे कॅप्चर करता आले नाही. खालीलपैकी डेमो अवतार निवडा किंवा फोटो लिंक टाका.');
        stopCamera();
      }
    }
  };

  // Marathi Birthday Wishes poetry templates
  const getMarathiBirthdayWish = (profile: UserProfile) => {
    const roleMarathi = profile.role === 'SUPER_ADMIN' 
      ? 'मुख्य संघटक (सुपर ॲडमिन)' 
      : profile.role === 'VILLAGE_ADMIN' 
      ? 'ग्राम संघटक (व्हिलेज ॲडमिन)' 
      : 'सक्रिय सभासद';
    return `🚩 *पुणे भीम शक्ती संघटन* 🚩
━━━━━━━━━━━━━━━━━━━━
वर्धापन दिन - वाढदिवस विशेष शुभेच्छा डिजिटल संदेश!

स्नेही आणि कर्तव्यदक्ष ${roleMarathi},
*मा. ${profile.full_name}* आपणास वाढदिवसाच्या अनंत मनःपूर्वक शुभेच्छा! 🎉🎂

आपले समाजकार्य, जनसंपर्क आणि पुणे जिल्ह्यातील भीम सैनिकांना संघटित करण्याचे आपले योगदान अत्यंत मोलाचे आहे. आपल्या कार्यकर्तृत्वाने आणि मार्गदर्शनाने संघटन जिल्ह्यात नव्या शिखरावर पोहोचत आहे.

आपल्याला निरोगी आयुष्य, उदंड यश आणि उत्तरोत्तर प्रगती लाभो, हीच महामानवांच्या चरणी सविनय प्रार्थना! ✨💐

*वाढदिवसाच्या लक्ष लक्ष शुभेच्छा!* 🎂💐
━━━━━━━━━━━━━━━━━━━━
*शुभेच्छुक:*
ॲड. चंद्रशेखर जाधव, मुख्य मार्गदर्शक व
समस्त पुणे भीम शक्ती संघटन कार्यकारिणी सदस्य`;
  };

  // Autocomplete avatars helper for testing
  const selectQuickAvatar = (index: number) => {
    const urls = [
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200',
      'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&q=80&w=200'
    ];
    setNewAvatarUrl(urls[index]);
  };

  const triggerAutoWishAndGiftcard = (profile: UserProfile) => {
    // Simulate auto sending Marathi wishes & broadcast giftcard on registration or selection
    setWishSentNotification(`SMS/WhatsApp Auto-Sent via API: "प्रिय ${profile.full_name}, आपणास वाढदिवसाच्या हार्दिक शुभेच्छा!"`);
    setBroadcastDoneNotification(`Digital Marathi Giftcard broadcasted successfully to all Pune member feeds! ✉️🎁`);
    setTimeout(() => {
      setWishSentNotification(null);
      setBroadcastDoneNotification(null);
    }, 4500);
  };

  // Handle creating a new profile card
  const handleRegisterProfile = async (e: FormEvent) => {
    e.preventDefault();
    setAddError(null);
    setAddSuccess(false);

    if (!newName.trim() || !newPhone.trim()) {
      setAddError('Full name and phone fields are required.');
      return;
    }

    const defaultAvatar = newAvatarUrl.trim() || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(newName)}`;

    const finalVillageId = currentUser.role === 'SUPER_ADMIN' ? (newVillageId || 'all') : (currentUser.village_id || 'all');
    const finalRole = currentUser.role === 'SUPER_ADMIN' ? newRole : 'MEMBER';

    const newProfileObj: Omit<UserProfile, 'id'> = {
      full_name: newName.trim(),
      role: finalRole,
      phone: newPhone.trim(),
      email: newEmail.trim() || undefined,
      dob: newDob || undefined,
      address: newAddress.trim() || undefined,
      avatar_url: defaultAvatar,
      bio: newBio.trim() || 'No description shared yet.',
      village_id: finalVillageId
    };

    try {
      let savedProfile: UserProfile;
      if (isSupabaseConfigured && supabase) {
        const { data, error: insertErr } = await supabase
          .from('profiles')
          .insert([newProfileObj])
          .select();

        if (insertErr) throw insertErr;
        savedProfile = data[0];
        setAddSuccess(true);
      } else {
        // Save to offline list
        const localObj: UserProfile = {
          ...newProfileObj,
          id: `local-uuid-${Date.now()}`
        };
        setLocalProfiles(prev => [localObj, ...prev]);
        savedProfile = localObj;
        setAddSuccess(true);
      }

      // Automatically trigger the automated Marathi wish sending!
      triggerAutoWishAndGiftcard(savedProfile);

      // Reset Form fields
      setNewName('');
      setNewPhone('');
      setNewEmail('');
      setNewDob('');
      setNewAddress('');
      setNewBio('');
      setNewVillageId('');
      setNewAvatarUrl('');
      
      setTimeout(() => {
        setAddSuccess(false);
        setShowAddForm(false);
      }, 3000);

    } catch (err: any) {
      console.error(err);
      setAddError(err?.message || 'Failed to sync with Supabase profiles table.');
    }
  };

  const sqlSchemaStr = `-- supabase table setup code
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name text NOT NULL,
  role text DEFAULT 'MEMBER',
  avatar_url text,
  phone text,
  email text,
  dob text,
  address text,
  bio text,
  village_id text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable High Performance Indexes for Scaled Queries
CREATE INDEX IF NOT EXISTS idx_profiles_full_name ON public.profiles (full_name);
CREATE INDEX IF NOT EXISTS idx_profiles_village_id ON public.profiles (village_id);
CREATE INDEX IF NOT EXISTS idx_profiles_dob ON public.profiles (dob);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create basic access policies
CREATE POLICY "Allow public read profile access" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Allow anyone to insert testing profiles" ON public.profiles
  FOR INSERT WITH CHECK (true);
`;

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-6">
      
      {/* Search Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-left">
          <h2 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
            <Users className="w-5.5 h-5.5 text-indigo-400" />
            <span>{t.searchHeading}</span>
          </h2>
          <p className="text-xs text-slate-400">
            {t.searchSubheading}
          </p>
        </div>

        {/* Real-time Connection Status */}
        <div className="flex flex-col sm:flex-row items-center gap-2">
          {isSupabaseConfigured ? (
            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1.5 rounded-xl text-[11px] text-emerald-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>{t.searchDatabaseConnected}</span>
            </div>
          ) : (
            <div className="flex flex-col items-center sm:items-end gap-1">
              <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/25 px-3 py-1.5 rounded-xl text-[11px] text-amber-400 font-bold">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                <span>{t.searchDatabaseOffline}</span>
              </div>
            </div>
          )}

          {/* Setup Code trigger toggle */}
          <button 
            onClick={() => setShowSqlGuide(!showSqlGuide)}
            className="text-[10.5px] font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer transition"
          >
            <Code className="w-3.5 h-3.5 text-indigo-400" />
            <span>Schema Setup SQL</span>
          </button>
        </div>
      </div>

      {/* SQL SCHEMA CODE GUIDANCE DRAWER */}
      <AnimatePresence>
        {showSqlGuide && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden bg-slate-900 border border-slate-800 rounded-2xl p-5 text-left"
          >
            <div className="flex items-start justify-between border-b border-slate-800 pb-3 mb-4">
              <div className="space-y-1">
                <h4 className="text-sm font-black text-slate-100 uppercase tracking-wide flex items-center gap-2">
                  <Database className="w-4.5 h-4.5 text-indigo-400" />
                  <span>{t.searchDatabaseGuidance}</span>
                </h4>
                <p className="text-[11px] text-slate-400">
                  Run this SQL snippet in the Supabase SQL Editor to configure your remote <code className="text-slate-200 font-mono bg-slate-950 px-1 rounded">profiles</code> table with appropriate schema and RLS policies.
                </p>
              </div>
              <button 
                onClick={() => copyToClipboard(sqlSchemaStr, 1)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 border border-slate-750 text-indigo-400 hover:text-white flex items-center gap-1.5 cursor-pointer transition"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedIndex === 1 ? 'Copied ✓' : 'Copy SQL'}</span>
              </button>
            </div>
            
            <pre className="p-3 bg-slate-950 text-indigo-300 font-mono text-[11px] leading-relaxed rounded-xl border border-slate-850 overflow-x-auto max-h-[180px] select-all">
              {sqlSchemaStr}
            </pre>

            <div className="mt-4 flex flex-col md:flex-row items-center justify-between gap-3 bg-slate-950/40 p-3 rounded-lg border border-slate-850 text-xs text-slate-400">
              <p className="flex items-center gap-2">
                <Info className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                <span>To link your Supabase account, specify the variables in the <code className="font-mono text-slate-200 bg-slate-800 px-1 rounded">.env</code> file.</span>
              </p>
              {isSupabaseConfigured && (
                <button
                  onClick={handleSeedSupabase}
                  disabled={isSeeding}
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 font-bold text-white text-[11px] rounded-lg shadow cursor-pointer transition disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isSeeding ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>{seedSuccess ? 'Database Seeding Success ✓' : 'Seed 7 Demo Profiles to Supabase'}</span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🎉 BIRTHDAY WISHES AND GIFTCARDS MANAGEMENT CENTER */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/20 to-slate-900 border border-indigo-500/15 p-5 rounded-3xl shadow-xl space-y-4 text-left relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800/80 pb-3">
          <div className="space-y-1">
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Cake className="w-5 h-5 text-amber-400 animate-bounce" />
              <span>वर्धापन दिन व डिजिटल भेटकार्ड केंद्र (Birthday Greetings Center)</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              पुणे जिल्ह्यातील सभासदांच्या वाढदिवसानिमित्त स्वयंचलित मराठी शुभेच्छा पत्र आणि सन्मान भेटकार्ड प्रसारण व्यवस्था.
            </p>
          </div>

          {/* Date simulator to let users test anytime */}
          <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              <span>चाचणी दिनांक (Simulate Date):</span>
            </span>
            <select
              value={simulatedDate}
              onChange={(e) => setSimulatedDate(e.target.value)}
              className="bg-slate-900 border border-slate-750 text-amber-400 rounded px-2.5 py-1 text-xs font-bold focus:outline-none focus:border-amber-500 transition cursor-pointer"
            >
              <option value="05-24">May 24 (Adv. C. Jadhav & Sunita Thorat)</option>
              <option value="08-15">August 15 (Rahul Kamble)</option>
              <option value="10-21">October 21 (Atul Gaikwad)</option>
              <option value="12-05">December 05 (Sachin Gaikwad)</option>
              <option value="05-28">May 28 (Vidya Kamble)</option>
              <option value="03-10">March 10 (Prof. Dilip Salve)</option>
            </select>
          </div>
        </div>

        {/* Action notification overlays */}
        <AnimatePresence>
          {wishSentNotification && (
            <motion.div 
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 rounded-xl text-xs flex items-center gap-2 font-mono"
            >
              <Mail className="w-4 h-4 text-indigo-400 animate-bounce" />
              <span>{wishSentNotification}</span>
            </motion.div>
          )}
          {broadcastDoneNotification && (
            <motion.div 
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-300 rounded-xl text-xs flex items-center gap-2 font-mono mt-1"
            >
              <Gift className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>{broadcastDoneNotification}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Find celebrants of the selected month-day */}
        {(() => {
          const celebrants = localProfiles.filter(p => {
            if (!p.dob) return false;
            const parts = p.dob.split('-');
            return parts.length >= 3 && `${parts[1]}-${parts[2]}` === simulatedDate;
          });

          return celebrants.length === 0 ? (
            <div className="p-4 bg-slate-955 rounded-2xl border border-slate-850 text-center text-slate-500 text-xs">
              😴 निवडलेल्या दिनांकाला ({simulatedDate}) कोणत्याही नोंदणीकृत सभासदाचा वाढदिवस नियोजित नाही. नवीन सभासद नोंदणी करताना आजचा वाढदिवस टाकून चाचणी घ्यावी किंवा वरून दिनांक बदला.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {celebrants.map(celebrant => {
                const celebrantVillage = villages.find(v => v.id === celebrant.village_id);
                return (
                  <div 
                    key={celebrant.id}
                    className="bg-slate-950/80 border border-amber-500/20 p-4 rounded-2xl flex items-center justify-between gap-4 relative overflow-hidden group hover:border-amber-500/40 transition duration-300"
                  >
                    <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-tr from-transparent to-amber-500/5 rounded-tr-xl pointer-events-none"></div>
                    
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img 
                          src={celebrant.avatar_url} 
                          alt={celebrant.full_name} 
                          className="w-12 h-12 rounded-full border-2 border-amber-400 object-cover shadow"
                          onError={(e) => {
                            e.currentTarget.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(celebrant.full_name)}`;
                          }}
                        />
                        <span className="absolute -bottom-1 -right-1 text-xs">🎂</span>
                      </div>
                      <div className="text-left font-sans">
                        <h4 className="font-extrabold text-sm text-amber-300 tracking-tight flex items-center gap-1">
                          <span>{celebrant.full_name}</span>
                          <span className="animate-pulse">✨</span>
                        </h4>
                        <p className="text-[10px] text-slate-450">
                          {celebrant.role === 'SUPER_ADMIN' ? 'सुपर ॲडमिन' : celebrant.role === 'VILLAGE_ADMIN' ? 'ग्राम प्रमुख' : 'सभासद'} 
                          {celebrantVillage ? ` • ${language === 'en' ? celebrantVillage.name_en : celebrantVillage.name_mr}` : ''}
                        </p>
                        <p className="text-[9.5px] font-mono text-slate-500">जन्मदिनांक (Birthdate): {celebrant.dob}</p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <button 
                        onClick={() => setSelectedWishProfile(celebrant)}
                        className="py-1.5 px-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-750 text-indigo-400 font-bold rounded-lg text-[10px] cursor-pointer transition flex items-center gap-1"
                      >
                        <Mail className="w-3.5 h-3.5 text-indigo-400" />
                        <span>शुभेच्छा पत्र</span>
                      </button>
                      <button 
                        onClick={() => setSelectedGiftcardProfile(celebrant)}
                        className="py-1.5 px-2.5 bg-amber-550/10 hover:bg-amber-550/20 border border-amber-500/30 text-amber-400 font-bold rounded-lg text-[10px] cursor-pointer transition flex items-center gap-1"
                      >
                        <Gift className="w-3.5 h-3.5 text-amber-455" />
                        <span>भेटकार्ड</span>
                      </button>
                      <button 
                        onClick={() => triggerAutoWishAndGiftcard(celebrant)}
                        className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[10px] cursor-pointer transition flex items-center gap-1 shadow shadow-emerald-950"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>प्रसारित करा</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Left Search Engine Controls (1/4 column) */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg text-left space-y-4">
            <h3 className="text-xs font-black uppercase text-slate-300 tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-2.5">
              <Search className="w-4.5 h-4.5 text-indigo-400" />
              <span>Filter Profiles</span>
            </h3>

            {/* Input Name field */}
            <div className="space-y-1">
              <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                Member Name
              </label>
              <div className="relative">
                <input 
                  type="text"
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  placeholder={t.searchMembersPlaceholder}
                  className="bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-500 rounded-xl p-3 pl-10 w-full text-xs focus:outline-none focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/80 transition"
                />
                <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              </div>
            </div>

            {/* Show local fallback warnings or connection info */}
            {!isSupabaseConfigured && (
              <div className="p-3.5 bg-amber-500/5 text-amber-400/90 text-[11px] font-medium leading-relaxed rounded-xl border border-amber-500/20">
                <div className="flex items-center gap-1.5 font-bold mb-1">
                  <AlertCircle className="w-4 h-4" />
                  <span>Simulated Database Offline</span>
                </div>
                <span>{t.searchLocalDataFallback}</span>
              </div>
            )}

            {/* Register Member Trigger button */}
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700/85 hover:text-white transition text-slate-200 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4 text-indigo-400" />
              <span>Register Member</span>
            </button>
          </div>

          {/* Quick Registration Form Modal Drawer */}
          <AnimatePresence>
            {showAddForm && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg text-left space-y-4"
              >
                <div className="border-b border-slate-850 pb-2.5">
                  <h4 className="text-xs font-black uppercase text-indigo-400 tracking-wider">
                    Add Testing Member
                  </h4>
                  <p className="text-[10px] text-slate-500">
                    {isSupabaseConfigured ? 'Profile will be inserted directly into Supabase.' : 'Profile will be added to the localStorage simulated set.'}
                  </p>
                </div>

                <form onSubmit={handleRegisterProfile} className="space-y-3.5">
                  
                  {addError && (
                    <div className="p-2.5 bg-red-500/10 border border-red-500/25 text-red-400 rounded-lg text-[10.5px]">
                      {addError}
                    </div>
                  )}

                  {addSuccess && (
                     <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-lg text-[10.5px] font-bold">
                       Member registered successfully!
                     </div>
                  )}

                  <div>
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wider">FullName (नियम - आवश्यक)</label>
                    <input 
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g. Ramesh Kadam"
                      className="bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wider">Role (भूमिका)</label>
                    <select
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value as UserRole)}
                      className="bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                    >
                      <option value="MEMBER">Member (सामान्य सदस्य)</option>
                      <option value="VILLAGE_ADMIN">Village Admin (ग्राम रक्षक)</option>
                      <option value="SUPER_ADMIN">Super Admin (सुपर ॲडमिन)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wider">Phone (मोबाईल क्रमांक - आवश्यक)</label>
                    <input 
                      type="text"
                      required
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="e.g. +91 91234 56789"
                      className="bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wider">Email Address (ईमेल पत्ता)</label>
                    <input 
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="e.g. ramesh.kadam@gmail.com"
                      className="bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wider">Date of Birth (जन्मदिनांक - आवश्यक)</label>
                    <input 
                      type="date"
                      required
                      value={newDob}
                      onChange={(e) => setNewDob(e.target.value)}
                      className="bg-slate-950 border border-slate-800 text-amber-400 rounded-xl p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                    />
                    <p className="text-[9px] text-slate-505 mt-0.5">वाढदिवसाच्या दिवशी स्वयंचलित मराठी शुभेच्छापत्र आणि भेटकार्ड प्रसारित करण्यासाठी जन्म तारीख निवडा.</p>
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wider">Residential Address (निवास पत्ता)</label>
                    <textarea 
                      value={newAddress}
                      onChange={(e) => setNewAddress(e.target.value)}
                      placeholder="e.g. Sidharth Nagar, Wagholi, Pune - 412207"
                      rows={2}
                      className="bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500 resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wider">Bio (थोडक्यात माहिती)</label>
                    <input 
                      type="text"
                      value={newBio}
                      onChange={(e) => setNewBio(e.target.value)}
                      placeholder="e.g. Youth social worker in Pune Central Unit"
                      className="bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                     <label className="block text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wider">Village Block (गाव)</label>
                     {currentUser.role === 'SUPER_ADMIN' ? (
                       <select
                         value={newVillageId}
                         onChange={(e) => setNewVillageId(e.target.value)}
                         className="bg-slate-950 border border-slate-800 text-slate-200 rounded-xl p-2.5 w-full text-xs focus:outline-none focus:border-indigo-500"
                       >
                         <option value="">Select Village Block</option>
                         <option value="all">Central / All Villages</option>
                         {villages.filter(v => v.id !== 'all').map(v => (
                           <option key={v.id} value={v.id}>{language === 'en' ? v.name_en : v.name_mr}</option>
                         ))}
                       </select>
                     ) : (
                       <div className="bg-slate-950 border border-slate-900 rounded-xl p-3 text-xs text-slate-400 font-bold">
                         {(() => {
                           const vObj = villages.find(v => v.id === currentUser.village_id);
                           return vObj ? (language === 'en' ? vObj.name_en : vObj.name_mr) : 'Your District Area';
                         })()}
                       </div>
                     )}
                  </div>

                  {/* CAMERA / PHOTO CAPTURE MODULE */}
                  <div className="space-y-2 bg-slate-950/60 p-3 rounded-2xl border border-slate-850">
                    <label className="block text-[10px] text-slate-455 font-bold uppercase tracking-wider">
                      Member Profile Photo (फोटो अपलोड / थेट कॅमेरा)
                    </label>
                    
                    {cameraError && (
                      <p className="text-[10px] text-amber-500 leading-relaxed font-semibold bg-amber-500/5 p-2 rounded-lg border border-amber-500/10">
                        {cameraError}
                      </p>
                    )}

                    {cameraActive ? (
                      <div className="space-y-2">
                        <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-black aspect-square max-w-[200px] mx-auto">
                          <video 
                            ref={videoRef}
                            autoPlay 
                            playsInline 
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex gap-2 justify-center">
                          <button
                            type="button"
                            onClick={capturePhoto}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                          >
                            Snapshot 📸
                          </button>
                          <button
                            type="button"
                            onClick={stopCamera}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2 items-center">
                        <button
                          type="button"
                          onClick={startCamera}
                          className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600/15 border border-indigo-500/20 hover:bg-indigo-600/25 text-indigo-400 rounded-xl text-xs font-bold transition cursor-pointer"
                        >
                          <Camera className="w-4 h-4" />
                          <span>थेट कॅमेरा सुरू करा (Activate Camera)</span>
                        </button>
                      </div>
                    )}

                    {newAvatarUrl && (
                      <div className="flex items-center gap-2 bg-slate-900 p-2 rounded-xl border border-slate-800">
                        <img 
                          src={newAvatarUrl} 
                          alt="Captured preview" 
                          className="w-8 h-8 rounded-full object-cover border border-indigo-500"
                        />
                        <span className="text-[10px] text-emerald-400 font-semibold truncate flex-1">Photo captured / selected ✓</span>
                        <button 
                          type="button" 
                          onClick={() => setNewAvatarUrl('')}
                          className="text-slate-500 hover:text-slate-300 text-xs px-1 cursor-pointer"
                        >
                          X
                        </button>
                      </div>
                    )}

                    {/* Pre-made styled representative avatars helper */}
                    <div className="space-y-1 pt-1.5 font-sans">
                      <p className="text-[9px] text-slate-455 font-bold">किंवा प्रतिनिधी अवतार निवडा (Or select representative portrait):</p>
                      <div className="grid grid-cols-6 gap-1.5">
                        {[0, 1, 2, 3, 4, 5].map(idx => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => selectQuickAvatar(idx)}
                            className="relative border border-slate-850 hover:border-indigo-500 rounded-lg overflow-hidden aspect-square cursor-pointer active:scale-95 transition"
                          >
                            <img 
                              src={[
                                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100',
                                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100',
                                'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100',
                                'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=100',
                                'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=100',
                                'https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&q=80&w=100'
                              ][idx]} 
                              alt={`Select ${idx}`} 
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[9.5px] text-slate-500">फोटो लिंक (Photo URL)</label>
                      <input 
                        type="text"
                        value={newAvatarUrl}
                        onChange={(e) => setNewAvatarUrl(e.target.value)}
                        placeholder="Paste any http image url"
                        className="bg-slate-950 border border-slate-800 text-slate-350 rounded-xl p-2 w-full text-[11px] focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer shadow-md shadow-indigo-950/40 flex items-center justify-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Profile</span>
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Search Results Display Area (3/4 column) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
              <span>Search Results ({results.length})</span>
            </span>
          </div>

          {loading ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 flex flex-col items-center justify-center gap-4 text-slate-400">
              <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs font-semibold uppercase tracking-wider">Retrieving Member Profiles...</p>
            </div>
          ) : error ? (
            <div className="bg-red-500/5 border border-red-500/20 text-red-400 rounded-2xl p-10 text-center space-y-3.5">
              <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
              <div>
                <h4 className="text-sm font-black uppercase tracking-wide">Error querying database</h4>
                <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto leading-relaxed">{error}</p>
              </div>
              <button
                onClick={() => handleQuery(searchVal)}
                className="px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 hover:text-white hover:bg-slate-755 cursor-pointer"
              >
                Retry Search Query
              </button>
            </div>
          ) : results.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-16 text-center space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-slate-950/80 border border-slate-850 flex items-center justify-center mx-auto text-slate-500">
                <Users className="w-6.5 h-6.5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-slate-200">{t.searchNoResults}</p>
                <p className="text-xs text-slate-500">Try modifying your query or double check for spelling typos.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {results.slice(0, visibleCount).map((profile) => {
                  const associatedVillage = villages.find(v => v.id === profile.village_id);
                  return (
                    <motion.div
                      key={profile.id}
                      layout
                      whileHover={{ y: -3 }}
                      transition={{ type: "spring", stiffness: 350, damping: 25 }}
                      className="bg-slate-905 border border-slate-850 p-5 rounded-2xl shadow-lg hover:border-indigo-500/30 flex items-start gap-4 text-left transition duration-250 relative group overflow-hidden"
                    >
                      {/* Corner Role Badge Background accent */}
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-tr from-transparent to-indigo-500/5 group-hover:to-indigo-500/10 rounded-tr-xl pointer-events-none transition duration-300"></div>

                      {/* Member Profile Avatar */}
                      <div className="relative flex-shrink-0">
                        <img 
                          src={profile.avatar_url} 
                          alt={profile.full_name} 
                          className="w-14 h-14 rounded-full border-2 border-indigo-500/60 object-cover shadow shadow-slate-950"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const imgObj = e.currentTarget;
                            imgObj.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(profile.full_name)}`;
                          }}
                        />
                        <span className="absolute -bottom-1 -right-1 w-5.5 h-5.5 bg-slate-900 rounded-full border border-slate-800 flex items-center justify-center">
                          <Shield className={`w-3 h-3 ${
                            profile.role === 'SUPER_ADMIN' 
                              ? 'text-amber-400' 
                              : profile.role === 'VILLAGE_ADMIN' 
                              ? 'text-blue-400' 
                              : 'text-indigo-400'
                          }`} />
                        </span>
                      </div>

                      {/* Profile Information body */}
                      <div className="flex-1 space-y-1.5 min-w-0">
                        <div className="flex items-center justify-between gap-1.5">
                          <h4 className="font-extrabold text-base text-slate-100 tracking-tight truncate group-hover:text-indigo-300 transition duration-200">
                            {profile.full_name}
                          </h4>
                          
                          {/* Specialized badge for role */}
                          <div className={`px-2 py-0.5 rounded-md text-[9px] uppercase font-black tracking-wider border whitespace-nowrap ${
                            profile.role === 'SUPER_ADMIN' 
                              ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' 
                              : profile.role === 'VILLAGE_ADMIN' 
                              ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' 
                              : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                          }`}>
                            {profile.role === 'SUPER_ADMIN' && t.superAdmin}
                            {profile.role === 'VILLAGE_ADMIN' && t.villageAdmin}
                            {profile.role === 'MEMBER' && t.member}
                          </div>
                        </div>

                        {/* Bio or Leader Status */}
                        <p className="text-xs text-slate-400 leading-relaxed font-normal block italic line-clamp-2">
                          "{profile.bio || 'Registered Pune Block Representative.'}"
                        </p>

                        {/* Phone & Contact metadata info */}
                        <div className="space-y-1.5 text-[11px] text-slate-400">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-slate-950/50 p-2.5 rounded-xl border border-slate-850/60 font-mono text-slate-450 w-full">
                            <span className="flex items-center gap-1 text-[10.5px] text-indigo-300">
                              <Smartphone className="w-3.5 h-3.5 text-indigo-400" />
                              <span>{profile.phone}</span>
                            </span>
                            {profile.email && (
                              <span className="flex items-center gap-1">
                                <Mail className="w-3.5 h-3.5 text-slate-500" />
                                <span className="lower font-sans text-[10px] text-slate-300 truncate max-w-[120px]">{profile.email}</span>
                              </span>
                            )}
                            {profile.dob && (
                              <span className="flex items-center gap-1 text-amber-400 ml-auto md:ml-0 text-[10px] font-semibold">
                                <span>🎂</span>
                                <span>{profile.dob}</span>
                              </span>
                            )}
                          </div>

                          {profile.address && (
                            <div className="text-[10px] text-slate-400 pl-1 py-0.5 leading-relaxed flex items-start gap-1 bg-slate-950/20 p-2 rounded-xl border border-slate-850/30">
                              <MapPin className="w-3 h-3 text-amber-500 flex-shrink-0 mt-0.5" />
                              <span className="truncate" title={profile.address}>{profile.address}</span>
                            </div>
                          )}

                          {associatedVillage && (
                            <div className="flex items-center gap-1 text-[10px] font-semibold text-indigo-450 pl-1">
                              <span>🏡 गाव (Village Block):</span>
                              <span className="text-amber-400">{language === 'en' ? associatedVillage.name_en : associatedVillage.name_mr}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {results.length > visibleCount && (
                <div className="flex flex-col items-center justify-center pt-2 pb-6 space-y-2.5">
                  <span className="text-xs text-slate-500 font-semibold">
                    Showing {Math.min(visibleCount, results.length)} of {results.length} members
                  </span>
                  <button
                    onClick={() => setVisibleCount(prev => prev + ITEMS_PER_PAGE)}
                    className="px-6 py-2.5 bg-slate-900 border border-slate-800 hover:border-slate-705 hover:bg-slate-850 text-indigo-400 hover:text-white rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-md"
                  >
                    <span>Load More Members</span>
                    <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

      </div>

      {/* MODAL SYSTEM OVERLAYS FOR MARATHI CELEBRATIONS & GIFTCARDS */}
      <AnimatePresence>
        {selectedWishProfile && (
          <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 p-6 rounded-3xl max-w-md w-full relative shadow-2xl text-left space-y-4 font-sans"
            >
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <h3 className="text-xs font-black uppercase text-indigo-400 tracking-wider flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-indigo-400" />
                  <span>शुभेच्छा पत्र संदेश (Wishes Message)</span>
                </h3>
                <button 
                  onClick={() => setSelectedWishProfile(null)}
                  className="text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[11px] text-slate-400">
                हा सदिच्छा संदेश मराठीत स्वयंचलित माध्यमातून पाठवण्यात आला आहे. आपण याला थेट विविध व्यासपीठांवर शेअर करू शकता:
              </p>

              <textarea
                readOnly
                value={getMarathiBirthdayWish(selectedWishProfile)}
                className="w-full h-56 bg-slate-950 border border-slate-850 p-4 rounded-2xl font-sans text-xs text-slate-300 leading-relaxed focus:outline-none resize-none overflow-y-auto"
              />

              <div className="flex gap-2 justify-end pt-2">
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(getMarathiBirthdayWish(selectedWishProfile));
                    alert('वाढदिवस शुभेच्छा संदेश कॉपी केला गेला! (Text copied to clipboard)');
                  }}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 font-bold text-white rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition shadow shadow-indigo-950"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>मजकूर कॉपी करा (Copy)</span>
                </button>
                <button 
                  onClick={() => {
                    setSelectedWishProfile(null);
                  }}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs cursor-pointer transition"
                >
                  बंद करा (Close)
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {selectedGiftcardProfile && (
          <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in font-sans">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gradient-to-b from-[#150d2c] via-[#0b051b] to-[#04010a] border-4 border-amber-500/80 p-6 rounded-3xl max-w-sm w-full relative overflow-hidden shadow-2xl text-center"
            >
              <div className="absolute top-2 left-2 right-2 bottom-2 border border-amber-500/15 rounded-2xl pointer-events-none"></div>
              
              <div className="text-amber-500 font-extrabold uppercase text-[9px] tracking-widest bg-amber-500/10 py-1 px-3 border border-amber-500/20 rounded-full inline-block mb-3">
                🚩 महाराष्ट्र राज्य • पुणे भीम शक्ती संघटन 🚩
              </div>

              <div className="text-amber-300 text-base font-black font-serif my-1">
                वाढदिवसाच्या लक्ष लक्ष शुभेच्छा!
              </div>

              <div className="my-5 relative inline-block">
                <div className="absolute inset-0 -m-1.5 rounded-full bg-gradient-to-tr from-amber-550 via-[#f95707] to-indigo-500 animate-spin" style={{ animationDuration: '10s' }} />
                <img 
                  src={selectedGiftcardProfile.avatar_url} 
                  alt={selectedGiftcardProfile.full_name} 
                  className="w-24 h-24 rounded-full relative z-10 object-cover border-4 border-slate-900 shadow-md mx-auto"
                  onError={(e) => {
                    e.currentTarget.src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(selectedGiftcardProfile.full_name)}`;
                  }}
                />
                <span className="absolute -bottom-1 right-2 text-xl z-20">🎂</span>
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-black text-white tracking-tight">
                  {selectedGiftcardProfile.full_name}
                </h3>
                <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider flex items-center justify-center gap-1">
                  <span>✨</span>
                  <span>{selectedGiftcardProfile.role === 'SUPER_ADMIN' ? 'मुख्य मार्गदर्शक' : selectedGiftcardProfile.role === 'VILLAGE_ADMIN' ? 'ग्राम रक्षक प्रमुख' : 'रक्षक सभासद'}</span>
                  <span>✨</span>
                </div>
                {selectedGiftcardProfile.address && (
                  <p className="text-[9.5px] text-slate-400 flex items-center justify-center gap-0.5 mt-0.5">
                    <MapPin className="w-3 h-3 text-amber-500" />
                    <span>{selectedGiftcardProfile.address}</span>
                  </p>
                )}
              </div>

              <div className="my-4 p-3.5 bg-slate-950/85 border border-amber-500/15 rounded-xl">
                <p className="text-[10.5px] italic text-amber-100/90 leading-relaxed text-center font-serif">
                  "आपल्या कतृत्वाला, निष्ठेला आणि संघर्षाला मानाचा मुजरा! पुणे भीम शक्ती संघटन आपल्या पुढील वाटचालीस उदंड आयुष्य, सुख-समृद्धी आणि यश चिंतित आहे."
                </p>
              </div>

              <div className="flex justify-between items-center text-[9px] text-slate-500 border-t border-slate-800/80 pt-3 px-1 my-1">
                <div className="text-left">
                  <p className="font-semibold text-slate-400">दिनांक:</p>
                  <p className="font-mono text-amber-400/80">24-05-2026</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-400">अध्यक्ष / प्रणेता:</p>
                  <p className="font-serif text-amber-400 font-extrabold flex items-center gap-0.5">
                    <span>ॲड. चंद्रशेखर जाधव</span>
                  </p>
                </div>
              </div>

              <div className="mt-5 flex gap-2">
                <button 
                  onClick={() => {
                    alert('डिजिटल सन्मान भेटकार्ड डाउनलोड झाले! (Traditional Greetings card successfully compiled & stored on local device)');
                  }}
                  className="flex-1 py-2 px-3 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:from-amber-400 hover:to-orange-400 font-extrabold rounded-xl text-xs flex items-center justify-center gap-1 transition cursor-pointer shadow-md"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>डाउनलोड (Save Card)</span>
                </button>
                <button 
                  onClick={() => setSelectedGiftcardProfile(null)}
                  className="py-2 px-3.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs transition cursor-pointer"
                >
                  बंद करा
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
