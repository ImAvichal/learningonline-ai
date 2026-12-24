import Link from 'next/link'
import { Nav } from '../components/ui'
import Footer from '../components/Footer'
import PublicPageMeta from '../components/PublicPageMeta'

const PATH = '/ai-career-readiness-checklist'
const TITLE = 'AI Career Readiness Checklist for Australian Workers | LeO AI'
const DESCRIPTION = 'Map the tasks in your job, assess where AI can help and build a five-day skills plan. Practical Australian career readiness guide, not a job-loss forecast.'

const tasks = [
  { task:'Weekly performance report', current:'Collect and summarise agreed figures from five reports.', approach:'Assist: draft a summary from approved example data, then reconcile every total and meaning against the original.' },
  { task:'Routine customer request', current:'Classify the request and identify a known next step.', approach:'Controlled pilot: compare classifications with a labelled set of fictional cases. Escalate uncertain or sensitive requests to a person.' },
  { task:'Complex customer complaint', current:'Understand context, negotiate an outcome and own the decision.', approach:'Human-led: use approved AI only to prepare questions or a draft. The responsible person verifies, communicates and decides.' },
]

export default function AICareerReadinessChecklist() {
  return <>
    <PublicPageMeta title={TITLE} description={DESCRIPTION} path={PATH}/>
    <Nav/>
    <main className="min-h-screen pt-28 pb-16 px-4" style={{background:'#f8fafc',color:'#111827'}}>
      <article className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 p-5 sm:p-9 space-y-8">
        <header>
          <p className="text-sm font-semibold tracking-wider text-indigo-700 mb-3">LeO AI · Career learning guide</p>
          <h1 className="text-3xl md:text-5xl font-display font-bold tracking-tight leading-tight">AI career readiness checklist for Australian workers</h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-700">Instead of asking whether AI will take your job, ask which parts of your work it could help perform, what still requires your judgement, and what evidence would demonstrate your ability to work with it. Use this guide to build a practical five-day learning plan.</p>
          <p className="mt-3 text-sm text-slate-500">Evidence reviewed 24 December 2026 · Educational guide, not a labour-market forecast or individual career advice.</p>
          <nav className="mt-6 text-sm flex flex-wrap gap-x-4 gap-y-2 text-indigo-700" aria-label="Guide sections"><a href="#evidence" className="underline">Australian evidence</a><a href="#task-map" className="underline">Task exposure checklist</a><a href="#work-example" className="underline">Worked example</a><a href="#five-day-plan" className="underline">Five-day plan</a></nav>
        </header>

        <section id="evidence" className="space-y-4 scroll-mt-28">
          <h2 className="text-2xl font-bold">1. Understand what AI exposure means</h2>
          <p>Exposure describes whether a task could be assisted or performed by generative AI under certain conditions. Adoption describes whether an organisation actually uses it. Those are different from a decision to change the number of employees in a role.</p>
          <p>Jobs and Skills Australia’s <a href="https://www.jobsandskills.gov.au/studies/generative-artificial-intelligence-capacity-study/our-gen-ai-transition-exposure" className="text-indigo-700 underline">Gen AI Transition exposure research</a> analyses work at task level, distinguishing assistance from automation. It finds assistance potential generally exceeds automation potential. The real consequences depend on adoption, workplace choices and demand. Even within one occupation, tasks can have different levels of exposure.</p>
          <p>The Australian Bureau of Statistics’ <a href="https://www.abs.gov.au/media-centre/media-releases/ai-has-low-impact-job-vacancies-august" className="text-indigo-700 underline">August 2026 job vacancy survey release</a> (published 4 November 2026) reported no AI effect on vacancy levels among about 82% of responding businesses; 4% reported fewer vacancies. These figures relate to vacancies, not existing jobs, and exclude businesses with fewer than five employees and non-respondents.</p>
          <aside className="rounded-xl border border-indigo-200 bg-indigo-50 p-4"><strong>Takeaway:</strong> a high-exposure task may be a candidate for learning or process redesign. It is not evidence that a particular person will lose their job.</aside>
        </section>

        <section id="task-map" className="space-y-4 scroll-mt-28">
          <h2 className="text-2xl font-bold">2. Make your own task exposure checklist</h2>
          <p>For a typical working week, write down five to ten tasks rather than your job title. For each task, note how often it occurs, which inputs it uses, the expected result, how long it takes, and what could go wrong.</p>
          <p>Use these questions to assess each task. Do not add the answers into a score that pretends to predict the future.</p>
          <ul className="space-y-3">
            {[
              ['Repeatability', 'Can you write the steps once, or does each case require new judgement?'],
              ['Input quality', 'Are inputs digital, complete and approved for the system you want to use?'],
              ['Verification', 'Could someone independently check the result with a reliable source or checklist?'],
              ['Exceptions', 'What happens when the information is missing, contradictory or unusual?'],
              ['Accountability', 'Who is responsible for the outcome, and which decisions cannot be delegated?'],
              ['Consequence', 'Could a mistake affect money, safety, privacy, employment or another person’s rights?'],
            ].map(([title,question])=><li key={title} className="border border-slate-200 rounded-xl p-4"><b>{title}</b><p className="mt-1 text-slate-700">{question}</p></li>)}
          </ul>
          <h3 className="text-xl font-semibold pt-2">Copyable task record</h3>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed">
            <p><strong>Task and frequency:</strong> ___</p>
            <p><strong>Permitted inputs and expected output:</strong> ___</p>
            <p><strong>Human owner and escalation conditions:</strong> ___</p>
            <p><strong>Independent checks and acceptable result:</strong> ___</p>
            <p><strong>Time before / after, including checking:</strong> ___</p>
            <p><strong>Decision:</strong> assist / controlled pilot / human-led</p>
          </div>
          <h3 className="text-xl font-semibold pt-2">Choose the next action, not a risk prediction</h3>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Assist:</strong> AI prepares a draft, comparison or summary. A person checks it before using it.</li>
            <li><strong>Controlled pilot:</strong> a repetitive, low-consequence process may be tested against examples and clear exceptions. Use an approved sandbox and retain human release control.</li>
            <li><strong>Human-led:</strong> keep decisions requiring trust, sensitive judgement, responsibility or unpredictable real-world action with the authorised person. AI use, if permitted, is limited to appropriate preparation.</li>
          </ul>
        </section>

        <section id="work-example" className="space-y-4 scroll-mt-28">
          <h2 className="text-2xl font-bold">3. Worked example: one role, different tasks</h2>
          <p>Here is an illustrative example for a business operations or customer-service role. It is not a claim about any specific employer, occupation or product.</p>
          <div className="grid sm:grid-cols-3 gap-3">
            {tasks.map(t=><div key={t.task} className="border border-slate-200 rounded-xl p-4"><h3 className="font-semibold text-lg mb-2">{t.task}</h3><p className="text-sm mb-2 text-slate-600">{t.current}</p><p className="text-sm leading-relaxed">{t.approach}</p></div>)}
          </div>
          <p>Notice that using AI to prepare part of a task does not remove accountability for its result. Build evidence of <em>what you can verify</em>, not simply how many tools you have tried.</p>
        </section>

        <section id="five-day-plan" className="space-y-4 scroll-mt-28">
          <h2 className="text-2xl font-bold">4. Your five-day AI career readiness plan</h2>
          <ol className="space-y-3">
            {[
              ['Day 1: Observe','Inventory your tasks. Choose one repetitive task with a measurable result and low consequences if a fictional example fails.'],
              ['Day 2: Design','Write the purpose, permitted inputs, expected output, review criteria and what must be escalated. Ask your workplace whether the tool and data are authorised.'],
              ['Day 3: Test','Run five synthetic examples through the approved tool; include at least one exception and one missing-input case. Record errors, time taken and corrections.'],
              ['Day 4: Improve','Refine instructions and verify outputs independently. Compare total time including checking and corrections against the original manual process. Stop if quality, privacy or risk gets worse.'],
              ['Day 5: Record','Write one-page evidence: problem, process, authorised test data, results, limitations and where human approval stays. Decide what complementary skill to build next, such as process mapping, data checking or stakeholder communication.'],
            ].map(([heading,copy])=><li key={heading} className="rounded-xl bg-slate-50 border border-slate-200 p-4"><strong>{heading}</strong><p className="mt-1 text-slate-700">{copy}</p></li>)}
          </ol>
          <p>Jobs and Skills Australia’s <a href="https://www.jobsandskills.gov.au/studies/generative-artificial-intelligence-capacity-study/our-gen-ai-transition-skills" className="text-indigo-700 underline">Gen AI Transition skills research</a> emphasises digital and AI skills alongside complementary non-digital capabilities. The five-day plan is LeO AI’s own practical learning suggestion, not an official JSA assessment.</p>
          <aside className="rounded-xl border border-slate-200 p-4"><h3 className="font-semibold mb-2">Before trying AI at work</h3><p>Never copy confidential, personal or customer information into an AI tool unless your organisation authorises that use. For demonstrations, use synthetic examples. Verify outputs, keep the responsible human in control and follow your workplace policy.</p></aside>
        </section>

        <section className="rounded-2xl bg-indigo-50 border border-indigo-200 p-5 sm:p-6 space-y-3">
          <h2 className="text-2xl font-bold">Start with a free six-question self-check</h2>
          <p>LeO AI’s free career risk assessment helps you identify task characteristics and a practical next learning step. It does not predict job loss; your answers are evaluated using an illustrative heuristic, not official occupation-level estimates.</p>
          <Link href="/career-risk-assessment" className="inline-flex rounded-xl bg-indigo-700 text-white px-5 py-3 font-semibold">Take the free AI career risk assessment →</Link>
          <ul className="mt-3 space-y-2 text-indigo-700 font-semibold">
            <li><Link href="/career-readiness" className="underline">Explore a wider AI career readiness assessment</Link></li>
            <li><Link href="/prompt-lab" className="underline">Practise workplace prompts</Link></li>
            <li><Link href="/preview" className="underline">Try the free AI lessons</Link></li>
          </ul>
        </section>
        <p className="text-sm text-slate-500">This guide is independent educational material created by LeO AI. The cited Australian Government research is public information; it does not endorse LeO AI or validate its self-check.</p>
      </article>
    </main>
    <Footer/>
  </>
}
