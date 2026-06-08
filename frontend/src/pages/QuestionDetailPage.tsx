import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import { Link, useParams } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import {
  fetchAttempts,
  fetchQuestionDetail,
  submitAttempt,
  toggleSaveQuestion,
} from "../features/questions/questionsApi";
import type { Attempt, QuestionDetail } from "../types/question";

type RunResult = {
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
  error?: string;
};

function QuestionDetailPage() {
  const { slug } = useParams();
  const [question, setQuestion] = useState<QuestionDetail | null>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [runResults, setRunResults] = useState<RunResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeInfoTab, setActiveInfoTab] = useState<"solutions" | "testCases">("solutions");

  useEffect(() => {
    if (!slug) {
      setError("Question not found");
      setLoading(false);
      return;
    }

    fetchQuestionDetail(slug)
      .then(async (data) => {
        setQuestion(data);

        const savedCode = localStorage.getItem(`question-code-${data.slug}`);
        setCode(savedCode || data.starter_code || "");

        try {
          const attemptData = await fetchAttempts(data.slug);
          setAttempts(attemptData);
        } catch {
          setAttempts([]);
        }
      })
      .catch((apiError) => {
        if (apiError.response?.status === 403) {
          setError("This is a premium question. Please upgrade to access it.");
        } else if (apiError.response?.status === 401) {
          setError("Please log in to access this question.");
        } else {
          setError("Failed to load question.");
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const handleEditorChange = (value: string | undefined) => {
    const updatedCode = value || "";
    setCode(updatedCode);

    if (question) {
      localStorage.setItem(`question-code-${question.slug}`, updatedCode);
    }
  };

  const handleResetCode = () => {
    if (!question) return;

    const starterCode = question.starter_code || "";
    setCode(starterCode);
    localStorage.setItem(`question-code-${question.slug}`, starterCode);
  };

  const parseInputData = (inputData: string) => {
    try {
      return JSON.parse(inputData);
    } catch {
      return inputData;
    }
  };

  const handleRunCode = () => {
    if (!question) return;

    setIsRunning(true);
    setRunResults([]);

    try {
      const results = question.test_cases.map((testCase) => {
        try {
          const input = parseInputData(testCase.input_data);

          const wrappedCode = `
            ${code}
            return typeof solution === "function"
              ? solution
              : typeof twoSum === "function"
              ? twoSum
              : null;
          `;

          const getFunction = new Function(wrappedCode);
          const userFunction = getFunction();

          if (typeof userFunction !== "function") {
            return {
              input: testCase.input_data,
              expected: testCase.expected_output,
              actual: "",
              passed: false,
              error: "No function found. Define a function like solution() or twoSum().",
            };
          }

          const actualResult = Array.isArray(input)
            ? userFunction(...input)
            : userFunction(input);
          const actualString = JSON.stringify(actualResult);

          return {
            input: testCase.input_data,
            expected: testCase.expected_output,
            actual: actualString,
            passed: actualString === testCase.expected_output,
          };
        } catch (runError) {
          return {
            input: testCase.input_data,
            expected: testCase.expected_output,
            actual: "",
            passed: false,
            error: runError instanceof Error ? runError.message : "Execution failed",
          };
        }
      });

      setRunResults(results);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!question || runResults.length === 0) return;

    setIsSubmitting(true);

    const passedCount = runResults.filter((result) => result.passed).length;
    const totalTests = runResults.length;
    const status = passedCount === totalTests ? "passed" : "failed";

    try {
      const attempt = await submitAttempt(question.slug, {
        code,
        language: "javascript",
        status,
        score: passedCount,
        total_tests: totalTests,
      });

      setAttempts((prev) => [attempt, ...prev]);
    } catch {
      alert("Failed to submit attempt");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleSave = async () => {
    if (!question) return;

    setIsSaving(true);

    try {
      const response = await toggleSaveQuestion(question.slug);
      setIsSaved(response.saved);
    } catch {
      alert("Failed to save question");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AppLayout>
      <section className="page">
        <Link to="/questions" className="btn btn-ghost">
          Back to Questions
        </Link>

        {loading && <p className="small-muted content-section">Loading question...</p>}
        {error && <p className="error-text content-section">{error}</p>}

        {question && (
          <>
            <div className="detail-hero content-section">
              <div>
                <div className="meta-row">
                  <span className="pill">{question.difficulty}</span>
                  <span className="pill">{question.question_type}</span>
                  {question.is_premium && <span className="pill pill-premium">Premium</span>}
                </div>
                <h1 className="page-title">{question.title}</h1>
                <p className="lead">{question.statement}</p>
              </div>

              <button className="btn btn-secondary" onClick={handleToggleSave} disabled={isSaving}>
                {isSaving ? "Saving..." : isSaved ? "Unsave Question" : "Save Question"}
              </button>
            </div>

            <div className="grid-2">
              <section className="card card-pad">
                <h2>Code Editor</h2>
                <p className="small-muted" style={{ marginTop: "8px", marginBottom: "16px" }}>
                  Write your JavaScript solution, run visible test cases, then submit your attempt.
                </p>
                <div className="editor-card">
                  <Editor
                    height="430px"
                    defaultLanguage="javascript"
                    value={code}
                    onChange={handleEditorChange}
                    theme="vs-dark"
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      automaticLayout: true,
                    }}
                  />
                </div>

                <div className="actions">
                  <button className="btn btn-primary" onClick={handleRunCode} disabled={isRunning}>
                    {isRunning ? "Running..." : "Run Code"}
                  </button>
                  <button
                    className="btn btn-dark"
                    onClick={handleSubmitCode}
                    disabled={isSubmitting || runResults.length === 0}
                  >
                    {isSubmitting ? "Submitting..." : "Submit Code"}
                  </button>
                  <button className="btn btn-secondary" onClick={handleResetCode}>
                    Reset
                  </button>
                </div>
              </section>

              <section className="card card-pad">
                <h2>Run Results</h2>
                <div className="list-stack" style={{ marginTop: "16px" }}>
                  {runResults.length === 0 ? (
                    <p className="small-muted">No run results yet.</p>
                  ) : (
                    runResults.map((result, index) => (
                      <div
                        className={`result-card ${result.passed ? "result-pass" : "result-fail"}`}
                        key={`${result.input}-${index}`}
                      >
                        <div className="meta-row">
                          <span className={`pill ${result.passed ? "pill-pass" : "pill-fail"}`}>
                            {result.passed ? "Passed" : "Failed"}
                          </span>
                        </div>
                        <p><strong>Input:</strong> {result.input}</p>
                        <p><strong>Expected:</strong> {result.expected}</p>
                        <p><strong>Actual:</strong> {result.actual || "No output"}</p>
                        {result.error && <p className="error-text">{result.error}</p>}
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>

            <div className="grid-2 content-section">
              <section className="card card-pad">
                <h2>Hints</h2>
                <div className="list-stack" style={{ marginTop: "16px" }}>
                  {question.hints.length > 0 ? (
                    question.hints.map((hint) => (
                      <div className="result-card" key={hint.id}>
                        {hint.content}
                      </div>
                    ))
                  ) : (
                    <p className="small-muted">No hints available.</p>
                  )}
                </div>
              </section>

              <section className="card card-pad">
                <h2>Tags and Companies</h2>
                <div className="tag-row content-section">
                  {question.tags.map((tag) => (
                    <span className="pill" key={tag.id}>{tag.name}</span>
                  ))}
                  {question.companies.map((company) => (
                    <span className="pill" key={company.id}>{company.name}</span>
                  ))}
                  {question.tags.length === 0 && question.companies.length === 0 && (
                    <p className="small-muted">No tags or companies added.</p>
                  )}
                </div>
              </section>
            </div>

            <section className="card card-pad content-section">
              <h2>Attempt History</h2>
              <div className="list-stack" style={{ marginTop: "16px" }}>
                {attempts.length === 0 ? (
                  <p className="small-muted">No attempts yet.</p>
                ) : (
                  attempts.map((attempt) => (
                    <div className="result-card" key={attempt.id}>
                      <div className="meta-row">
                        <span className={`pill ${attempt.status === "passed" ? "pill-pass" : "pill-fail"}`}>
                          {attempt.status}
                        </span>
                        <span className="pill">{attempt.score} / {attempt.total_tests}</span>
                        <span className="pill">{attempt.language}</span>
                      </div>
                      <p className="small-muted" style={{ marginTop: "8px" }}>
                        Submitted {new Date(attempt.submitted_at).toLocaleString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="card card-pad content-section">
                <div className="info-tabs">
                    <button
                    type="button"
                    className={`info-tab ${activeInfoTab === "solutions" ? "info-tab-active" : ""}`}
                    onClick={() => setActiveInfoTab("solutions")}
                    >
                        Solutions
                    </button>

                    <button
                    type="button"
                    className={`info-tab ${activeInfoTab === "testCases" ? "info-tab-active" : ""}`}
                    onClick={() => setActiveInfoTab("testCases")}
                    >
                        Test Cases
                    </button>
                </div>

                {activeInfoTab === "solutions" && (
                    <div className="list-stack" style={{ marginTop: "16px" }}>
                    {question.solutions.length > 0 ? (
                        question.solutions.map((solution) => (
                        <pre className="code-block" key={solution.id}>
                            {solution.content}
                        </pre>
                        ))
                    ) : (
                        <p className="small-muted">No solutions available.</p>
                    )}
                    </div>
                )}

                {activeInfoTab === "testCases" && (
                    <div className="list-stack" style={{ marginTop: "16px" }}>
                    {question.test_cases.length > 0 ? (
                        question.test_cases.map((testCase) => (
                        <div className="result-card" key={testCase.id}>
                            <div>
                            <strong>Input:</strong>
                            <pre className="testcase-block">{testCase.input_data}</pre>
                            </div>

                            <div style={{ marginTop: "14px" }}>
                            <strong>Expected Output:</strong>
                            <pre className="testcase-block">{testCase.expected_output}</pre>
                            </div>
                        </div>
                        ))
                    ) : (
                        <p className="small-muted">No visible test cases.</p>
                    )}
                    </div>
                )}
            </section>

          </>
        )}
      </section>
    </AppLayout>
  );
}

export default QuestionDetailPage;
