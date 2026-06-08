export type Tag = {
  id: number;
  name: string;
  slug: string;
};

export type Company = {
  id: number;
  name: string;
  slug: string;
};

export type Hint = {
  id: number;
  content: string;
  order: number;
};

export type Solution = {
  id: number;
  content: string;
  is_official: boolean;
};

export type TestCase = {
  id: number;
  input_data: string;
  expected_output: string;
  is_hidden: boolean;
};

export type QuestionListItem = {
  id: number;
  title: string;
  slug: string;
  difficulty: string;
  question_type: string;
  is_premium: boolean;
  tags: Tag[];
  companies: Company[];
  created_at: string;
};

export type QuestionDetail = {
  id: number;
  title: string;
  slug: string;
  statement: string;
  difficulty: string;
  question_type: string;
  is_premium: boolean;
  starter_code: string;
  expected_output: string;
  tags: Tag[];
  companies: Company[];
  hints: Hint[];
  solutions: Solution[];
  test_cases: TestCase[];
  created_at: string;
};

export type Attempt = {
  id: number;
  question: number;
  question_title: string;
  code: string;
  language: string;
  status: string;
  score: number;
  total_tests: number;
  submitted_at: string;
};

export type SavedQuestion = {
  id: number;
  question: QuestionListItem;
  saved_at: string;
};

export type ProgressData = {
  total_attempts: number;
  completed_questions: number;
  saved_questions: number;
  recent_attempts: Attempt[];
};
