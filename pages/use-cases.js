import { useState, useRef } from "react";
import Link from "next/link";
import Practice from "../components/Practice";
import s from "../components/Practice.module.css";
import { useRouter } from "next/router";
import { cases, Mentor } from "../components/Studio";
const samples = [
  "Given a resolved ticket, when a customer reopens it on day six, then staff can see the reason. Open question: which timezone defines day seven?",
  "Progress · 80% of testing complete. Blocker · Vendor access pending. Decision · Confirm who can unblock access before revising the release date.",
  "Polling every five minutes leaves no processing margin. Test a delayed event and replay it twice. The reporting system should record one update.",
  "Spend is $1,800 above budget (15%). Early renewal explains $900. Investigate the remaining $900 before attributing a cause.",
  "Does one class represent all children? Ask students to name two other groups they would survey and explain why.",
  "Afternoon one · Pair the Art Gallery of NSW with a slow walk through the Domain. Check gallery hours and confirm a nearby vegetarian lunch before booking.",
  "Thanks for your enquiry. Could you share the approximate patio dimensions and let us know about side access? We can arrange a visit before preparing a quote.",
  "Pilot with fictional cases. Compare handling time and missed facts with manual summaries. Pause if a critical detail disappears. The service owner reviews exceptions.",
];
function Example({ index }) {
  const [role, title, sample, instruction, check, url, label] = cases[index];
  const [task, edit] = useState(sample),
    [mode, choose] = useState(0);
  const format = [
    "Prepare a concise first draft.",
    "Create a table with evidence, gaps and next actions.",
    "Act as a critical reviewer. List failure modes and corrections.",
  ][mode];
  const custom = task !== sample;
  const goal = custom
    ? "Work on the specified task for a " + role + "."
    : instruction;
  const prompt =
    goal +
    " " +
    format +
    " Use only supplied facts. Flag unknowns and identify what a human must verify. Input: " +
    task;
  const [msg, show] = useState(""),
    [times, set] = useState(["30", "20", "4"]),
    ref = useRef(null);
  const valid = times.every(
      (x) => x !== "" && Number.isInteger(+x) && +x >= 0 && +x <= 10080,
    ),
    mins = (times[0] - times[1]) * times[2];
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      show("Copied");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(ref.current);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      show("Text selected. Use Copy on your device.");
    }
  }

  return (
    <>
      <div className={s.hero}>
        <small>{role} / Sample assignment</small>
        <h2>{title}</h2>
        <p>{sample}</p>
        <small>Example output · excerpt</small>
        <div className={s.output}>{samples[index]}</div>
      </div>
      <section>
        <small>01 / Build a prompt</small>
        <h2>What would you like to produce?</h2>
        <label>
          Use the example or describe a fictional task
          <textarea
            maxLength={500}
            rows={4}
            value={task}
            onChange={(e) => {
              edit(e.target.value);
              show("");
            }}
          />
        </label>
        {custom && (
          <button
            onClick={() => {
              edit(sample);
              show("");
            }}
          >
            Restore sample
          </button>
        )}
        <div className={s.row}>
          {["Draft", "Action table", "Stress test"].map((m, j) => (
            <button
              key={m}
              aria-pressed={mode === j}
              onClick={() => {
                choose(j);
                show("");
              }}
            >
              {m}
            </button>
          ))}
        </div>
        <h3>Your prompt</h3>
        <div className={s.box} ref={ref}>
          {prompt}
        </div>
        <div className={s.row}>
          <button
            className={s.primary}
            disabled={task.trim().length < 2}
            onClick={copy}
          >
            Copy prompt
          </button>
          <span role="status">{msg}</span>
        </div>

        <h3>Human review</h3>
        <p>
          {custom
            ? "Check every claim against your sources and flag missing approvals."
            : check}
        </p>
        <Link href={url}>{label} →</Link>
      </section>
      <Mentor
        key={JSON.stringify([task, mode])}
        kind="workshop"
        role={role}
        task={task}
        focus={goal + " " + format}
      />
      <section>
        <small>02 / Compare the effort</small>
        <h2>Would this save you time?</h2>
        <p>
          Replace the example figures with your own timings. Include checking
          and corrections.
        </p>
        <div className={s.row}>
          {["Usual minutes", "With AI + review", "Runs per week"].map(
            (x, i) => (
              <label key={x}>
                {x}
                <input
                  type="number"
                  min="0"
                  max="10080"
                  value={times[i]}
                  onChange={(e) => {
                    let a = times.slice();
                    a[i] = e.target.value;
                    set(a);
                  }}
                />
              </label>
            ),
          )}
        </div>
        <div className={s.box} aria-live="polite">
          {valid
            ? mins === 0
              ? "No change in weekly time"
              : Math.abs(mins) +
                " minutes " +
                (mins > 0 ? "saved" : "extra") +
                " per week"
            : "Enter whole numbers from 0 to 10,080."}
        </div>

        {valid && (
          <>
            <div className={s.chart}>
              {["Usual", "With review"].map((x, j) => (
                <div key={x}>
                  {x} · {times[j]} min
                  <progress
                    aria-label={x}
                    value={+times[j]}
                    max={Math.max(1, +times[0], +times[1])}
                  />
                </div>
              ))}
            </div>
            <h3>
              {((Math.abs(mins) * 48) / 60).toFixed(1)} hours{" "}
              {mins < 0 ? "extra" : "saved"} over 48 weeks
            </h3>
            <p>Illustrative projection assuming the same workload each week.</p>
          </>
        )}
        <button onClick={() => window.print()}>Print or save PDF</button>
      </section>
    </>
  );
}
export default function Explorer() {
  const router = useRouter(),
    [selected, pick] = useState(null);
  const i =
    selected ??
    (/^[0-7]$/.test(router.query.role) ? Number(router.query.role) : 0);
  return (
    <Practice
      title="AI Use Case Explorer"
      path="use-cases"
      description="Start with a real workplace scenario. Shape the prompt, try an AI draft and see whether the effort pays off."
      other={["/ai-readiness", "AI Readiness Score"]}
    >
      <div className={s.grid} role="group" aria-label="Choose a role">
        {cases.map(([role], j) => (
          <button key={role} aria-pressed={i === j} onClick={() => pick(j)}>
            {role}
          </button>
        ))}
      </div>
      <Example key={i} index={i} />
      <details>
        <summary>Browse all eight tasks</summary>
        {cases.map(([role, title, , , check]) => (
          <article key={role}>
            <h3>
              {role} · {title}
            </h3>
            <p>{check}</p>
          </article>
        ))}
      </details>
    </Practice>
  );
}
