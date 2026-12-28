import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Clipboard, Clock, Download, Lightbulb, ShieldAlert, BookOpen } from 'lucide-react'
import { Logo } from './ui'
import { completedLessons } from '../data/module-preview.mjs'
import { MODULE_RESOURCES } from '../data/module-resources.mjs'
import ui from '../styles/ModuleLearningShell.module.css'

function ModuleMap({lessons,activeId,completedIds,onSelect}){
 return <ol className={ui.lessonList}>
  {lessons.map((lesson,index)=>{
   const current=activeId===lesson.id, done=completedIds.includes(lesson.id)
   return <li key={lesson.id}><button type="button" className={ui.lessonButton} aria-current={current?'step':undefined} onClick={()=>onSelect(lesson.id)}>
    <span className={ui.step} data-done={done}>{done?<Check size={15} aria-hidden="true"/>:index+1}</span>
    <span className={ui.lessonLabel}><strong>{lesson.title}</strong><small>{lesson.duration} · {current?'Current lesson':done?'Completed':'Not started'}</small></span>
   </button></li>
  })}
 </ol>
}
function ReadingOutline({lesson}){
 return <nav aria-label="In this lesson" className={ui.outline}>
  <a href="#learning-outcomes">Learning outcomes</a>
  {lesson.sections.map(s=><a key={s.id} href={'#'+s.id}>{s.title}</a>)}
  <a href="#practice">Try it yourself</a><a href="#module-resources">Module resources</a><a href="#lesson-recap">What you’ve covered</a><a href="#knowledge-check">Quick knowledge check</a>
 </nav>
}
function ModuleResources({lesson}){
 return <section className={ui.resources} id="module-resources" aria-labelledby="resources-heading">
  <div className={ui.resourcesHead}><div><h2 id="resources-heading">Module resources</h2><p>Keep the practical materials and revisit them offline. All four preview resources use fictional data.</p></div><a className={ui.primary} href="/module-preview?download=module-pack" download><Download size={18} aria-hidden="true"/> Download module pack <small>ZIP · 4 files</small></a></div>
  <div className={ui.resourceGrid}>{MODULE_RESOURCES.map(item=><a key={item.id} className={ui.resource} href={'/module-preview?download='+item.id} download><Download size={20} aria-hidden="true"/><span><strong>{item.name}</strong><small>{item.format}{item.lessonIds.includes(lesson.id)?' · Relevant to this lesson':''}</small><span>{item.description}</span></span></a>)}</div>
  <div className={ui.extraResource}><strong>More Office practice</strong><a className={ui.resource} href="/practical-toolkit/native/formula-lab.xlsx" download><Download size={20} aria-hidden="true"/><span><strong>Excel formula lab</strong><small>XLSX · Free Toolkit workbook (separate from module pack)</small></span></a></div>
 </section>
}
function LessonRecap({lesson}){
 return <section className={ui.recap} id="lesson-recap" aria-labelledby="recap-heading">
  <div className={ui.sectionMarker}><Check size={19} aria-hidden="true"/> LESSON RECAP</div>
  <h2 id="recap-heading">What you’ve covered</h2>
  <ul className={ui.checkList}>{lesson.recap.map(point=><li key={point}><Check size={17} aria-hidden="true"/><span>{point}</span></li>)}</ul>
 </section>
}
function KnowledgeCheck({check}){
 const [choice,setChoice]=useState(null)
 return <section className={ui.checkCard} id="knowledge-check" aria-labelledby="check-heading">
  <h2 id="check-heading">Quick knowledge check</h2>
  <p>{check.question}</p>
  <div className={ui.options}>{check.options.map((o,i)=><button type="button" key={o} aria-pressed={choice===i} className={ui.option} data-result={choice===i?(i===check.correct?'correct':'incorrect'):undefined} onClick={()=>setChoice(i)}>{o}</button>)}</div>
  {choice!==null&&<p className={ui.feedback} role="status">{choice===check.correct?'Correct. ':'Not quite. '}{check.explanation}</p>}
  <small>This practice question does not affect saved course scores.</small>
 </section>
}
function PromptBox({prompt}){
 const [status,setStatus]=useState('')
 const input=useRef(null)
 async function copy(){try{await navigator.clipboard.writeText(prompt);setStatus('Prompt copied.')}catch{input.current?.focus();input.current?.select();setStatus('Prompt selected. Use your device’s copy command.')}}
 return <div className={ui.prompt}><div className={ui.promptHead}><strong>Example prompt</strong><button type="button" onClick={copy}><Clipboard size={15} aria-hidden="true"/> Copy</button></div><textarea ref={input} aria-label="Example prompt" value={prompt} readOnly rows={5}/><span role="status">{status}</span></div>
}
function Section({section}){
 const CalloutIcon=section.callout?.kind==='caution'?ShieldAlert:Lightbulb
 return <section className={ui.contentSection} id={section.id}>
  <h2>{section.title}</h2>
  {section.paragraphs.map(p=><p key={p}>{p}</p>)}
  {section.steps&&<ol className={ui.steps}>{section.steps.map(s=><li key={s}>{s}</li>)}</ol>}
  {section.table&&<div className={ui.tableWrap}><table><thead><tr>{section.table.headers.map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{section.table.rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c}</td>)}</tr>)}</tbody></table></div>}
  {section.prompt&&<PromptBox prompt={section.prompt}/>}
  {section.callout&&<div className={ui.callout} data-kind={section.callout.kind}><CalloutIcon size={22} aria-hidden="true"/><div><strong>{section.callout.title}</strong><p>{section.callout.text}</p></div></div>}
 </section>
}
export default function ModuleLearningShell({module}){
 const lessons=module.lessons
 const [activeId,setActiveId]=useState(lessons[0].id)
 const [completedIds,setCompletedIds]=useState([])
 const [mobileMapOpen,setMobileMapOpen]=useState(false)
 const heading=useRef(null)
 const moveFocus=useRef(false)
 const index=lessons.findIndex(l=>l.id===activeId),lesson=lessons[index]
 const covered=completedLessons(lessons,completedIds),percent=Math.round(covered.length/lessons.length*100)
 function navigate(id){setMobileMapOpen(false);if(id===activeId)return;moveFocus.current=true;setActiveId(id)}
 useEffect(()=>{if(moveFocus.current){moveFocus.current=false;heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}},[activeId])
 function reset(){setCompletedIds([]);navigate(lessons[0].id)}
 function complete(){if(!completedIds.includes(activeId))setCompletedIds(ids=>ids.includes(activeId)?ids:[...ids,activeId])}
 const mapProps={lessons,activeId,completedIds,onSelect:navigate}
 return <main className={ui.root} data-testid="module-learning-preview">
  <header className={ui.topbar}><div className={ui.topInner}><Logo tone="light" size="md"/><div className={ui.topActions}><span>Learning experience preview</span><Link href="/practical-toolkit">Practical Toolkit <ArrowRight size={15} aria-hidden="true"/></Link></div></div></header>
  <div className={ui.container}>
   <section className={ui.moduleHeader} aria-label="Module overview">
    <div><span className={ui.eyebrow}><BookOpen size={17} aria-hidden="true"/> LEARN BY DOING</span><h1>{module.title}</h1><p>{module.description}</p></div>
    <div className={ui.progressPanel}><div><strong>Module progress</strong><span aria-live="polite" data-testid="progress-text">{covered.length} of {lessons.length} lessons</span></div><div className={ui.progressTrack} role="progressbar" aria-label="Module progress" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><span style={{width:percent+'%'}}/></div><small>Demo progress only — not saved to your account.</small></div>
   </section>
   <div className={ui.layout}>
    <aside className={ui.leftRail} aria-label="Module lessons" data-testid="desktop-module-map"><div className={ui.leftCard}><h2>Your module</h2><p>Jump to any lesson and see your progress.</p><ModuleMap {...mapProps}/><a className={ui.railDownload} href="#module-resources"><Download size={18} aria-hidden="true"/> Module resources</a><div className={ui.railBottom}><strong>By the end</strong><p>{module.outcome}</p></div></div></aside>
    <div className={ui.reading}>
     <details data-testid="mobile-module-map" className={ui.mobileMap} open={mobileMapOpen} onToggle={e=>setMobileMapOpen(e.currentTarget.open)}><summary><span>Module lessons <small>({index+1} of {lessons.length})</small></span><ChevronDown size={18} aria-hidden="true"/></summary><ModuleMap {...mapProps}/><a className={ui.railDownload} href="#module-resources" onClick={()=>setMobileMapOpen(false)}><Download size={18} aria-hidden="true"/> Module resources</a></details>
     <article key={lesson.id} className={ui.article} aria-labelledby="lesson-title">
      <header className={ui.lessonHead}><div className={ui.meta}><span>Lesson {index+1} of {lessons.length}</span><span><Clock size={16} aria-hidden="true"/> {lesson.duration}</span>{completedIds.includes(activeId)&&<span className={ui.done}><Check size={15} aria-hidden="true"/> Complete</span>}</div><h2 id="lesson-title" tabIndex={-1} ref={heading}>{lesson.title}</h2><p>{lesson.intro}</p></header>
      <details data-testid="mobile-reading-outline" className={ui.mobileOutline}><summary>In this lesson <ChevronDown size={18} aria-hidden="true"/></summary><ReadingOutline lesson={lesson}/></details>
      <section id="learning-outcomes" className={ui.outcomes}><h2>What you’ll be able to do</h2><ul className={ui.checkList}>{lesson.outcomes.map(o=><li key={o}><span className={ui.outcomeDot} aria-hidden="true"/><span>{o}</span></li>)}</ul></section>
      {lesson.sections.map(s=><Section key={s.id} section={s}/>)}
      <section id="practice" className={ui.practice}><h2>Try it yourself</h2><p>{lesson.practice}</p>{lesson.resource&&<a className={ui.resource} href={lesson.resource.href} download><Download size={20} aria-hidden="true"/><span><strong>{lesson.resource.title}</strong><small>{lesson.resource.description}</small></span><ArrowRight size={18} aria-hidden="true"/></a>}<Link href="/practical-toolkit">Explore more practice tasks in the Toolkit <ArrowRight size={15} aria-hidden="true"/></Link></section>
      <ModuleResources lesson={lesson}/>
      <LessonRecap lesson={lesson}/>
      <KnowledgeCheck check={lesson.check}/>
      <section className={ui.moduleRecap} aria-labelledby="module-recap-title">
       <h2 id="module-recap-title">What you’ve covered so far</h2>
       {covered.length?<><p>{covered.length} completed {covered.length===1?'lesson':'lessons'} in this module. Revisit any topic to refresh your understanding.</p><ul>{covered.map(l=><li key={l.id}><button type="button" onClick={()=>navigate(l.id)}><Check size={16} aria-hidden="true"/><span>{l.title}</span></button><p>{l.recap[0]}</p></li>)}</ul></>:<p>No lessons marked complete yet. Your completed topics will appear here as you go.</p>}
       {covered.length===lessons.length&&<p className={ui.finish}>Module review complete. You can revisit any lesson or try the real-world exercise again.</p>}
      </section>
      <footer className={ui.lessonFooter}>
       <button type="button" className={ui.secondary} disabled={index===0} onClick={()=>navigate(lessons[index-1].id)}><ArrowLeft size={17} aria-hidden="true"/> Previous</button>
       <button type="button" className={ui.primary} disabled={completedIds.includes(activeId)} onClick={complete}><Check size={18} aria-hidden="true"/>{completedIds.includes(activeId)?'Lesson completed':'Mark lesson complete'}</button>
       <button type="button" className={ui.secondary} disabled={index===lessons.length-1} onClick={()=>navigate(lessons[index+1].id)}>Next lesson <ArrowRight size={17} aria-hidden="true"/></button>
      </footer>
     </article>
     <div className={ui.previewFoot}><span>Fictional sample module. No login, payment or stored learner data.</span><button type="button" onClick={reset}>Reset preview</button></div>
    </div>
    <aside className={ui.rightRail} data-testid="desktop-reading-outline"><div className={ui.rightCard}><h2>In this lesson</h2><ReadingOutline lesson={lesson}/><div className={ui.rightDivider}/><a className={ui.toolLink} href="#module-resources"><Download size={18} aria-hidden="true"/><span>Download your materials</span></a></div></aside>
   </div>
  </div>
 </main>
}
