import { Village, Post, Comment } from './types';

export const INITIAL_VILLAGES: Village[] = [
  { id: 'all', name_en: 'All Villages', name_mr: 'सर्व गावे', member_count: 5824, admin_name: 'Super Admin Council' },
  { id: 'v1', name_en: 'Wagholi', name_mr: 'वाघोली', member_count: 1420, admin_name: 'Rahul Kamble' },
  { id: 'v2', name_en: 'Kharadi', name_mr: 'खराडी', member_count: 1150, admin_name: 'Sunita Thorat' },
  { id: 'v3', name_en: 'Hadapsar', name_mr: 'हडपसर', member_count: 1680, admin_name: 'Vijay Sonawane' },
  { id: 'v4', name_en: 'Hinjawadi', name_mr: 'हिंजवडी', member_count: 850, admin_name: 'Aniket Athavale' },
  { id: 'v5', name_en: 'Kothrud', name_mr: 'कोथरूड', member_count: 724, admin_name: 'Siddharth Bansode' }
];

export const INITIAL_POSTS: Post[] = [];

export const INITIAL_COMMENTS: Comment[] = [];

export const INITIAL_POLLS: any[] = [];

export const INITIAL_CHAT_MESSAGES: any[] = [];

