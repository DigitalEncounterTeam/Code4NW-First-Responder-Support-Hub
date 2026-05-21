
import { ASSESSMENT_QUESTIONS, EMERGENCY_RESOURCES, DEFAULT_URGENCY_RESPONSES, DEFAULT_CONFIG } from '../constants';
import { Question, Resource, UrgencyResponse, AppConfig } from '../types';

const QUESTIONS_KEY = 'fr_support_questions';
const RESOURCES_KEY = 'fr_support_resources';
const RESPONSES_KEY = 'fr_support_responses';
const CONFIG_KEY = 'fr_support_config';

export const storageService = {
  getQuestions: (): Question[] => {
    const saved = localStorage.getItem(QUESTIONS_KEY);
    return saved ? JSON.parse(saved) : ASSESSMENT_QUESTIONS;
  },
  saveQuestions: (questions: Question[]) => {
    localStorage.setItem(QUESTIONS_KEY, JSON.stringify(questions));
  },
  getResources: (): Resource[] => {
    const saved = localStorage.getItem(RESOURCES_KEY);
    return saved ? JSON.parse(saved) : EMERGENCY_RESOURCES;
  },
  saveResources: (resources: Resource[]) => {
    localStorage.setItem(RESOURCES_KEY, JSON.stringify(resources));
  },
  getUrgencyResponses: (): UrgencyResponse[] => {
    const saved = localStorage.getItem(RESPONSES_KEY);
    if (!saved) return DEFAULT_URGENCY_RESPONSES;
    try {
      const parsed = JSON.parse(saved) as UrgencyResponse[];
      // Migrate old data if minScore is missing
      return parsed.map(resp => {
        if (resp.minScore !== undefined) return resp;
        const fallback = DEFAULT_URGENCY_RESPONSES.find(d => d.urgency === resp.urgency);
        return { ...resp, minScore: fallback?.minScore || 0 };
      });
    } catch (e) {
      console.error("Error/parsing responses from storage", e);
      return DEFAULT_URGENCY_RESPONSES;
    }
  },
  saveUrgencyResponses: (responses: UrgencyResponse[]) => {
    localStorage.setItem(RESPONSES_KEY, JSON.stringify(responses));
  },
  getConfig: (): AppConfig => {
    const saved = localStorage.getItem(CONFIG_KEY);
    if (!saved) return DEFAULT_CONFIG;
    try {
      const parsed = JSON.parse(saved);
      // Merge with defaults to ensure new fields (like adminPin) exist even if old data is present
      return { ...DEFAULT_CONFIG, ...parsed };
    } catch (e) {
      console.error("Error parsing config from storage", e);
      return DEFAULT_CONFIG;
    }
  },
  saveConfig: (config: AppConfig) => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  },
  incrementAssessmentCount: () => {
    const config = storageService.getConfig();
    config.assessmentCount += 1;
    storageService.saveConfig(config);
  },
  resetAll: () => {
    localStorage.removeItem(QUESTIONS_KEY);
    localStorage.removeItem(RESOURCES_KEY);
    localStorage.removeItem(RESPONSES_KEY);
    localStorage.removeItem(CONFIG_KEY);
  }
};
