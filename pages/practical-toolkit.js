import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { Nav } from '../components/ui'
import Footer from '../components/Footer'
import PublicPageMeta from '../components/PublicPageMeta'
import { nativeResourceFor } from '../data/practical-native-resources.mjs'
import { STARTER_PROMPTS, STARTER_RESOURCES, PRACTICAL_LABS, PRACTICAL_CATEGORIES, findStarterPrompts, buildPracticalPrompt } from '../data/practical-toolkit.mjs'

const panel = 'rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 min-w-0'
const action = 'leo-resource-primary inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#27786e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1d6259] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27786e]'
const secondary = 'leo-resource-secondary inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-[#13233d] hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27786e]'

export default function PracticalToolkit(){
 const router=useRouter()
 const [category,setCategory]=useState('')
 const [query,setQuery]=useState('')
 const [selectedId,setSelectedId]=useState(STARTER_PROMPTS[0].id)
 const [context,setContext]=useState('')
 const [status,setStatus]=useState('')
 const outputRef=useRef(null)
 const results=useMemo(()=>findStarterPrompts(category,query),[category,query])
 const selected=STARTER_PROMPTS.find(r=>r.id===selectedId)
 const output=buildPracticalPrompt(selectedId,context)

 function choose(id){
  if(!STARTER_PROMPTS.some(r=>r.id===id))return
  setSelectedId(id);setContext('');setStatus('')
 }
 useEffect(()=>{
  if(router.isReady&&typeof router.query.prompt==='string'&&STARTER_PROMPTS.some(r=>r.id===router.query.prompt)){
   setSelectedId(router.query.prompt);setContext('');setStatus('')
  }
 },[router.isReady,router.query.prompt])

 function openLabPrompt(id){
  setCategory('');setQuery('');choose(id)
 }
 async function copyPrompt(){
  setStatus('')
  try{await navigator.clipboard.writeText(output);setStatus('Prompt copied.')}
  catch{outputRef.current?.focus();outputRef.current?.select();setStatus('Prompt selected. Use your device’s copy command.')}
 }
 function downloadPrompt(){
  const url=URL.createObjectURL(new Blob([output+'\n'],{type:'text/plain;charset=utf-8'}))
  const link=document.createElement('a')
  link.href=url;link.download='LeO-AI-'+selectedId+'.txt';document.body.appendChild(link);link.click();link.remove()
  window.setTimeout(()=>URL.revokeObjectURL(url),1000)
  setStatus('Download requested.')
 }

 return <>
  <PublicPageMeta title="Practical AI Toolkit: Prompts and Worksheets | LeO AI" description="Practise AI for Excel formulas, presentations, email, projects and everyday life with downloadable starter worksheets and an editable prompt builder." path="/practical-toolkit"/>
  <Nav/>
  <main className="leo-resource-surface min-h-screen bg-slate-50 pt-24 pb-16 text-[#13233d]">
   <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-7">
    <header className="leo-resource-hero rounded-3xl bg-[#13233d] p-6 sm:p-9 text-white border-b-4 border-[#F4BC4B]">
     <p className="text-sm font-semibold text-[#c5e4de]">LearningOnline.ai · Practical Toolkit</p>
     <h1 className="mt-2 text-3xl sm:text-5xl font-display font-bold tracking-tight">Get things done with AI</h1>
     <p className="mt-3 text-base sm:text-lg text-slate-200 max-w-2xl">Find a task, customise a prompt, practise with fictional data and check your work. Free starter resources; no account required.</p>
     <div className="mt-5 flex flex-wrap gap-3"><a className={action} href="#builder">Build a prompt</a><a className="leo-resource-hero-secondary inline-flex min-h-[44px] items-center rounded-lg border border-slate-400 px-4 py-2 text-white text-sm font-semibold" href="#worksheets">Download Office templates</a></div>
    </header>
    <section id="builder" className="scroll-mt-24" aria-label="Prompt builder">
     <div className="grid gap-4 lg:grid-cols-[minmax(230px,1fr)_minmax(0,2fr)]">
      <div className={panel}>
       <h2 className="text-xl font-bold">Find a starter prompt</h2>
       <label htmlFor="toolkit-category" className="mt-4 block text-sm font-semibold">Category</label>
       <select id="toolkit-category" value={category} onChange={e=>setCategory(e.target.value)} className="mt-1 w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm"><option value="">All categories</option>{PRACTICAL_CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}</select>
       <label htmlFor="toolkit-search" className="mt-3 block text-sm font-semibold">Search tasks</label>
       <input id="toolkit-search" type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="e.g. formula, slide, meeting" className="mt-1 w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 text-sm"/>
       <p className="my-3 text-sm text-slate-600" role="status">{results.length} of {STARTER_PROMPTS.length} starter prompts</p>
       <div className="grid gap-2 max-h-[400px] overflow-y-auto pr-1" aria-label="Matching prompts">
        {results.map(r=><button type="button" key={r.id} aria-pressed={selectedId===r.id} onClick={()=>choose(r.id)} className={'min-h-[44px] rounded-lg border p-3 text-left text-sm break-words '+(selectedId===r.id?'border-[#27786e] bg-teal-50':'border-slate-200 hover:bg-slate-50')}><span className="block text-xs text-slate-600">{r.category}</span><strong>{r.title}</strong></button>)}
        {!results.length&&<p className="p-3 text-sm text-slate-600">No matching tasks. Try another category or search.</p>}
       </div>
      </div>
      <div className={panel}>
       <p className="text-sm font-semibold text-[#27786e]">{selected.category}</p>
       <h2 className="mt-1 text-2xl font-bold">{selected.title}</h2>
       <p className="mt-3 text-sm text-slate-700">{selected.input}</p>
       <p className="mt-4 rounded-lg border-l-4 border-[#F4BC4B] bg-amber-50 px-3 py-3 text-sm">Use fictional or authorised, redacted details. This builder does not send your context to an AI model or store it. Choosing another recipe clears the context.</p>
       <label htmlFor="toolkit-context" className="mt-4 block font-semibold text-sm">Your context (optional)</label>
       <textarea id="toolkit-context" rows={4} value={context} onChange={e=>{setContext(e.target.value);setStatus('')}} placeholder="Enter approved facts and constraints for your task." className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm"/>
       <label htmlFor="toolkit-output" className="mt-3 block font-semibold text-sm">Your prompt</label>
       <textarea id="toolkit-output" ref={outputRef} readOnly value={output} rows={11} className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm"/>
       <div className="mt-3 flex flex-wrap gap-2"><button type="button" onClick={copyPrompt} className={action}>Copy prompt</button><button type="button" onClick={downloadPrompt} className={secondary}>Download prompt (TXT)</button><button type="button" onClick={()=>{setContext('');setStatus('Context cleared.')}} className={secondary}>Clear context</button></div>
       <p aria-live="polite" className="mt-2 text-sm text-[#27786e] min-h-[20px]">{status}</p>
       <div className="mt-3 rounded-xl bg-teal-50 p-4 text-sm"><h3 className="font-bold">Check the result</h3><p className="mt-1">{selected.check}</p></div>
       <p className="mt-3 text-sm text-slate-600">Paste into an approved AI assistant. These are curated draft recipes, not independently benchmarked model responses. File support and tool access vary.</p>
      </div>
     </div>
    </section>
    <section id="worksheets" className="scroll-mt-24" aria-labelledby="worksheets-title">
     <h2 id="worksheets-title" className="text-2xl sm:text-3xl font-bold">Downloadable practice worksheets</h2>
     <p className="mt-2 text-sm text-slate-600">Download an editable Excel, PowerPoint or Word example, or use the plain-text worksheet. All 12 practice topics have a native Office companion. Open in a compatible app; make a copy and test formulas or data before reusing.</p>
     <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {STARTER_RESOURCES.map(r=><article key={r.id} className={panel+' flex flex-col'}><p className="text-xs font-semibold text-[#27786e]">{r.category} · {nativeResourceFor(r.id)?.format} + MD</p><h3 className="mt-2 font-bold">{r.title}</h3><p className="mt-2 text-sm text-slate-600 flex-1">{r.description}</p><div className="mt-4 grid gap-2">{nativeResourceFor(r.id)&&<a className={action} href={nativeResourceFor(r.id).file} download={nativeResourceFor(r.id).filename}>Download {nativeResourceFor(r.id).format}</a>}<a className={secondary} href={r.file} download>Download worksheet (MD)</a></div></article>)}
     </div>
    </section>
    <section id="labs" className="scroll-mt-24" aria-labelledby="labs-title">
     <h2 id="labs-title" className="text-2xl sm:text-3xl font-bold">Guided practice labs</h2><p className="mt-2 text-sm text-slate-600">Use a fictional scenario and compare your own result with the expected outcome. These optional exercises do not alter course progress.</p>
     <div className="mt-4 grid md:grid-cols-2 gap-3">
      {PRACTICAL_LABS.map(l=><details key={l.id} id={'lab-'+l.id} className={panel+' scroll-mt-24'}><summary className="cursor-pointer font-bold min-h-[44px]">{l.title} <span className="text-xs font-normal text-slate-500">· about {l.minutes} min</span></summary><p className="mt-2 text-sm">{l.objective}</p><p className="mt-3 rounded-lg bg-slate-100 p-3 text-sm"><strong>Sample:</strong> {l.fixture}</p><ol className="mt-3 space-y-2 list-decimal pl-5 text-sm">{l.steps.map(s=><li key={s}>{s}</li>)}</ol><p className="mt-4 rounded-lg bg-teal-50 p-3 text-sm"><strong>Check:</strong> {l.expected}</p><div className="mt-3 flex flex-wrap gap-2"><a href="#builder" onClick={()=>openLabPrompt(l.promptId)} className={secondary}>Use related prompt</a>{nativeResourceFor(l.id)&&<a className={action} href={nativeResourceFor(l.id).file} download={nativeResourceFor(l.id).filename}>Download {nativeResourceFor(l.id).format}</a>}</div></details>)}
     </div>
    </section>
    <section className={panel}><h2 className="text-xl font-bold">Choose the capability, not just the model name</h2><p className="mt-2 text-sm text-slate-600">Start with a capable, approved assistant. For Office files, verify native export and compatibility. For longer reasoning, compare results on the same synthetic example.</p><div className="mt-3 flex flex-wrap gap-4"><Link className="font-semibold text-[#27786e] underline" href="/ai-model-guide">Current model and tool guide</Link><Link className="font-semibold text-[#27786e] underline" href="/prompt-lab">Explore the original Prompt Lab</Link><Link className="font-semibold text-[#27786e] underline" href="/curriculum">View learning paths</Link></div></section>
   </div>
  </main>
  <Footer/>
 </>
}

