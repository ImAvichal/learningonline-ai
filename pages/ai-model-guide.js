import Link from 'next/link'
import { Nav } from '../components/ui'
import Footer from '../components/Footer'
import PublicPageMeta from '../components/PublicPageMeta'
import { GUIDE_REVIEWED, PROVIDERS, TASK_CHECKS } from '../data/practical-model-guide.mjs'

export default function AIModelGuide(){
 return <>
  <PublicPageMeta title="AI Model and Tool Capability Guide | LeO AI" description="Choose AI tools for office work, Excel, PowerPoint, research and everyday productivity. Dated examples, source links and practical checks." path="/ai-model-guide"/>
  <Nav/>
  <main className="leo-resource-surface min-h-screen bg-slate-50 pt-24 pb-16 text-[#13233d]">
   <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-6">
    <header className="leo-resource-hero rounded-3xl bg-[#13233d] p-6 sm:p-9 text-white border-b-4 border-[#F4BC4B]"><p className="text-sm font-semibold text-[#c5e4de]">Model and tool guide · reviewed {GUIDE_REVIEWED}</p><h1 className="mt-2 text-3xl sm:text-5xl font-display font-bold">Choose the capability that fits your task</h1><p className="mt-3 text-slate-200">Model names, access and pricing change. Start with approved options and verify the output. App capabilities are not the same as API capabilities.</p></header>
    <section aria-labelledby="models"><h2 className="text-2xl font-bold" id="models">Current provider examples</h2><p className="mt-2 text-sm text-slate-600">Based on the linked provider announcements and documentation, not an independently scored ranking or a guarantee of access.</p>
     <div className="grid sm:grid-cols-2 gap-4 mt-4">{PROVIDERS.map(p=><article key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-xs font-semibold text-[#27786e]">Source dated / reviewed {p.date}</p><h3 className="font-bold text-xl mt-2">{p.name}</h3><p className="font-semibold text-sm mt-2">{p.examples}</p><p className="text-sm text-slate-600 mt-2">{p.description}</p><p className="text-sm mt-3"><strong>Try:</strong> {p.try}</p><a href={p.source} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-bold text-[#27786e] underline">Official provider source</a></article>)}</div>
    </section>
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><h2 className="text-2xl font-bold">Match the model to the work</h2><div className="mt-4 divide-y divide-slate-200">{TASK_CHECKS.map(t=><div key={t.task} className="py-4"><h3 className="font-bold">{t.task}</h3><p className="text-sm text-slate-600 mt-1">{t.approach}</p><p className="text-sm mt-2"><strong>Verify:</strong> {t.review}</p></div>)}</div><p className="mt-3 text-sm text-slate-600">Compare on the same synthetic sample. Record the model, app, date, actual result, errors, latency and cost per successful task. Check current official prices yourself; no quoted price or benchmark here.</p><Link href="/practical-toolkit" className="leo-resource-primary mt-4 inline-flex min-h-[44px] items-center rounded-lg bg-[#27786e] text-white px-4 py-2 text-sm font-bold">Try a practical exercise</Link></section>
    <p className="text-sm text-slate-600">Use authorised data only. These tools and model examples are separate from LeO AI's optional coaching service. No model routing, account privileges or API spend has been changed.</p>
   </div>
  </main>
  <Footer/>
 </>
}

