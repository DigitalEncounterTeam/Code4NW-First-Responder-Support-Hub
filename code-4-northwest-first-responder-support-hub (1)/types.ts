
export type UrgencyLevel = string;

export interface Question {
  id: number;
  text: string;
  category: string;
  options: {
    label: string;
    value: number;
    critical?: boolean;
  }[];
}

export interface AssessmentResult {
  score: number;
  urgency: UrgencyLevel;
  timestamp: string;
  answers: Record<number, number>;
  aiSummary?: string;
}

export interface Resource {
  name: string;
  phone: string;
  description: string;
  type: 'global' | 'responder-specific';
}

export interface UrgencyResponse {
  urgency: UrgencyLevel;
  minScore: number;
  message: string;
  recommendedAction: string;
  resourceName?: string; // Link to a specific resource
}

export interface AppConfig {
  appName: string;
  appDescription: string;
  adminPin: string;
  aiEnabled: boolean;
  aiSystemPrompt: string;
  assessmentCount: number;
}
