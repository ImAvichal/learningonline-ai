import Head from 'next/head'
import Link from 'next/link'
import { useAuth, withAuth } from '../../lib/auth'
import { getResourcesForTier } from '../../data/templates'
import { STARTER_RESOURCES } from '../../data/practical-toolkit.mjs'

export function TemplatesPage() {
 const { user }=useAuth()
 const resources=getResourcesForTier(user?.isDevUser?'pro':user?.tier)
 return <div className="p-4 sm:p-8 lg:p-10 max-w-5xl min-w-0">
   <header className="mb-5"><Link href="/dashboard#home" className="text-sm font-semibold text-[#27786e]">← Dashboard</Link><h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">Learning resources</h1><p className="mt-2 text-sm text-slate-600">Download the new free practice worksheets now. The original course template catalogue is listed separately; unavailable files are not presented as downloads.</p></header>
   <section className="rounded-2xl border border-teal-200 bg-teal-50 p-5"><h2 className="text-xl font-bold text-[#13233d]">Practical Toolkit</h2><p className="mt-2 text-sm text-slate-700">{STARTER_RESOURCES.length} free editable Markdown worksheets with sample inputs and review checks.</p><Link className="mt-3 inline-flex min-h-[44px] items-center rounded-lg bg-[#27786e] text-white px-4 py-2 text-sm font-bold" href="/practical-toolkit#worksheets">Open worksheets and prompt builder</Link><div className="mt-4 grid sm:grid-cols-2 gap-2">{STARTER_RESOURCES.map(r=><a className="block rounded-lg bg-white border border-teal-200 p-3 text-sm font-semibold text-[#27786e]" key={r.id} href={r.file} download>{r.title} — download MD</a>)}</div></section>
   {resources.length>0?<section className="mt-7"><h2 className="text-xl font-bold text-slate-900">Your original course template catalogue</h2><p className="mt-2 text-sm text-slate-600">{resources.length} catalogue entries associated with your current course access. Files have not yet been verified for delivery; no paid resource has been made public.</p><div className="mt-4 grid sm:grid-cols-2 xl:grid-cols-3 gap-3">{resources.map(r=><article key={r.id} className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-xs font-semibold text-[#27786e]">{r.tier==='pro'?'Pro':'Journey'} · planned {r.format}</p><h3 className="mt-1 font-bold text-slate-900">{r.title}</h3><p className="mt-2 text-sm text-slate-600">{r.desc}</p><p className="mt-3 text-xs font-semibold text-slate-500">Catalogue entry — download not yet verified</p></article>)}</div></section>:<p className="mt-5 text-sm text-slate-600">Use the free starter resources or continue your current learning path. No change to your course access.</p>}
 </div>
}

function DirectTemplates(){
 return <><Head><title>Learning resources — LeO AI</title><meta name="robots" content="noindex, nofollow"/></Head><TemplatesPage/></>
}
export default withAuth(DirectTemplates)
