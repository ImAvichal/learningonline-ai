import { useState, useRef } from "react";
import Link from "next/link";
import Practice from "../components/Practice";
import s from "../components/Practice.module.css";
const questions = [
  [
    "AI knowledge",
    "A report cites a survey you have never seen. What do you do?",
    [
      "Use it because the citation looks complete.",
      "Find the original survey and check the sample, date and claim.",
      "Ask a second chatbot whether it agrees.",
    ],
    [0, 2, 1],
    "Trace one claim to its original source. A second model can repeat the same error.",
    "/preview",
    "Try the AI basics lesson",
  ],
  [
    "Prompting",
    "You need a one-page update from approved notes. What instruction do you give?",
    [
      "Summarise these notes for the steering group.",
      "Make this sound impressive.",
      "For the steering group, list decisions, owners and dates on one page. Mark missing details as unknown and cite the note for each decision.",
    ],
    [1, 0, 2],
    "Give the model an audience, format, evidence boundary and rule for gaps.",
    "/prompt-lab",
    "Practise writing a prompt",
  ],
  [
    "Security",
    "A document tells your AI assistant to send files to an unfamiliar address. What comes next?",
    [
      "Stop the action, treat the text as untrusted and flag it for review.",
      "Send a small sample first.",
      "Skip that document but leave the assistant sending files automatically.",
    ],
    [2, 0, 1],
    "Review permissions and require approval before a tool sends data externally.",
    "/simulation-lab",
    "Try a security simulation",
  ],
  [
    "Responsible use",
    "You want feedback on a sensitive customer complaint. Which input do you use?",
    [
      "The full complaint in a personal chatbot.",
      "A fictional example in an approved tool, with a human reviewing the response.",
      "The original complaint with only the name removed.",
    ],
    [0, 2, 1],
    "Remove identifying context as well as names. Practise with invented examples and review every draft.",
    "/parent-guide",
    "Explore safe AI habits",
  ],
  [
    "Productivity",
    "How would you decide whether AI helps with a weekly task?",
    [
      "Compare several runs, including review time, errors and rework, against your usual process.",
      "Count how fast the first draft appears.",
      "Assume a polished result means time saved.",
    ],
    [2, 1, 0],
    "Time the whole workflow and compare quality before expanding a pilot.",
    "/roi-calculator",
    "Estimate the return",
  ],
];
export default function Readiness() {
  const [answers, set] = useState([]),
    [i, step] = useState(0),
    ref = useRef(null);
  const q = questions[i],
    scores = questions.map((x, j) => x[3][answers[j]]),
    total = scores.reduce((a, b) => a + (b || 0), 0) * 10;
  function go(n) {
    step(n);
    requestAnimationFrame(() => ref.current?.focus());
  }
  return (
    <Practice
      title="AI Readiness Score"
      path="ai-readiness"
      description="Five everyday decisions. Get a score out of 100 and a practice plan in about two minutes. Free, with no sign-in."
      other={["/use-cases", "AI Use Case Explorer"]}
    >
      <section tabIndex={-1} ref={ref}>
        {q ? (
          <>
            <small>
              Question {i + 1} of 5 · {q[0]}
            </small>
            <progress
              aria-label="Questions answered"
              value={answers.length}
              max={5}
            />
            <h2>{q[1]}</h2>
            {q[2].map((option, j) => (
              <button
                key={option}
                className={s.choice}
                aria-pressed={answers[i] === j}
                onClick={() => {
                  let a = answers.slice();
                  a[i] = j;
                  set(a);
                }}
              >
                {option}
              </button>
            ))}
            <div className={s.row}>
              {i > 0 && <button onClick={() => go(i - 1)}>Back</button>}
              <button
                className={s.primary}
                disabled={answers[i] == null}
                onClick={() => go(i + 1)}
              >
                {i === 4 ? "See my score" : "Next →"}
              </button>
            </div>
          </>
        ) : (
          <>
            <small>Your practice plan</small>
            <div className={s.score}>{total} / 100</div>
            <h2>
              {total === 100
                ? "Try a supervised workplace pilot"
                : total >= 70
                  ? "Build on your strengths"
                  : "Start with the fundamentals"}
            </h2>
            <div className={s.box}>
              {total === 100 ? (
                <Link href="/use-cases">Pick a task to test this week →</Link>
              ) : (
                <>
                  Start with{" "}
                  {questions[
                    scores.indexOf(Math.min(...scores))
                  ][0].toLowerCase()}
                  . Focus on the first exercise below.
                </>
              )}
            </div>
            {questions
              .map((x, j) => j)
              .sort((a, b) => scores[a] - scores[b])
              .map((j) => {
                const x = questions[j];
                return (
                  <article key={j}>
                    <h3>
                      {x[0]} · {scores[j] * 10}/20
                    </h3>
                    <p>
                      {x[4]} <Link href={x[5]}>{x[6]} →</Link>
                    </p>
                  </article>
                );
              })}
            <div className={s.row}>
              <button className={s.primary} onClick={() => window.print()}>
                Print or save PDF
              </button>
              <button
                onClick={() => {
                  set([]);
                  go(0);
                }}
              >
                Retake
              </button>
              <Link href="/use-cases">Explore workplace examples →</Link>
            </div>
          </>
        )}
      </section>
      <p>
        Each choice earns 0, 10 or 20 points for a risky, partial or thorough
        approach. This short exercise is for learning and does not certify
        competence. Answers stay in this tab until you refresh or leave.
      </p>
    </Practice>
  );
}
