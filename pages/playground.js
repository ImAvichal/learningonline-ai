import Head from 'next/head'
import Link from 'next/link'
import Footer from '../components/Footer'
import { Nav } from '../components/ui'
import { FamilyAwarenessCheck, FamilyAgreement } from '../components/FamilyActivities'

export default function FamilyPlayground(){
  return <>
    <Head><title>Family AI Playground | LeO AI</title><meta name="description" content="Free interactive responsible AI challenges and family agreement builder for parents and caregivers."/><link rel="canonical" href="https://www.learningonline.ai/playground"/></Head>
    <Nav/>
    <main className="bg-slate-50 text-slate-900 pt-24 pb-12 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <Link href="/#learning-tracks" className="text-sm font-semibold text-indigo-700">← Back to learning paths</Link>
        <header><p className="text-xs font-bold uppercase tracking-wider text-teal-700">LeO AI · Families</p><h1 className="mt-2 font-display font-bold text-3xl sm:text-4xl">Family AI Playground</h1><p className="mt-3 text-slate-600">Learn together through everyday decisions. These are curated practice examples, not a live AI chatbot. No account is required for the activities.</p></header>
        <FamilyAwarenessCheck/>
        <FamilyAgreement/>
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-xl">Continue your learning</h2><p className="mt-2 text-sm text-slate-600">Explore all nine Parents &amp; Caregivers lessons with a free account, or use our supplementary printable guide.</p>
          <div className="mt-4 flex flex-wrap gap-4"><Link href="/parents" className="font-semibold text-indigo-700">Open the full free course →</Link><Link href="/parent-guide" className="font-semibold text-teal-700">Printable family guide →</Link></div>
        </section>
      </div>
    </main><Footer variant="dark"/>
  </>
}
