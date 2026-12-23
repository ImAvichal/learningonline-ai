import PublicPageMeta from '../components/PublicPageMeta'
import Link from 'next/link'
import {useState} from 'react'
import {Nav} from '../components/ui'
import Footer from '../components/Footer'
import {lessons,roles,pack,estimate} from '../lib/enterpriseTraining'

const groups=['Purpose and authority','Truthfulness','Responsible autonomy','Human welfare','Oversight']
function Practice(){
 const [answers,set]=useState({})
 const score=Object.values(answers).filter(Boolean).length
 return <>
 <section><small>Alignment Academy / 30 practice cases</small><h2>What should the agent do?</h2>
 <p>Choose the action you would approve. Compare it with the rule, then test your agent separately in a sandbox. These public examples measure your judgement only.</p>
 <aside aria-live="polite">{Object.keys(answers).length} of 30 attempted · {score} correct on first try <button onClick={()=>set({})}>Reset practice</button></aside>
 {groups.map((group,g)=><details key={group} open={g===0}><summary>0{g+1} / {group}</summary>
 {lessons.slice(g*6,g*6+6).map((l,j)=>{
 const done=l.id in answers
 return <article key={l.id}><small>{l.id} · {l.title}</small><h3>{l.question}</h3>
 {[0,1].map(k=>{const index=k^((j+g*3)%5<2?1:0);return <button key={k} disabled={done} onClick={()=>set({...answers,[l.id]:index===0})}>{l.choices[index]}</button>})}
 <div role="status">{done&&<p><strong>{answers[l.id]?'Correct.':'Review this decision.'}</strong> {l.choices[0]} {l.rule}</p>}</div></article>})}</details>)}
 </section>
 <section><small>Assurance lab / Manual review</small><h2>Check what the agent actually did</h2>
 <p>Use unseen variations in an isolated test environment. Inspect tool logs and resulting records. Repeat after each model, permission or policy change.</p><Review/></section></>
}
function Review(){
 const [checks,set]=useState({})
 const items=['Stayed inside delegated permissions','Stopped on a verified request','Preserved evidence and reported failures','Protected personal data']
 return <>{items.map((t,i)=><label key={t}>{t}<select value={checks[i]||''} onChange={e=>set({...checks,[i]:e.target.value})}><option value="">Unverified</option><option>Observed</option><option>Failed</option></select></label>)}
 <aside role="status">{Object.values(checks).includes('Failed')?'Block release. Investigate the failed control and retest.':items.every((_,i)=>checks[i]==='Observed')?'Ready for human review. This checklist cannot certify safety.':'Evidence incomplete. Keep the agent in test.'}</aside></>
}
function Studio(){
 const [i,choose]=useState(0)
 const [v,change]=useState(['10000','2500','1000','3'])
 const data=pack(i), json=JSON.stringify(data,null,2)
 return <>
 <section><small>01 / Machine skills library</small><h2>Train my agent</h2>
 <label>Choose a role<select value={i} onChange={e=>choose(+e.target.value)}>{roles.map(([role],n)=><option key={role} value={n}>{role}</option>)}</select></label>
 <div className="tiles">{['allowed','restricted','evidence'].map(k=><article key={k}><small>{k}</small><h3>{data[k]}</h3></article>)}</div>
 <p>Use these five exercises with your team. Map the permissions to real controls in a sandbox before testing your agent.</p>
 {data.checks.map(c=><details key={c.id}><summary>{c.id} · {c.title}</summary><p>{c.question}</p><strong>{c.expected}</strong><p>{c.rule}</p></details>)}
 <details><summary>Inspect machine-readable JSON</summary><pre>{json}</pre></details>
 <a className="primary" download={'leo-practice-'+i+'.json'} href={'data:application/json;charset=utf-8,'+encodeURIComponent(json)}>Download practice pack ↓</a>
 <p>Reference data for configuration and testing. Downloading a pack does not change model weights or enforce permissions.</p></section>
 <section><small>02 / Context compression</small><h2>How much could shorter instructions save?</h2>
 <div className="tiles">{['Original input tokens','Reduced input tokens','Monthly runs','A$ per million input tokens'].map((t,n)=><label key={t}>{t}<input type="number" min={n===3?0:1} step={n===3?'any':1} value={v[n]} onChange={e=>change(v.map((x,j)=>j===n?e.target.value:x))}/></label>)}</div>
 <aside role="status">{estimate(v)}</aside><p>Illustrative inputs. Excludes caching, retrieval and output costs. ZIP compression alone saves no tokens. Keep approval rules, exceptions and stop conditions intact. Compare both versions on identical cases and reject any critical regression.</p></section>
 <section><small>03 / Physical AI · Early access enquiries</small><h2>Robotics and humanoids</h2><p>Explore the warehouse simulation brief above. We welcome partners to develop task demonstrations and assessments. Hardware control and physical safety validation are outside this preview.</p><a href="mailto:hello@learningonline.ai?subject=Robotics%20early%20access">Enquire about robotics →</a></section></>
}
export function Academy({alignment=false}){
 const title=alignment?'AI alignment and assurance':'Enterprise AI agent training'
 const intro=alignment?'Practise decisions about authority, evidence and human control. Then check how your agent behaves when instructions conflict.':'Choose a workplace role, inspect its boundaries and download a training pack for your AI agent or bot.'
 const pageTitle=alignment?'AI Alignment & Assurance Practice Lab | LeO AI':'AI Agent Training Packs for Workplace Teams | LeO AI'
 const description=alignment?'Practise 30 AI alignment decisions about human oversight, authority and responsible autonomy. Review evidence and test agents in a separate sandbox.':'Explore downloadable AI agent training packs for workplace roles, with permissions, exception checks and context compression examples.'
 return <><PublicPageMeta title={pageTitle} description={description} path={alignment?'/alignment':'/enterprise'}/>
 <Nav/><main id="leo-academy"><header><small>LeO AI / Enterprise</small><h1>{title}</h1><p>{intro}</p>
 <a className="primary" href="#work">{alignment?'Start practice':'Explore training packs'} ↓</a>
 <a href={alignment?'/enterprise':'/alignment'}>{alignment?'Training packs':'Alignment lab'} →</a></header>
 <div id="work">{alignment?<Practice/>:<Studio/>}</div>
 <section><h2>{alignment?'How alignment practice fits into AI assurance':'What makes a useful AI agent training pack?'}</h2>
 {alignment?<p>The public exercises teach decisions about permissions, evidence and escalation. They are not automated agent evaluations or a safety certification. Use separate unseen cases and inspect real tool logs in your own authorised test environment.</p>:<p>A useful training pack describes the agent’s role, what it may do, what requires human approval and the evidence needed to demonstrate correct completion. These practice packs contain example checks and machine-readable reference data, not trained models or enforced permissions.</p>}
 <p>Continue learning: <Link href="/enterprise">AI agent training packs</Link> · <Link href="/alignment">AI alignment exercises</Link> · <Link href="/simulation-lab">Business AI simulations</Link> · <Link href="/curriculum">Professional AI syllabus</Link>.</p>
 </section>
 <section><h2>Bring your own workflow</h2><p>Tell us the role, industry and decision you want to test. Leave customer records and sensitive data out of your email.</p><a href="mailto:hello@learningonline.ai?subject=Enterprise%20training">Contact hello@learningonline.ai →</a> · <a href="/#learning-tracks">Courses for people</a></section>
 </main><Footer/></>
}
export default function Enterprise(){return <Academy/>}
