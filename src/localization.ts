export interface Dictionary {
  appName: string;
  tagline: string;
  feed: string;
  notices: string;
  events: string;
  educationJobs: string;
  villages: string;
  profile: string;
  role: string;
  loginAs: string;
  superAdmin: string;
  villageAdmin: string;
  member: string;
  changeRole: string;
  selectLanguage: string;
  createPost: string;
  writePostPlaceholderEn: string;
  writePostPlaceholderMr: string;
  imageOrVideoUrl: string;
  isUrgent: string;
  isPinned: string;
  postType: string;
  publish: string;
  cancel: string;
  searchPlaceholder: string;
  filterAll: string;
  filterAnnouncements: string;
  filterNotices: string;
  filterEvents: string;
  filterEducationJobs: string;
  doubleTapLike: string;
  comments: string;
  addComment: string;
  noPostsYet: string;
  unauthorized: string;
  villageLabel: string;
  allVillages: string;
  membersCount: string;
  activeAdmins: string;
  applyNow: string;
  rsvpNow: string;
  rsvpd: string;
  downloadStatus: string;
  saveGallery: string;
  phoneLabel: string;
  bioLabel: string;
  saveProfile: string;
  editProfile: string;
  urgentLabel: string;
  pinnedLabel: string;
  searchMembers: string;
  searchMembersPlaceholder: string;
  searchHeading: string;
  searchSubheading: string;
  searchNoResults: string;
  searchDatabaseStatus: string;
  searchDatabaseConnected: string;
  searchDatabaseOffline: string;
  searchDatabaseGuidance: string;
  searchLocalDataFallback: string;
}

export const translations: Record<'en' | 'mr', Dictionary> = {
  en: {
    appName: "Pune Bhim Shakti Sanghatan",
    tagline: "Unity • Equality • Progress — Empowering our community groups in Pune",
    feed: "Community Feed",
    notices: "Notices",
    events: "Events",
    educationJobs: "Education & Jobs",
    villages: "Villages",
    profile: "My Profile",
    role: "User Role",
    loginAs: "Test Role Selector",
    superAdmin: "Super Admin",
    villageAdmin: "Village Admin",
    member: "Member",
    changeRole: "Change test role to simulate access policies",
    selectLanguage: "मराठी",
    createPost: "Create Post",
    writePostPlaceholderEn: "Write post in English...",
    writePostPlaceholderMr: "मराठीत पोस्ट लिहा (Write post in Marathi)...",
    imageOrVideoUrl: "Paste Media Image URL (or drag & drop simulator)",
    isUrgent: "Mark as Urgent Notification",
    isPinned: "Pin to Top (Admin Option)",
    postType: "Category",
    publish: "Publish Post",
    cancel: "Cancel",
    searchPlaceholder: "Search posts, notices, or events...",
    filterAll: "All Posts",
    filterAnnouncements: "Announcements",
    filterNotices: "Notices Only",
    filterEvents: "Events Only",
    filterEducationJobs: "Education & Careers",
    doubleTapLike: "Double-tap to like post",
    comments: "Comments",
    addComment: "Write a public comment...",
    noPostsYet: "No updates found for this category.",
    unauthorized: "Access Restricted",
    villageLabel: "Village Group",
    allVillages: "All Villages",
    membersCount: "Members",
    activeAdmins: "Village Admin",
    applyNow: "Apply Now",
    rsvpNow: "RSVP Now",
    rsvpd: "✓ You have RSVP'd",
    downloadStatus: "Downloading to gallery...",
    saveGallery: "Download Media File",
    phoneLabel: "Phone Number",
    bioLabel: "Short Bio",
    saveProfile: "Save Changes",
    editProfile: "Edit Profile Info",
    urgentLabel: "URGENT",
    pinnedLabel: "PINNED",
    searchMembers: "Search Members",
    searchMembersPlaceholder: "Enter full name of member...",
    searchHeading: "Sanghatan Member Directory",
    searchSubheading: "Search and connect with registered members and leaders in Pune",
    searchNoResults: "No members found matching that name.",
    searchDatabaseStatus: "Database Connection",
    searchDatabaseConnected: "Connected to Supabase 'profiles' table",
    searchDatabaseOffline: "Simulated Mode (Supabase not configured in .env)",
    searchDatabaseGuidance: "Setup Supabase Database Schema",
    searchLocalDataFallback: "Searching local mock profiles list. Customize the credentials in setting to activate real queries.",
  },
  mr: {
    appName: "पुणे भीम शक्ती संघटन",
    tagline: "एकता • समता • प्रगती — जिल्ह्यातील गावांसाठी एक सशक्त डिजिटल विचारमंच",
    feed: "समुदाय फीड",
    notices: "महत्त्वाच्या सूचना",
    events: "नजीकचे कार्यक्रम",
    educationJobs: "शिक्षण आणि नोकरी",
    villages: "स्थानिक गावे",
    profile: "माझी प्रोफाइल",
    role: "वापरकर्ता भूमिका",
    loginAs: "चाचणी भूमिका निवडा",
    superAdmin: "सुपर ॲडमिन",
    villageAdmin: "ग्राम ॲडमिन",
    member: "सामान्य सदस्य",
    changeRole: "सुरक्षा धोरणांची पडताळणी करण्यासाठी भूमिका बदला",
    selectLanguage: "English",
    createPost: "नवीन पोस्ट तयार करा",
    writePostPlaceholderEn: "इंग्रजीत मजकूर लिहा (Write in English)...",
    writePostPlaceholderMr: "मराठीत मजकूर लिहा...",
    imageOrVideoUrl: "मीडिया इमेज URL पेस्ट करा",
    isUrgent: "तातडीची सूचना म्हणून चिन्हांकित करा",
    isPinned: "वर पिन करा (ॲडमिन पर्याय)",
    postType: "श्रेणी",
    publish: "प्रकाशित करा",
    cancel: "रद्द करा",
    searchPlaceholder: "पोस्ट, नोकऱ्या किंवा कार्यक्रम शोधा...",
    filterAll: "सर्व पोस्ट",
    filterAnnouncements: "घोषणा",
    filterNotices: "फक्त सूचना",
    filterEvents: "फक्त कार्यक्रम",
    filterEducationJobs: "शिक्षण व करिअर",
    doubleTapLike: "पसंत करण्यासाठी दोनदा टॅप करा",
    comments: "प्रतिक्रिया",
    addComment: "सार्वजनिक टिप्पणी लिहा...",
    noPostsYet: "या श्रेणीसाठी कोणतीही पोस्ट आढळली नाही.",
    unauthorized: "प्रवेश प्रतिबंधित",
    villageLabel: "स्थानिक गाव",
    allVillages: "सर्व गावे",
    membersCount: "एकूण सदस्य",
    activeAdmins: "ग्राम प्रमुख",
    applyNow: "आता अर्ज करा",
    rsvpNow: "सहभागी व्हा (RSVP)",
    rsvpd: "✓ सहभाग निश्चित",
    downloadStatus: "गॅलरीमध्ये डाउनलोड होत आहे...",
    saveGallery: "मीडिया सेव्ह करा",
    phoneLabel: "मोबाईल नंबर",
    bioLabel: "थोडक्यात माहिती",
    saveProfile: "बदल साठवा",
    editProfile: "माहिती सुधारा",
    urgentLabel: "तातडीचे",
    pinnedLabel: "पिन केलेले",
    searchMembers: "सदस्य शोध",
    searchMembersPlaceholder: "सदस्याचे पूर्णनाव प्रविष्ट करा...",
    searchHeading: "संघटन सदस्य संचयनिका",
    searchSubheading: "पुण्यातील नोंदणीकृत सदस्य आणि राष्ट्रीय नेत्यांचा शोध घ्या आणि संपर्क साधा",
    searchNoResults: "या नावाशी जुळणारा कोणताही सदस्य आढळला नाही.",
    searchDatabaseStatus: "डेटाबेस जोडणी",
    searchDatabaseConnected: "सुपाबेस 'profiles' टेबलशी जोडलेले आहे",
    searchDatabaseOffline: "सिम्युलेटेड मोड (सुपाबेस .env फाईल मध्ये सेट केलेले नाही)",
    searchDatabaseGuidance: "सुपाबेस डेटाबेस स्कीमा कसा सेट करावा?",
    searchLocalDataFallback: "स्थानिक सिम्युलेटेड सदस्य यादी शोधत आहे. सुपाबेस मध्ये खरी जोडणी करण्यासाठी पर्यावरण व्हेरिएबल्स भरा.",
  }
};
