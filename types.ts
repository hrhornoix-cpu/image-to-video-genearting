
export type AppView = 'dashboard' | 'chat' | 'image' | 'video' | 'live';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
}

export interface GeneratedVideo {
  id: string;
  url: string;
  prompt: string;
  status: 'pending' | 'completed' | 'failed';
}
