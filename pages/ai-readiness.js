import { useState, useRef } from "react";
import Link from "next/link";
import { trackFunnelStep } from "../lib/gtm";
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
import { cases, Mentor } from "../components/Studio";
export default function Readiness() {
  const [role, pick] = useState(0),
    [answers, set] = useState([]),
    [i, step] = useState(-1),
    ref = useRef(null);
  const q = questions[i],
    scores = questions.map((x, j) => x[3][answers[j]] * 10),
    total = scores.reduce((a, b) => a + b, 0),
    order = [0, 1, 2, 3, 4].sort((a, b) => scores[a] - scores[b]),
    first = questions[order[0]],
    job = cases[role];
  function go(n) {
    if (i === -1 && n === 0) trackFunnelStep('assessment_started', 'ai_readiness');
    if (n === questions.length && answers.length === questions.length) trackFunnelStep('assessment_completed', 'ai_readiness');
    step(n);
    requestAnimationFrame(() => {
      ref.current?.focus({ preventScroll: true });
      ref.current?.scrollIntoView({ block: "start" });
    });
  }
  return (
    <Practice
      title="AI Readiness Score"
      path="ai-readiness"
      description="Five decisions. Two minutes. Find your strongest habits and practise one skill in a real work scenario."
      other={["/use-cases", "AI Use Case Explorer"]}
    >
      <div ref={ref} tabIndex={-1} style={{ scrollMarginTop: 100 }}>
        {i < 0 ? (
          <>
            <div className={s.hero}>
              <small>01 — 05　 /　 Free assessment</small>
              <h2>What would you trust AI to do?</h2>
              <div className={s.tags}>
                {questions.map((x) => (
                  <span key={x[0]}>{x[0]}</span>
                ))}
              </div>
            </div>
            <section>
              <h2>Choose your practice role</h2>
              <p>
                Everyone gets the same five decisions. Your role shapes the
                exercise and optional AI challenge afterwards.
              </p>
              <div className={s.grid}>
                {cases.map(([x, t], j) => (
                  <button
                    key={x}
                    aria-pressed={role === j}
                    onClick={() => pick(j)}
                  >
                    {x}
                  </button>
                ))}
              </div>
              <div className={s.box}>{job[1]}</div>
              <button className={s.primary} onClick={() => go(0)}>
                Start assessment →
              </button>
            </section>
          </>
        ) : q ? (
          <section>
            <small>
              Decision 0{i + 1} / 05 · {q[0]}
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
                <b>{"ABC"[j]}　</b>
                {option}
              </button>
            ))}
            <div className={s.row}>
              <button onClick={() => go(i - 1)}>Back</button>
              <button
                className={s.primary}
                disabled={answers[i] == null}
                onClick={() => go(i + 1)}
              >
                {i === 4 ? "Reveal my score" : "Next →"}
              </button>
            </div>
          </section>
        ) : (
          <>
            <div className={s.hero}>
              <small>{job[0]} · Readiness profile</small>
              <div className={s.split}>
                <div
                  className={s.ring}
                  style={{ "--angle": total * 3.6 + "deg" }}
                >
                  <strong>
                    {total}
                    <small>/100</small>
                  </strong>
                </div>
                <div>
                  {questions.map(([x], j) => (
                    <div key={x}>
                      {x} · {scores[j]}/20
                      <progress aria-label={x} max="20" value={scores[j]} />
                    </div>
                  ))}
                </div>
              </div>
              <h2>
                {total === 100
                  ? "All five decisions on target"
                  : "Your next skill · " + first[0]}
              </h2>
              {total === 100
                ? "Try a second pass with incomplete or contradictory evidence."
                : first[4]}
            </div>
            <section>
              <small>Your seven-day field test</small>
              <h2>{job[1]}</h2>
              <p>
                <b>Today</b> · Write a first draft yourself using this fictional
                brief. Record the time.
              </p>
              <div className={s.box}>{job[2]}</div>
              <p>
                <b>Day 3</b> · Try the same task with AI. {job[4]}
              </p>
              <p>
                <b>Day 7</b> · Compare both drafts for accuracy, missing details
                and minutes spent on corrections.
              </p>
              <Link href={"/use-cases?role=" + role}>
                Open my example in the Explorer →
              </Link>
            </section>
            <Mentor
              kind="coach"
              role={job[0]}
              task={job[1]}
              focus={
                questions
                  .map((x, j) => x[0] + " " + scores[j] + "/20")
                  .join(", ") +
                ". " +
                (total === 100
                  ? "Advanced challenge"
                  : first[4] + " Choice: " + first[2][answers[order[0]]])
              }
            />
            <section>
              <h2>Decision review</h2>
              {order.map((j) => {
                let x = questions[j];
                return (
                  <article key={j}>
                    <h3>
                      {x[0]} · {scores[j]}/20
                    </h3>
                    <p>You chose “{x[2][answers[j]]}”</p>
                    {scores[j] < 20 && (
                      <div className={s.box}>
                        Try instead · {x[2][x[3].indexOf(2)]}
                      </div>
                    )}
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
                    go(-1);
                  }}
                >
                  Retake
                </button>
              </div>
            </section>
          </>
        )}
      </div>
      <p>
        Each decision earns 0, 10 or 20 points for a risky, partial or thorough
        response. This exercise is educational and does not certify competence.
      </p>
    </Practice>
  );
}
