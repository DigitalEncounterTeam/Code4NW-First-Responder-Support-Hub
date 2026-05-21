
import { Question, Resource, UrgencyLevel, UrgencyResponse } from './types';

export const ASSESSMENT_QUESTIONS: Question[] = [
  {
    id: 1,
    category: 'Emotional State',
    text: "Over the last 2 weeks, how often have you felt overwhelmed by the events of your shifts?",
    options: [
      { label: 'Not at all', value: 0 },
      { label: 'Several days', value: 1 },
      { label: 'More than half the days', value: 2 },
      { label: 'Nearly every day', value: 3 }
    ]
  },
  {
    id: 2,
    category: 'Safety',
    text: "Are you experiencing thoughts of harming yourself or others?",
    options: [
      { label: 'Never', value: 0 },
      { label: 'Rarely', value: 5, critical: true },
      { label: 'Sometimes', value: 10, critical: true },
      { label: 'Frequently', value: 15, critical: true }
    ]
  },
  {
    id: 3,
    category: 'Sleep & Physical',
    text: "How much has your sleep been affected by 'replaying' scenes from work?",
    options: [
      { label: 'Not at all', value: 0 },
      { label: 'A little', value: 1 },
      { label: 'Moderately', value: 2 },
      { label: 'Severely', value: 3 }
    ]
  },
  {
    id: 4,
    category: 'Relational',
    text: "Do you find yourself withdrawing from family or friends to avoid talking about work?",
    options: [
      { label: 'Not at all', value: 0 },
      { label: 'Occasionally', value: 1 },
      { label: 'Often', value: 2 },
      { label: 'Always', value: 3 }
    ]
  },
  {
    id: 5,
    category: 'Substance Use',
    text: "Have you increased your use of alcohol or other substances to 'numb out' after a shift?",
    options: [
      { label: 'No', value: 0 },
      { label: 'Slightly', value: 2 },
      { label: 'Significantly', value: 4 },
      { label: 'Yes, it feels out of control', value: 6, critical: true }
    ]
  },
  {
    id: 6,
    category: 'Duty Focus',
    text: "How difficult is it to concentrate or stay alert during critical tasks?",
    options: [
      { label: 'Not difficult', value: 0 },
      { label: 'Somewhat difficult', value: 1 },
      { label: 'Very difficult', value: 2 },
      { label: 'Extremely difficult', value: 3 }
    ]
  }
];

export const EMERGENCY_RESOURCES: Resource[] = [
  {
    name: "988 Suicide & Crisis Lifeline",
    phone: "988",
    description: "24/7, free and confidential support for people in distress.",
    type: 'global'
  },
  {
    name: "Crisis Text Line",
    phone: "Text BADGE to 741741",
    description: "Free, 24/7 crisis counseling for first responders.",
    type: 'responder-specific'
  },
  {
    name: "Safe Call Now",
    phone: "206-459-3020",
    description: "Confidential, comprehensive, 24-hour crisis referral service for all public safety employees, all emergency services personnel and their family members.",
    type: 'responder-specific'
  },
  {
    name: "Firefighter Behavioral Health Alliance",
    phone: "847-209-8881",
    description: "Support specifically for firefighters and EMS regarding behavioral health.",
    type: 'responder-specific'
  }
];

export const DEFAULT_URGENCY_RESPONSES: UrgencyResponse[] = [
  {
    urgency: 'STABLE',
    minScore: 0,
    message: "Your current levels appear manageable, but continue monitoring your well-being.",
    recommendedAction: "Maintain your current self-care routine and check in again in a few weeks."
  },
  {
    urgency: 'MODERATE',
    minScore: 8,
    message: "Your stress levels are elevated. Consider a check-in with a peer support member or therapist.",
    recommendedAction: "Reach out to a trusted peer or use the Crisis Text Line for a low-pressure conversation.",
    resourceName: "Crisis Text Line"
  },
  {
    urgency: 'HIGH',
    minScore: 15,
    message: "You are experiencing significant distress. Speaking with a professional soon is highly advised.",
    recommendedAction: "Contact a specialized first responder support service today.",
    resourceName: "Safe Call Now"
  },
  {
    urgency: 'CRITICAL',
    minScore: 20,
    message: "Immediate outreach to a crisis resource or counselor is strongly recommended.",
    recommendedAction: "Please call a crisis line immediately for confidential support.",
    resourceName: "988 Suicide & Crisis Lifeline"
  }
];

export const DEFAULT_CONFIG = {
  appName: "FirstResponder Support Hub",
  appDescription: "A specialized mental health self-assessment tool designed for first responders to evaluate their well-being and find immediate, actionable resources.",
  adminPin: "1234",
  aiEnabled: true,
  aiSystemPrompt: `
    As a specialized mental health peer support consultant for first responders (police, fire, EMS), 
    provide a compassionate, brief, and actionable assessment based on the following self-reported data:

    Instructions:
    1. Acknowledge the weight of their service.
    2. Provide 3 immediate, practical "Right Now" actions they can take to regulate their nervous system.
    3. Recommend the appropriate level of professional care based on the urgency status.
    4. Keep the tone professional, supportive, and non-judgmental.
    5. Avoid medical diagnosis; focus on wellness and support.
    
    Format the response in clean Markdown.
  `,
  assessmentCount: 0
};
