import { useState } from "react";
import s from "./Practice.module.css";
export const cases = [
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

export function Mentor({ kind, role, task, focus }) {
  const [busy, b] = useState(false),
    [report, set] = useState(null),
    [error, fail] = useState("");
  async function ask() {
    b(true);
    fail("");
    try {
      const res = await fetch("/api/intelligence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          stage: "preview",
          context: { role, task, focus },
        }),
        signal: AbortSignal.timeout(32000),
      });
      if (!res.ok) {
        fail(
          res.status === 429
            ? "Free AI limit reached. Try later or keep using the exercises below."
            : "AI is temporarily unavailable. Your local tools still work.",
        );
        return;
      }
      const data = await res.json();
      if (!data.sections?.length) throw Error();
      set(data);
    } catch {
      fail(
        "Could not reach your coach. You can still practise offline with this page open.",
      );
    } finally {
      b(false);
    }
  }
  return (
    <section className={s.mentor}>
      <small>✦ Optional AI coach</small>
      <h2>
        {kind === "coach"
          ? "Take a challenge built around your score"
          : "See a finished example for your task"}
      </h2>
      {!report ? (
        <>
          <p>
            Only when you click below, we send your role,{" "}
            {kind === "coach"
              ? "scores and practice focus"
              : "task and preferences"}{" "}
            through Vercel AI Gateway. Free requests are limited. Leave out
            personal and confidential information.
          </p>
          <details>
            <summary>Preview what will be sent</summary>
            <p>
              {role} · {task} · {focus}
            </p>
          </details>
          <button
            disabled={busy || task.trim().length < 2}
            onClick={ask}
            className={s.primary}
          >
            {busy
              ? "Building your exercise…"
              : kind === "coach"
                ? "Create my AI challenge ↗"
                : "Generate worked example ↗"}
          </button>
          <div role="status">{error}</div>
        </>
      ) : (
        <div aria-live="polite">
          <p><b>AI draft for practice.</b> Compare every detail with your input. Treat any extra claim as unverified.</p><h3>{report.title}</h3>
          <p>{report.summary}</p>
          {report.sections.map((x, i) => (
            <article key={i}>
              <h3>{x.heading}</h3>
              <p style={{ whiteSpace: "pre-line" }}>{x.body}</p>
            </article>
          ))}
          <small>AI generated · Verify before use</small>
        </div>
      )}
    </section>
  );
}
