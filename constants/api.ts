import Constants from 'expo-constants';

export const API_BASE_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || process.env.EXPO_PUBLIC_BACKEND_URL || 'https://jobmatch-kg.preview.emergentagent.com';

export const API_ENDPOINTS = {
  // Auth
  REGISTER: '/api/auth/register',
  LOGIN: '/api/auth/login',
  ME: '/api/auth/me',
  
  // Projects
  PROJECTS: '/api/projects',
  MY_PROJECTS: '/api/projects/my/client',
  
  // Bids
  BIDS: '/api/bids',
  MY_BIDS: '/api/bids/my/freelancer',
  
  // Messages
  SEND_MESSAGE: '/api/messages/send',
  CONVERSATIONS: '/api/conversations',
  
  // Reviews
  REVIEWS: '/api/reviews',
  
  // AI
  AI_GENERATE: '/api/ai/generate-description',
  AI_RECOMMEND: '/api/ai/recommend-projects',
};

export const CATEGORIES = [
  'Веб-разработка',
  'Мобильная разработка',
  'Дизайн',
  'Копирайтинг',
  'Маркетинг',
  'Перевод',
  'Бухгалтерия',
  'Юридические услуги',
  'Другое',
];