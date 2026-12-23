import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { Logo } from '../components/ui'

// Family guide targeted content review, 8 December 2026: reporting unsafe chats and distinguishing accessibility supports from warning signs.
// Changelog 2026-12-08: refined warning signs and added service reporting, informed by https://www.esafety.gov.au/key-topics/online-tools-and-features/ai.
// Changelog 2026-12-02: clarified under-13 educational demos, sensitive records, independent maths practice and recommendation literacy; added UNESCO human-agency guidance.
// Changelog 2026-12-07: clarified age eligibility versus safety and school-approved tool use; rechecked eSafety, NSW Education and OpenAI links. UNESCO document retrieval pending.
// Changelog 2026-12-24: reconciled content onto current main; preserved current SEO canonical metadata; rechecked OpenAI, NSW Education and eSafety guidance; added disclosure example.
// Changelog 2026-12-16: transferred reviewed content onto current main; retained navigation, branding and styles. Source review date unchanged.
export const originalGuide = {
  dos: [
    "Try age-appropriate AI tools yourself; age eligibility does not guarantee suitable responses",
    "Have regular, casual conversations about AI — not one big \"talk\"",
    "Ask curious questions: \"What did you use AI for this week?\"",
    "Co-create household AI norms with your children's input",
    "Model verification habits: \"Let's check that\"",
    "Use fictional details in public AI tools. For schoolwork use approved tools; never enter sensitive records, even in NSWEduChat.",
    "Try a maths problem yourself, then ask for a hint if school rules allow. Explain your answer without AI.",
    "Invest in human activities, relationships, and social development",
    "Keep learning as tools and school rules change; use trusted sources.",
    "Respond to AI-related boundary crossings with curiosity before judgment",
  ],
  donts: [
    "Don't lead with fear; invite questions and explain risks",
    "Don't set restrictions without explaining the reasons",
    "Don't assume your child's AI use is purely for avoiding work",
    "Don't use \"have you been using AI?\" as your opening question",
    "Don't accept AI as the only authority — teach verification as a family habit",
    "Don't rely on parental controls alone; combine them with supervision and conversations.",
    "Don't continue unsafe or secretive chats; stop, tell a trusted adult and report via the service.",
    "Don't let AI-related discipline destroy the trust needed for future conversations",
    "Don't pretend to understand AI if you don't — curiosity is better than false expertise",
    "Don't treat this as a one-time conversation — it needs to evolve as the technology does",
  ],
  ages: [
    ['Ages 8–11', '"Shall I show you AI using fictional details? ChatGPT is not for under-13s; adults lead educational demos. Ages 13–17 need parental consent."'],
    ['Ages 8–11', '"Why do you think YouTube recommends certain videos? Who chooses what to watch next?"'],
    ['Ages 12–15', '"What does your school allow? Ask your teacher how to disclose AI use, e.g. AI helped outline my draft; I checked and wrote the final work."'],
    ['Ages 12–15', '"Have you ever caught AI being wrong about something?"'],
    ['Ages 16+', '"What do you think AI will mean for the career you\'re thinking about?"'],
    ['Ages 16+', '"What are you most curious about — and most concerned about — with AI?"'],
    ['All ages', '"What\'s something interesting you\'ve done with AI lately?"'],
    ['All ages', '"Is there anything about AI you\'ve been wondering about?"'],
  ],
  warnings: [
    "Difficulty explaining submitted work, using agreed learning supports",
    "Distress when unable to use AI, beyond agreed accessibility or learning supports",
    "Relying on chatbots instead of trusted people for emotional support",
    "Accepting AI responses as facts without checking",
    "Changes in mood, sleep or social activity alongside heavy AI use",
    "Distress after AI content interactions",
    "Presenting AI-generated creative work as entirely their own without acknowledgment",
    "Using AI to avoid rather than enhance — a consistent pattern, not a single instance",
  ],
  weekly: [
    '"Did you use AI for anything interesting this week?"',
    '"Was there anything AI got wrong or where it wasn\'t helpful?"',
    '"Anything about AI you\'ve been curious about or want to talk about?"',
    '"Any AI-related situations that felt complicated or unclear?"',
  ],
  weeklyChecklist: [
    "Make this a casual 5-minute conversation — not a formal review",
    "Ask from curiosity, not surveillance",
    "Share something you've learned about AI yourself",
    "Let the conversation go where the child takes it",
  ],
}
const returnPaths = {parents:['/parents','Back to parent lessons'],curriculum:['/curriculum#family-guide','Back to curriculum'],pricing:['/pricing','Back to pricing'],about:['/about','Back to About Us'],preview:['/preview','Back to free preview'],career:['/career-readiness','Back to Career Intelligence'],business:['/business-intelligence','Back to Business AI Intelligence']}

export default function ParentGuide() {
  const {query}=useRouter()
  const destination=typeof query.from==='string'&&Object.prototype.hasOwnProperty.call(returnPaths,query.from)?returnPaths[query.from]:['/#learning-tracks','Back to learning paths']
  return <>
    <Head>
      <title>AI Safety for Kids | Printable Guide for Parents | LeO AI</title>
      <meta name="description" content="The complete AI at Home parent guide: do's, don'ts, age-based conversation starters, warning signs and weekly check-in checklist. Printable A4."/>
    <link rel="canonical" href="https://www.learningonline.ai/parent-guide" />
      </Head>
    <div className="screenTools">
      <Logo tone="light" size="sm" />
      <Link href={destination[0]}>← {destination[1]}</Link>
      <button type="button" onClick={()=>window.print()}>Print or save as PDF</button>
    </div>
    <main className="guide" aria-label="AI at Home — Parent Guide">
      <article className="paper firstPage">
        <header className="compactHeader">
          <p className="eyebrow"><Logo size="xs" linked={false} tone="light" /> <span>· learningonline.ai</span></p>
          <h1>AI at Home</h1>
          <p className="subtitle">Parent Guide</p>
          <p className="description">A practical guide for family conversations. NSW public school students in Years 5–12 can use NSWEduChat for schoolwork; follow teacher instructions.</p>
        </header>
        <div className="principles">
          <section className="principlePanel" aria-labelledby="dos">
            <div className="sectionHead"><span className="sectionIcon green">✓</span><h2 id="dos">Do's</h2></div>
            <ul className="itemList">{originalGuide.dos.map((item,i)=>
              <li key={i}><span aria-hidden="true" className="mark good">✓</span><span>{item}</span></li>
            )}</ul>
          </section>
          <section className="principlePanel" aria-labelledby="donts">
            <div className="sectionHead"><span className="sectionIcon red">×</span><h2 id="donts">Don'ts</h2></div>
            <ul className="itemList">{originalGuide.donts.map((item,i)=>
              <li key={i}><span aria-hidden="true" className="mark bad">×</span><span>{item}</span></li>
            )}</ul>
          </section>
        </div>
        <footer className="folio"><span>AI AT HOME · PARENT GUIDE</span><span>01 / 02</span></footer>
      </article>
      <article className="paper">
        <header className="compactHeader"><p className="eyebrow"><Logo size="xs" linked={false} tone="light" /> <span>· learningonline.ai</span></p><h1>Start the conversation</h1><p className="description">Ask, listen, and keep the discussion going.</p></header>
        <section aria-labelledby="ages"><div className="sectionHead"><span className="sectionIcon blue">“</span><h2 id="ages">Conversation Starters by Age</h2></div>
          <ul className="ageList">{originalGuide.ages.map(([age,prompt],i)=><li key={i}><span className="age">{age}</span><span>{prompt}</span></li>)}</ul>
        </section>
        <section aria-labelledby="warnings"><div className="sectionHead"><span className="sectionIcon amber">!</span><h2 id="warnings">Warning Signs Worth a Conversation</h2></div>
          <ul className="simpleList">{originalGuide.warnings.map((item,i)=><li key={i}>{item}</li>)}</ul>
        </section>
        <section aria-labelledby="weekly"><div className="sectionHead"><span className="sectionIcon blue">✓</span><h2 id="weekly">Weekly Check-In Template</h2></div>
          <ol className="numbered">{originalGuide.weekly.map((item,i)=><li key={i}>{item}</li>)}</ol>
          <ul className="tickList">{originalGuide.weeklyChecklist.map((item,i)=><li key={i}><span className="emptyBox" aria-hidden="true"/>{item}</li>)}</ul>
        </section>
        <p className="description">Targeted review 24 December 2026 · Sources: <a href="https://www.esafety.gov.au/research/talking-to-machines-childrens-experiences-with-ai-assistants-and-companions">eSafety</a> · <a href="https://education.nsw.gov.au/schooling/parents-and-carers/artificial-intelligence/student-use-of-nsweduchat">NSW Education</a> · <a href="https://help.openai.com/en/articles/8313401-is-chatgpt-safe-for-all-ages">OpenAI age guidance</a> · <a href="https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research">UNESCO</a>.</p>
        <footer className="folio"><span>AI AT HOME · PARENT GUIDE</span><span>02 / 02</span></footer>
      </article>
    </main>
    <style jsx>{`
      :global(html),:global(body) { margin:0; background:#e9eef4; color:#21354a; }
      .guide { font-family:Arial,Helvetica,sans-serif; }
      .screenTools { flex-wrap:wrap; width:min(210mm,calc(100% - 32px)); margin:18px auto; display:flex; justify-content:space-between; gap:16px; align-items:center; font:600 14px Arial,sans-serif; }
      .screenTools :global(a) { color:#165b89; text-decoration:none; }
      button { background:#155a83; color:#fff; border:0; padding:12px 18px; border-radius:8px; font-weight:700; cursor:pointer; }
      .paper { box-sizing:border-box; width:210mm; min-height:297mm; padding:16mm 17mm 13mm; margin:0 auto 18px; background:#fff; box-shadow:0 5px 24px #17324a24; display:flex; flex-direction:column; }
      header { padding-bottom:12px; border-bottom:3px solid #19809b; margin-bottom:14px; }
      .eyebrow { display:flex; align-items:center; gap:6px; font-size:10px; text-transform:uppercase; font-weight:800; letter-spacing:2px; color:#187c95; margin:0 0 10px; }
      h1 { font-size:32px; line-height:1.08; margin:0; letter-spacing:-.8px; color:#17304b; }
      .subtitle { font-size:20px; color:#187c95; margin:2px 0 8px; font-weight:700; }
      .description { font-size:11.5px; color:#516779; margin:8px 0 0; line-height:1.45; }
      .compactHeader { padding-bottom:10px; margin-bottom:10px; }
      .compactHeader h1 { font-size:27px; }
      section { margin:0 0 17px; break-inside:avoid; }
      .sectionHead { display:flex; align-items:center; gap:9px; margin:0 0 7px; }
      .sectionIcon { display:inline-flex; width:23px; height:23px; justify-content:center; align-items:center; border-radius:6px; color:#fff; font:bold 15px Arial; flex-shrink:0; }
      .green { background:#27815f; }.red { background:#bc5c52; }.blue { background:#267b9a; }.amber { background:#ac7930; }
      h2 { font-size:16px; margin:0; color:#17304b; }
      ul,ol { margin:0; padding:0; }
      .itemList,.ageList,.simpleList,.tickList { list-style:none; }
      /* Page one: two symmetrical editorial columns, matching page two's header and section styles. */
      .firstPage .compactHeader { margin-bottom:17px; }
      .firstPage .subtitle { font-size:16px; margin:3px 0 4px; }
      .principles { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:17px; align-items:start; }
      .principlePanel { min-width:0; margin:0; }
      .principlePanel .sectionHead { margin-bottom:11px; padding-bottom:8px; border-bottom:1px solid #e3ecf0; }
      .itemList { display:grid; gap:6px; }
      .itemList li { display:flex; gap:9px; align-items:flex-start; min-width:0; min-height:54px; font-size:11.25px; line-height:1.38; padding:9px 10px; border:1px solid #e6eef1; border-radius:7px; background:#f6fafb; break-inside:avoid; }
      .principlePanel:nth-child(2) .itemList li { background:#fdf8f7; border-color:#f1e7e5; }
      .itemList li span:last-child { min-width:0; overflow-wrap:break-word; }
      .mark { display:inline-flex; width:17px; height:17px; flex-shrink:0; justify-content:center; align-items:center; border-radius:50%; font-size:11px; margin-top:0px; font-weight:700; }
      .good { background:#e1f0e8; color:#216d50; }.bad { background:#f8e8e7; color:#a13e3b; }
      .ageList li { display:flex; gap:10px; font-size:10.7px; line-height:1.35; padding:5px 7px; border-bottom:1px solid #edf1f4; align-items:start; }
      .ageList li:nth-child(odd) { background:#f5f9fb; }
      .age { flex:0 0 66px; color:#176d8b; font-weight:700; }
      .simpleList { display:grid; grid-template-columns:1fr 1fr; gap:5px 12px; }
      .simpleList li { font-size:10.4px; line-height:1.35; padding:6px 7px 6px 18px; position:relative; background:#fff9ee; border-radius:5px; }
      .simpleList li:before { content:'•'; position:absolute; left:8px; color:#ad762d; }
      .numbered { padding-left:24px; }
      .numbered li { font-size:10.7px; line-height:1.4; padding:3px 4px; }
      .tickList { display:grid; grid-template-columns:1fr 1fr; gap:5px 12px; padding-top:8px; }
      .tickList li { display:flex; gap:7px; font-size:10.3px; line-height:1.35; }
      .emptyBox { width:12px; height:12px; border:1px solid #267b9a; border-radius:2px; flex:0 0 12px; margin-top:1px; }
      .folio { margin-top:auto; border-top:1px solid #dfe7ec; padding-top:9px; display:flex; justify-content:space-between; font-size:9px; font-weight:700; color:#718494; }
      @page { size:A4; margin:0; }
      @media print {
        :global(html),:global(body) { width:210mm; background:#fff; print-color-adjust:exact; -webkit-print-color-adjust:exact; }
        .screenTools { display:none!important; }
        .paper { box-shadow:none; margin:0; break-after:page; page-break-after:always; min-height:297mm; }
        .paper:last-child { break-after:auto; page-break-after:auto; }
      }
      @media screen and (max-width:800px) {
        .screenTools { flex-wrap:wrap; }
        .paper { width:100%; min-height:0; padding:24px 18px; }
        .simpleList,.tickList,.principles { grid-template-columns:1fr; }
        .principles { gap:20px; }
        .itemList li { min-height:0; }
        .age { flex-basis:75px; }
      }
    `}</style>
  </>
}
