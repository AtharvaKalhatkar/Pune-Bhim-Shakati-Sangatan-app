export type UserRole = 'SUPER_ADMIN' | 'VILLAGE_ADMIN' | 'MEMBER';

export interface RegisteredUser {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  password: string;
  role: UserRole;
  avatar_url: string;
  village_id?: string;
  bio?: string;
}

export type PostType = 'announcement' | 'notice' | 'event' | 'community' | 'education_job';

export interface UserProfile {
  id: string;
  full_name: string;
  role: UserRole;
  avatar_url: string;
  phone: string;
  email?: string;
  dob?: string;
  address?: string;
  bio?: string;
  village_id?: string; // assigned village for Village Admin or residence of Member
}

export interface Village {
  id: string;
  name_en: string;
  name_mr: string;
  member_count: number;
  admin_name?: string;
}

export interface Post {
  id: string;
  village_id: string; // 'global' for global posts, or specific village_id
  author_id: string;
  body: string;
  body_mr: string; // Marathi version of standard posts
  media_urls: string[];
  media_type?: 'image' | 'video';
  post_type: PostType;
  is_pinned: boolean;
  is_urgent: boolean;
  created_at: string;
  // Related fields populated in UI
  author_name?: string;
  author_avatar?: string;
  author_role?: UserRole;
  likes_count: number;
  comments_count: number;
  // Specific parameters for events, jobs, notices to make specialized feeds stunning
  event_date?: string;
  event_location?: string;
  job_salary?: string;
  job_company?: string;
  job_qualification?: string;
  notice_authority?: string;
}

export interface Comment {
  id: string;
  post_id: string;
  author_id: string;
  author_name: string;
  author_avatar: string;
  author_role: UserRole;
  body: string;
  created_at: string;
}

export interface Reaction {
  id: string;
  post_id: string;
  user_id: string;
}

export interface PollOption {
  id: string;
  text_en: string;
  text_mr: string;
  votes: number;
}

export interface Poll {
  id: string;
  question_en: string;
  question_mr: string;
  options: PollOption[];
  is_active: boolean;
  created_at: string;
}

export interface ChatRoom {
  id: string;
  name_en: string;
  name_mr: string;
  desc_en: string;
  desc_mr: string;
  village_id: string; // 'all' or specific village ID
  created_at: string;
  created_by?: string;
  is_private?: boolean;
}

export interface ChatMessage {
  id: string;
  sender_id?: string; // unique ID of the sender
  sender_name: string;
  sender_avatar: string;
  sender_role: UserRole;
  text: string;
  created_at: string;
  is_official?: boolean;
  village_id?: string; // village id or 'all' or room id
  recipient_id?: string; // user id for direct message
  media_url?: string;
  media_type?: 'image' | 'video' | 'file';
  file_name?: string;
}
