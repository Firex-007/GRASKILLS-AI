
export interface Task {
  id: string;
  title: string;
  description: string;
  estimatedHours: number;
  completed: boolean;
}

export interface Week {
  weekNumber: number;
  title: string;
  tasks: Task[];
}

export interface Roadmap {
  id: string;
  skillName: string;
  description: string;
  weeks: Week[];
  createdAt: number;
  lastAccessed: number;
  analytics?: SkillAnalytics;
}

export interface SkillAnalytics {
  complexityDistribution: { label: string; value: number }[];
  learningVelocity: { week: number; intensity: number }[];
  relatedThemes: { title: string; relevance: number }[];
}

export interface UserStats {
  totalHours: number;
  completedTasks: number;
  streak: number;
  lastActive: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
