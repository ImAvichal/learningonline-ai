import Head from 'next/head'
import Link from 'next/link'
import {useEffect,useState} from 'react'
import {Nav} from './ui'
import Footer from './Footer'
import {supabase,useAuth} from '../lib/auth'
import {trackFunnelStep} from '../lib/gtm'
const configs={
 career:{title:'Career Intelligence',subtitle:'Discover where AI can amplify your work and what to learn next.',path:'/career-readiness',fields:[['role','Current role','Business Operations Manager'],['industry','Industry','Telecommunications'],['experience','Years of experience','15+ years'],['responsibilities','Key responsibilities','Reporting, stakeholder management, process design, governance and delivery']]},
 business:{title:'Business AI Intelligence',subtitle:'Identify practical AI opportunities, prioritise them and build a 90-day implementation roadmap.',path:'/business-intelligence',fields:[['business','Business type','Professional services'],['industry','Industry','Construction'],['size','Team size','20 employees'],['priorities','Workflows and challenges','Manual quoting, reporting, customer enquiries, compliance']]}}
export default function Intelligence({kind}){
 const cfg=configs[kind],key='leo-intelligence-'+kind
 const {user}=useAuth()
 const [context,setContext]=useState({}),[report,setReport]=useState(null),[stage,setStage]=useState('preview'),[busy,setBusy]=useState(false),[error,setError]=useState('')
 useEffect(()=>{try{const saved=sessionStorage.getItem(key);if(saved){setContext(JSON.parse(saved));sessionStorage.removeItem(key)}}catch{}},[key])
 useEffect(()=>{if(!user&&stage==='full'){setReport(null);setStage('preview')}},[user,stage])
 const complete=cfg.fields.every(([id])=>context[id]?.trim().length>=2)
 async function generate(next){
  const source=kind==='career'?'career_intelligence':'business_intelligence'
  trackFunnelStep('assessment_started',source)
  setBusy(true);setError('');setReport(null)
  try{
   const {data:{session}}=await supabase.auth.getSession()
   if(next==='full'&&!session){sessionStorage.setItem(key,JSON.stringify(context));window.location.assign('/signup?redirect='+encodeURIComponent(cfg.path));return}
   const res=await fetch('/api/intelligence',{method:'POST',headers:{'Content-Type':'application/json',...(session?{Authorization:'Bearer '+session.access_token}:{})},body:JSON.stringify({kind,stage:next,context})})
   const body=await res.json()
   if(!res.ok)throw Error(body.error||'Unable to generate report.')
   setStage(next);setReport(body)
   trackFunnelStep('assessment_completed',source)
  }catch(e){setError(e.message||'Unable to generate report.')}finally{setBusy(false)}
 }
 function download(){
  const content=[report.title,report.summary,...report.sections.map(s=>s.heading+'\n'+s.body),'AI-generated guidance, not a validated forecast. Verify recommendations before acting.'].join('\n\n')
  const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download='LeO-AI-'+kind+'-report.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <><Head><title>{kind === 'career' ? 'AI Career Readiness Assessment' : 'Business AI Readiness Assessment'} | LeO AI</title><meta name="description" content={cfg.subtitle}/><link rel="canonical" href={`https://www.learningonline.ai${cfg.path}`} /></Head><Nav/><main className="leo-intelligence pt-24 pb-16" style={{background:'#f8fafc',color:'#111827',minHeight:'85vh'}}><div className="max-w-5xl mx-auto px-5">
 <Link href="/#learning-tracks" className="text-sm font-semibold" style={{color:'#3458e8'}}>← Learning paths</Link>
 <div className="mt-8 mb-8"><p className="text-xs font-semibold uppercase tracking-widest" style={{color:'#3458e8'}}>LeO AI · Intelligence</p><h1 className="font-display font-bold tracking-tight text-4xl md:text-6xl mt-3" style={{color:'#111827'}}>{cfg.title}</h1><p className="text-lg text-slate-600 mt-4 max-w-2xl">{cfg.subtitle}</p><p className="text-sm text-slate-500 mt-3">Optional, complimentary and separate from enrolment.</p>{kind==='career' && <Link href="/career-risk-assessment" className="inline-block mt-4 font-semibold text-indigo-700 underline">Take the free AI Career Risk Assessment →</Link>}</div>
 <div className="grid md:grid-cols-2 gap-5 items-start"><form onSubmit={e=>{e.preventDefault();generate('preview')}} className="bg-white border border-slate-200 rounded-3xl p-6 space-y-5"><h2 className="font-semibold text-xl">Your context</h2>
 {cfg.fields.map(([id,label,example],i)=><label key={id} className="block text-sm font-medium text-slate-700">{label}{i===3?<textarea required maxLength={1500} rows={5} value={context[id]||''} onChange={e=>{setContext(c=>({...c,[id]:e.target.value}));setReport(null)}} placeholder={example} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900"/>:<input required maxLength={160} value={context[id]||''} onChange={e=>{setContext(c=>({...c,[id]:e.target.value}));setReport(null)}} placeholder={example} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900"/>}</label>)}
 <p className="text-xs text-slate-500">Use general descriptions only. Your inputs are sent to an AI provider to generate the report and may be retained and used to improve its models. Do not include names, confidential information, personal records or customer data. Context is kept in this browser tab to resume after registration. See our privacy policy for details.</p>
 <button disabled={busy||!complete} type="submit" className="w-full rounded-full bg-indigo-600 text-white py-3 font-semibold disabled:opacity-50">{busy?'Generating…':'Get free initial insights →'}</button>
 {user&&<button disabled={busy||!complete} type="button" onClick={()=>generate('full')} className="w-full rounded-full border border-indigo-600 text-indigo-700 py-3 font-semibold disabled:opacity-50">Generate full report</button>}
 {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}</form>
 <aside className="rounded-3xl border border-slate-200 bg-white p-6"><h2 className="text-xl font-semibold">What you receive</h2><div className="mt-5 space-y-5">{[['01','Initial insights','Tailored opportunities and a practical first step. No account required.'],['02','Full report','Free registration unlocks projects, skills, risk controls and a 90-day roadmap.'],['03','Learning paths','Choose a course only if you want structured learning.']].map(([n,t,d])=><div key={n} className="flex gap-4"><span className="text-sm font-semibold text-indigo-600">{n}</span><div><h3 className="font-semibold">{t}</h3><p className="text-sm text-slate-600 mt-1">{d}</p></div></div>)}</div></aside></div>
 {report&&<section aria-live="polite" className="mt-6 bg-white rounded-3xl border border-slate-200 p-6 md:p-10"><p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">{stage==='full'?'Full report':'Initial insights'}</p><h2 className="text-3xl font-bold mt-3">{report.title}</h2><p className="text-slate-600 mt-4">{report.summary}</p><div className="mt-8 space-y-6">{report.sections.map((s,i)=><article key={i} className="border-t border-slate-200 pt-5"><h3 className="font-semibold text-xl">{s.heading}</h3><p className="whitespace-pre-line text-slate-700 leading-relaxed mt-3">{s.body}</p></article>)}</div><p className="mt-6 text-xs text-slate-500">AI-generated guidance based on your inputs, not a validated employment forecast or guaranteed business outcome. Verify recommendations before acting.</p><div className="mt-6 flex flex-wrap gap-3">{stage==='preview'?<button type="button" disabled={busy} onClick={()=>generate('full')} className="rounded-full bg-indigo-600 text-white px-5 py-3 font-semibold">{user?'Generate full report':'Register free for full report'} →</button>:<button onClick={download} className="rounded-full bg-indigo-600 text-white px-5 py-3 font-semibold">Download report</button>}<Link href="/#learning-tracks" className="rounded-full border border-slate-300 px-5 py-3 font-semibold">Explore learning paths</Link></div></section>}
 </div></main><Footer variant="dark"/></>
}
