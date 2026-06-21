export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  ministries: string[];
  role: 'member' | 'leader' | 'pastor' | 'elder' | 'admin';
  joinedDate: string;
}

export interface Ministry {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  leader: string;
  meetingDay: string;
  meetingTime: string;
  memberCount: number;
  category: 'worship' | 'children' | 'tech' | 'prayer' | 'leadership' | 'outreach';
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  ministryId?: string;
  isRecurring: boolean;
  type: 'service' | 'meeting' | 'outreach' | 'social' | 'training';
  attendees?: number;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  author: string;
  date: string;
  ministryId?: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  imageUrl?: string;
}

export interface PrayerRequest {
  id: string;
  author: string;
  authorId: string;
  request: string;
  date: string;
  isAnonymous: boolean;
  category: 'healing' | 'family' | 'financial' | 'spiritual' | 'general';
  prayerCount: number;
  isPraying?: boolean;
}

export interface Sermon {
  id: string;
  title: string;
  pastor: string;
  date: string;
  scripture: string;
  audioUrl?: string;
  videoUrl?: string;
  notes?: string;
  series?: string;
}

export interface MinistryMember {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  email?: string;
  phone?: string;
}

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Ministries: undefined;
  Events: undefined;
  Prayer: undefined;
  Profile: undefined;
};

export type MinistriesStackParamList = {
  MinistriesList: undefined;
  MinistryDetail: { ministryId: string };
  MinistryMembers: { ministryId: string };
};
