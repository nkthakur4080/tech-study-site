import api from "../../lib/api";
import type {
  Attempt,
  ProgressData,
  QuestionDetail,
  QuestionListItem,
  SavedQuestion,
} from "../../types/question";

type QuestionListParams = {
  difficulty?: string;
  search?: string;
};

type SubmitAttemptPayload = {
  code: string;
  language: string;
  status: string;
  score: number;
  total_tests: number;
};

export const fetchQuestions = async (params: QuestionListParams) => {
  const response = await api.get<QuestionListItem[]>("/questions/", { params });
  return response.data;
};

export const fetchQuestionDetail = async (slug: string) => {
  const response = await api.get<QuestionDetail>(`/questions/${slug}/`);
  return response.data;
};

export const submitAttempt = async (slug: string, payload: SubmitAttemptPayload) => {
  const response = await api.post<Attempt>(`/questions/${slug}/submit/`, payload);
  return response.data;
};

export const fetchAttempts = async (slug: string) => {
  const response = await api.get<Attempt[]>(`/questions/${slug}/attempts/`);
  return response.data;
};

export const toggleSaveQuestion = async (slug: string) => {
  const response = await api.post<{ saved: boolean }>(`/questions/${slug}/save/`);
  return response.data;
};

export const fetchSavedQuestions = async () => {
  const response = await api.get<SavedQuestion[]>("/me/saved-questions/");
  return response.data;
};

export const fetchProgress = async () => {
  const response = await api.get<ProgressData>("/me/progress/");
  return response.data;
};

export const createCheckoutSession = async () => {
  const response = await api.post<{ checkout_url: string }>("/billing/create-checkout-session/");
  return response.data;
};