export type NavigationTab = 
  | 'overview' 
  | 'syllabus'
  | 'curriculum' 
  | 'components'
  | 'mentor'
  | 'research'
  | 'calculator' 
  | 'workbench' 
  | 'books'
  | 'mcq'
  | 'paidcourse';

export type UserLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';

export interface UserProgress {
  completedLessons: string[];
  lessonProgress: Record<string, number>; // lessonId -> percentage 0-100
  bookBookmarks: Record<string, number[]>; // bookId -> page numbers
  bookNotes: Record<string, { id: string; page: number; text: string; date: string; quote?: string }[]>;
  bookLastRead: Record<string, number>; // bookId -> page
  masteryScores: Record<string, number>; // topic/skill -> score 0-100
}

export type AIProviderId = 
  | 'gemini' 
  | 'anthropic' 
  | 'deepseek' 
  | 'openrouter' 
  | 'nvidia' 
  | 'glm' 
  | 'huggingface' 
  | 'openai' 
  | 'local';

export type AIProviderStatus = 
  | 'CONFIGURED' 
  | 'NOT_CONFIGURED' 
  | 'CONNECTION_FAILED' 
  | 'READY' 
  | 'DISABLED';

export interface ProviderHealthInfo {
  id: string;
  name: string;
  category: 'primary' | 'optional' | 'builtin';
  status: AIProviderStatus;
  diagnostic: string;
  model?: string;
  isDefault?: boolean;
}

export interface AIProviderConfig {
  provider: AIProviderId | string;
  apiKey?: string;
  model?: string;
  temperature?: number;
}
