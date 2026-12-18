import Head from 'next/head'
import Link from 'next/link'
import Footer from '../components/Footer'
import { Nav } from '../components/ui'
import { FamilyAwarenessCheck, FamilyAgreement, AIDetective } from '../components/FamilyActivities'
import { Compass, Search, ShieldCheck, Sparkles, ArrowDown } from 'lucide-react'

export default function FamilyPlayground(){
  return <>
    <Head><title>Free AI Safety Games and Activities for Families | LeO AI</title><meta name="description" content="Free interactive responsible AI challenges and family agreement builder for parents and caregivers."/><link rel="canonical" href="https://www.learningonline.ai/playground"/></Head>
    <Nav/>
    <main className="bg-slate-50 text-slate-900 pt-24 pb-12 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <Link href="/#learning-tracks" className="text-sm font-semibold text-indigo-700">← Back to learning paths</Link>
        <header className="relative overflow-hidden rounded-3xl p-5 sm:p-8" style={{background:'linear-gradient(135deg,#eef2ff 0%,#e0f2fe 55%,#ccfbf1 100%)',border:'1px solid #c7d2fe'}}>
          <div className="flex items-center gap-2 text-indigo-800"><Sparkles size={17} aria-hidden="true"/><p className="text-xs font-bold uppercase tracking-wider">LeO AI · Family adventures</p></div>
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 mt-3"><div className="flex-1 min-w-0"><h1 className="font-display font-bold text-3xl sm:text-4xl text-slate-900">Family AI Playground</h1><p className="mt-2 text-lg font-semibold text-indigo-900">Think together. Play together. Learn together.</p><p className="mt-2 text-sm text-slate-700">Three fun mini adventures for curious families. Discover AI, solve challenges and build confidence together.</p><p className="mt-2 text-sm text-slate-700 font-medium">Free to explore. No registration required.</p></div>
          <svg aria-hidden="true" width="116" height="104" viewBox="0 0 116 104" className="shrink-0"><circle cx="58" cy="52" r="48" fill="#fff" fillOpacity=".7"/><path d="M29 45a29 29 0 0 1 58 0v22a12 12 0 0 1-12 12H41a12 12 0 0 1-12-12Z" fill="#fff" stroke="#4f46e5" strokeWidth="3"/><rect x="37" y="43" width="42" height="23" rx="11" fill="#e0e7ff"/><circle cx="48" cy="53" r="4" fill="#3730a3"/><circle cx="68" cy="53" r="4" fill="#3730a3"/><path d="M53 61q5 4 10 0M58 16v-7" stroke="#3730a3" strokeWidth="2.5" strokeLinecap="round" fill="none"/><circle cx="58" cy="7" r="4" fill="#14b8a6"/><path d="M14 25v12m-6-6h12M98 15v12m-6-6h12" stroke="#0f766e" strokeWidth="3" strokeLinecap="round"/></svg></div>
          <a href="#family-missions" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-3 font-bold text-sm text-white">Start your adventure <ArrowDown size={16} aria-hidden="true"/></a>
        </header>
        <nav aria-label="Choose your adventure" className="grid sm:grid-cols-3 gap-3">
          {[{href:'#family-missions',icon:Compass,title:'Family missions',description:'Make smart AI decisions',bg:'#e0e7ff',ink:'#3730a3'},{href:'#ai-detective',icon:Search,title:'AI Detective',description:'Spot the chatbot mistake',bg:'#fef3c7',ink:'#92400e'},{href:'#family-agreement',icon:ShieldCheck,title:'Team charter',description:'Create your family rules',bg:'#ccfbf1',ink:'#115e59'}].map(({href,icon:Icon,title,description,bg,ink})=><a href={href} key={href} className="flex sm:flex-col items-center sm:items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 motion-safe:transition-transform motion-safe:hover:-translate-y-1 hover:border-indigo-300"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{background:bg,color:ink}}><Icon size={22} aria-hidden="true"/></span><span><span className="block font-bold">{title}</span><span className="block text-xs text-slate-600 mt-1">{description}</span></span></a>)}
        </nav>
        <div id="family-missions" className="scroll-mt-24"><FamilyAwarenessCheck/></div>
        <AIDetective/>
        <FamilyAgreement/>
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-xl">Continue your learning</h2><p className="mt-2 text-sm text-slate-600">Explore all nine Parents &amp; Caregivers lessons with a free account, or use our supplementary printable guide.</p>
          <div className="mt-4 flex flex-wrap gap-4"><Link href="/parents" className="font-semibold text-indigo-700">Open the full free course →</Link><Link href="/parent-guide" className="font-semibold text-teal-700">Printable family guide →</Link></div>
        </section>
      </div>
    </main><Footer variant="dark"/>
  </>
}
