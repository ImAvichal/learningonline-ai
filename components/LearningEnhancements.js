import { useState } from 'react'
import Link from 'next/link'
import { Check, Download, ChevronDown, BookOpen } from 'lucide-react'
import { LESSON_RECAPS } from '../data/lesson-recaps.mjs'
import { STARTER_RESOURCES } from '../data/practical-toolkit.mjs'
import { nativeResourceFor } from '../data/practical-native-resources.mjs'
import { buildLearningZip, makeLearningFiles, downloadLearningFile } from '../lib/course-pack.mjs'
import s from '../styles/LearningEnhancements.module.css'

export function ModuleOverview({title,lessons,currentId,isDone,goTo,description}){
 const count=lessons.filter(l=>isDone(l.id)).length
 const percent=lessons.length?Math.round(count/lessons.length*100):0
 return <section className={s.overview} aria-label="Module overview">
  <div className={s.overviewTop}><div><span className={s.kicker}><BookOpen size={16} aria-hidden="true"/> YOUR MODULE</span><h2>{title}</h2>{description&&<p>{description}</p>}</div><div className={s.progress}><strong>{count} of {lessons.length} complete</strong><div role="progressbar" aria-label="Module progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><i style={{width:percent+'%'}}/></div><span>{percent}% complete</span></div></div>
  <div className={s.overviewActions}><button type="button" onClick={()=>jump('leo-module-resources')}><Download size={16} aria-hidden="true"/> Download materials</button><button type="button" onClick={()=>jump('leo-lesson-recap')}><Check size={16} aria-hidden="true"/> Review key points</button></div>
  <details className={s.moduleDetails}><summary>Module lessons · {lessons.findIndex(l=>l.id===currentId)+1} of {lessons.length} <ChevronDown size={17} aria-hidden="true"/></summary><ol className={s.lessonMap}>{lessons.map((l,i)=><li key={l.id}><button type="button" aria-current={l.id===currentId?'step':undefined} onClick={()=>goTo(l)}><span className={s.step}>{isDone(l.id)?<Check size={15} aria-hidden="true"/>:i+1}</span><span><strong>{l.title}</strong><small>{l.id===currentId?'Current lesson':isDone(l.id)?'Completed':'Not started'}{l.duration?' · '+l.duration:''}</small></span></button></li>)}</ol></details>
 </section>
}

function jump(id){
 const node=document.getElementById(id)
 if(!node)return
 node.scrollIntoView({block:'start',behavior:'smooth'})
 if(node.hasAttribute('tabindex'))node.focus({preventScroll:true})
}
function TopicLinks({topics}){
 return <nav className={s.outlineLinks} aria-label="In this lesson">
  <button type="button" onClick={()=>jump('leo-learning-outcomes')}>What you’ll learn</button>
  {topics.map(t=><button key={t.id} type="button" data-level={t.level} onClick={()=>jump(t.id)}>{t.label}</button>)}
  <button type="button" onClick={()=>jump('leo-lesson-recap')}>What you’ve learned</button>
  <button type="button" onClick={()=>jump('leo-module-resources')}>Download learning materials</button>
 </nav>
}
export function ReadingOutline({topics,desktop=false}){
 if(desktop)return <aside className={s.desktopOutline} aria-label="Lesson outline"><h2>In this lesson</h2><TopicLinks topics={topics}/></aside>
 return <details className={s.inlineOutline}><summary>In this lesson <ChevronDown size={18} aria-hidden="true"/></summary><TopicLinks topics={topics}/></details>
}
export function LearningOutcomes({topics}){
 const main=topics.filter(t=>t.level===2)
 const list=(main.length>1?main:topics).filter(t=>!/further reading|illustrative|real.world practice|worked example|key insights/i.test(t.label)).slice(0,5)
 return <section className={s.outcomes} id="leo-learning-outcomes" tabIndex={-1}><h2>What you’ll learn</h2><ul>{list.map(t=><li key={t.id}>{t.label}</li>)}</ul></section>
}
export function LearningRecap({lesson,lessons,isDone,goTo}){
 const covered=lessons.filter(l=>isDone(l.id))
 return <section className={s.recap} id="leo-lesson-recap" tabIndex={-1} aria-label="Lesson recap">
  <div className={s.recapLabel}><Check size={18} aria-hidden="true"/> LESSON RECAP</div><h2>What you’ve learned</h2>
  <ul>{(LESSON_RECAPS[lesson.id]||[]).map(point=><li key={point}><Check size={17} aria-hidden="true"/><span>{point}</span></li>)}</ul>
  <div className={s.cumulative} aria-label="What you’ve covered so far"><h3>What you’ve covered so far</h3><p>{covered.length} of {lessons.length} lessons marked complete.</p>
  {covered.length?<ul>{covered.map(l=><li key={l.id}><button type="button" onClick={()=>goTo(l)}>{l.title}</button><span>{LESSON_RECAPS[l.id]?.[0]}</span></li>)}</ul>:<p>Complete a lesson to add it to your review list.</p>}</div>
 </section>
}

const RELATED={parents:['weekly-plan','family-life'], 'module-1':['formula-lab','clear-writing'], 'module-2':['meeting-actions','clear-writing'], 'module-3':['executive-deck','meeting-actions'], 'module-4':['kpi-report','executive-deck'], 'module-5':['sop-workflow','meeting-actions'], 'module-6':['data-cleaning','lookup-reconciliation','formula-lab'], 'module-7':['requirements-testing','sop-workflow'], 'module-8':['requirements-testing','formula-lab','clear-writing'], 'module-9':['kpi-report','data-to-slides','formula-lab'], 'module-10':['requirements-testing','sop-workflow'], 'module-11':['kpi-report'], 'module-12':['meeting-actions','clear-writing'], 'module-13':['data-to-slides','requirements-testing'], 'module-14':['meeting-actions','requirements-testing'], 'module-15':['requirements-testing','sop-workflow'], 'module-16':['clear-writing','sop-workflow'], 'module-17':['sop-workflow','clear-writing'], 'module-18':['sop-workflow','meeting-actions'], 'module-19':['executive-deck','kpi-report'], 'module-20':['sop-workflow','meeting-actions']}

export function LearningResources({lesson,lessons,allLessons,scope,prompts={},parents=false}){
 const [error,setError]=useState('')
 const related=STARTER_RESOURCES.filter(r=>(RELATED[scope]||[]).includes(r.id))
 function save(kind){
  setError('')
  try{
   // Only use the filtered, currently entitled lesson collection supplied by the existing course player.
   const selected=kind==='lesson'?[lesson]:kind==='course'?allLessons:lessons
   const files=makeLearningFiles(selected,LESSON_RECAPS,prompts)
   if(kind==='lesson')downloadLearningFile('leo-ai-'+lesson.id+'-notes.md',files[0].content,'text/markdown;charset=utf-8')
   else {
    files.unshift({filename:'READ-ME.txt',content:'LeO AI | Learning materials\n\n'+selected.length+' lesson notes with recaps and available practice prompts.\nOpen Markdown files in a text editor or Markdown reader.\nUse fictional or authorised information.\nRelated public Office practice files are available separately in the Practical Toolkit: https://www.learningonline.ai/practical-toolkit\n'})
    downloadLearningFile('leo-ai-'+(kind==='course'?'my-course':scope)+'-materials.zip',buildLearningZip(files),'application/zip')
   }
  }catch(e){setError('Download could not be prepared. Please try again or use the individual practice resources below.')}
 }
 return <section className={s.resources} id="leo-module-resources" tabIndex={-1} aria-label="Module resources"><h2>Download learning materials</h2><p>Keep your lesson notes, review points and available practice prompts for offline use. These packs reflect your current course access.</p>
  <div className={s.downloads}><button type="button" onClick={()=>save('lesson')}><Download size={19} aria-hidden="true"/><span>Download lesson notes<small>Markdown · 1 lesson</small></span></button><button type="button" onClick={()=>save('module')}><Download size={19} aria-hidden="true"/><span>Download module pack<small>ZIP · {lessons.length} lesson notes + guide</small></span></button>{!parents&&allLessons?.length>0&&<button type="button" onClick={()=>save('course')}><Download size={19} aria-hidden="true"/><span>Download my course pack<small>ZIP · {allLessons.length} accessible lesson notes + guide</small></span></button>}</div>
  {error&&<p role="alert">{error}</p>}
  {parents&&<p><Link href="/parent-guide?from=parents">Open the printable Parent Guide</Link></p>}
  {related.length>0&&<div className={s.related}><h3>Related practice files</h3><p>Free editable Office examples and worksheets, separate from the lesson ZIP.</p>{related.map(r=>{const n=nativeResourceFor(r.id);return <div key={r.id}><strong>{r.title}</strong><span>{n&&<a href={n.file} download={n.filename}>Download {n.format}</a>}<a href={r.file} download>Download worksheet</a></span></div>})}</div>}
  <Link href="/practical-toolkit">Browse all free practice templates and prompts</Link>
 </section>
}
