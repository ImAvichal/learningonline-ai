import { useState, useRef } from "react";
import Link from "next/link";
import Practice from "../components/Practice";
import s from "../components/Practice.module.css";
const cases = [
  [
    "Business analyst",
    "Turn workshop notes into acceptance criteria",
    "Customers can reopen a resolved ticket within seven days. Staff must see the reason.",
    "Write Given/When/Then tests for the normal path and the time boundary. Separate explicit requirements from questions.",
    "At exactly seven days, confirm the cut-off with the product owner.",
    "/prompt-lab",
    "Prompt Lab",
  ],
  [
    "Project manager",
    "Prepare a steering committee update",
    "Testing is 80% complete. Vendor access is pending. The release date is under review.",
    "Write a three-line briefing covering progress, blocker and decision needed. Flag absent owners and dates.",
    "Check the baseline before labelling the release late.",
    "/prompt-lab",
    "Prompt Lab",
  ],
  [
    "Solution architect",
    "Compare integration approaches",
    "A case system must notify a reporting service within five minutes. Duplicate events are possible.",
    "Compare polling and event delivery against latency, retries and duplicate handling. List assumptions and a failure test for each.",
    "Validate volume and recovery requirements before selecting a design.",
    "/simulation-lab",
    "Simulation Lab",
  ],
  [
    "Accountant",
    "Explain a budget variance",
    "Budget was $12,000. Actual spend was $13,800. A $900 renewal was paid early.",
    "Show the variance in dollars and percent of budget. Separate the timing item from the unexplained balance and show your arithmetic.",
    "Reconcile to the ledger. The early renewal explains only $900 of the $1,800 variance.",
    "/roi-calculator",
    "AI value calculator",
  ],
  [
    "Teacher",
    "Build a classroom fact-checking exercise",
    "A fictional article claims all school gardens double vegetable intake. It cites one class survey.",
    "Create three questions for Year 6 students about sample size, missing evidence and generalisation. Include a teacher answer key.",
    "Keep the example fictional and check reading level before use.",
    "/playground",
    "Family AI Playground",
  ],
  [
    "Travel consultant",
    "Draft a personalised itinerary",
    "Two adults want a relaxed Sydney weekend with vegetarian meals, one gallery and no early starts.",
    "Draft two afternoons grouped by neighbourhood. Label opening hours, accessibility, menus and transfers as items to verify.",
    "Confirm availability and dietary requirements directly with suppliers before quoting.",
    "/prompt-lab",
    "Prompt Lab",
  ],
  [
    "Small business owner",
    "Draft a quote follow-up",
    "A customer requested a patio estimate. Site access and measurements are still unknown.",
    "Write a friendly email under 90 words requesting the missing details and offering a site visit. Make no price or date commitments.",
    "Review terms and availability before sending.",
    "/business-intelligence",
    "Business AI Intelligence",
  ],
  [
    "Executive",
    "Pressure-test an AI pilot",
    "A service team proposes automated case summaries. The goal is less administration without losing important context.",
    "Write a one-page decision memo with baseline measures, review ownership, a stop condition and a reversible pilot. Mark missing evidence.",
    "Agree on error thresholds and a manual fallback with the service owner.",
    "/simulation-lab",
    "Simulation Lab",
  ],
];
function Example({ item }) {
  const [role, title, sample, instruction, check, url, label] = item;
  const prompt =
    instruction +
    " Use only the supplied information and label gaps. Example input: " +
    sample;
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
    <section>
      <small>{role} · worked example</small>
      <h2>{title}</h2>
      <h3>Try this prompt</h3>
      <div className={s.box} ref={ref}>
        {prompt}
      </div>
      <div className={s.row}>
        <button className={s.primary} onClick={copy}>
          Copy prompt
        </button>
        <span role="status">{msg}</span>
      </div>
      <h3>Human review</h3>
      <p>{check}</p>
      <Link href={url}>Practise with {label} →</Link>
      <h2>Would this save you time?</h2>
      <p>
        Replace the example figures with your own timings. Include checking and
        corrections.
      </p>
      <div className={s.row}>
        {["Usual minutes", "With AI + review", "Runs per week"].map((x, i) => (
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
        ))}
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
    </section>
  );
}
export default function Explorer() {
  const [i, pick] = useState(0);
  return (
    <Practice
      title="AI Use Case Explorer"
      path="use-cases"
      description="Choose a role to try a realistic task, copy a sample prompt and estimate the impact on your week. Use fictional or approved information only."
      other={["/ai-readiness", "AI Readiness Score"]}
    >
      <div className={s.row} role="group" aria-label="Choose a role">
        {cases.map(([role], j) => (
          <button key={role} aria-pressed={i === j} onClick={() => pick(j)}>
            {role}
          </button>
        ))}
      </div>
      <Example key={i} item={cases[i]} />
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
