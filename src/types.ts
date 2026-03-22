export interface Thread {
  id: number;
  title: string;
  created_at: string;
}

export interface Message {
  id: number;
  thread_id: number;
  role: 'user' | 'assistant' | 'system';
  content: string;
  created_at: string;
}

export interface Book {
  id: number;
  title: string;
  description: string;
  cover_image?: string;
  created_at: string;
}

export interface Chapter {
  id: number;
  book_id?: number;
  title: string;
  content: string;
  event_date: string;
  status: 'draft' | 'final';
  created_at: string;
  updated_at: string;
}

export interface ORModel {
  id: string;
  name: string;
  description?: string;
  pricing?: {
    prompt: string;
    completion: string;
    request: string;
    image: string;
  };
  context_length?: number;
}
