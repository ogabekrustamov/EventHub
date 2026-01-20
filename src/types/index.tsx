export type UserRole = 'event_maker' | 'participant';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  created_at: string;
  profile_image_url?: string;
}

export interface FormField {
  id: string;
  type: 'text' | 'email' | 'phone' | 'number' | 'textarea' | 'checkbox-multiple' | 'checkbox-single' | 'telegram' | 'file';
  label: string;
  required?: boolean;
  options?: string[];
}

export interface Event {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  time: string;
  location: string;
  latitude?: number;
  longitude?: number;
  organizer_name: string;
  organizer_id: string;
  organizer_profile_image?: string;
  partners: string[];
  price: number;
  is_free: boolean;
  max_participants?: number;
  participant_count: number;
  created_at: string;
  image_url?: string;
  status?: 'draft' | 'published';
  registration_fields?: FormField[];
}

export interface EventRegistration {
  id: string;
  event_id: string;
  user_id: string;
  registered_at: string;
  form_data?: Record<string, any>;
}

export const EVENT_CATEGORIES = [
  'IT & Technology',
  'Biology',
  'Physics',
  'Chemistry',
  'Mathematics',
  'Business & Entrepreneurship',
  'Design & Art',
  'Medicine',
  'Engineering',
  'Other'
];
