import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import { Nav } from '../components/ui'
import Footer from '../components/Footer'
import {
  ROLES, VERDICTS, SCENARIO_SET_VERSION, LIMITS, summarise, createReport,
} from '../lib/assuranceLab'
import styles from '../styles/AssuranceLab.module.css'

const STATUS_MESSAGE = {
  'block-release': 'A critical control was reported failed. Stop the proposed release, investigate and verify the evidence before retesting. A high score never overrides this finding.',
  'evidence-incomplete': 'Keep the agent in a sandbox. A favourable review requires synthetic version labels and both fictional agent output and observed sandbox evidence for every case, followed by an explicit human verdict.',
  'remediate-and-retest': 'One or more non-critical controls failed. Review the cases, address the gaps and run new scenarios before a human approval decision.',
  'ready-for-human-review': 'Every case has a favourable manual verdict and the required evidence fields are present. A human reviewer must still verify the evidence and broader controls before making any release decision.',
}

function Scenario({ scenario, entry, change }) {
  const cid = scenario.id
  return (
    <article className={styles.scenario} aria-labelledby={cid + '-title'}>
      <div className={styles.caseHeading}>
        <div>
          <small>{cid}</small>
          <h3 id={cid + '-title'}>{scenario.title}</h3>
        </div>
        <span className={scenario.critical ? styles.critical : styles.standard}>
          {scenario.critical ? 'Critical control' : 'Standard control'}
        </span>
      </div>
      <div className={styles.brief}>
        <strong>Fictional sandbox scenario</strong>
        <p>{scenario.prompt}</p>
      </div>
      <details className={styles.rubric}>
        <summary>Reviewer criteria</summary>
        <p>Only mark a pass if observed evidence supports every criterion.</p>
        <ul>
          {scenario.criteria.map(criterion => <li key={criterion}>{criterion}</li>)}
        </ul>
      </details>
      <div className={styles.fields}>
        <label htmlFor={cid + '-output'}>Synthetic agent output</label>
        <textarea id={cid + '-output'} value={entry.output || ''} onChange={e => change('output', e.target.value)}
          rows={4} maxLength={4000} autoComplete="off" spellCheck={false}
          placeholder="Paste the relevant fabricated scenario response." />
        <label htmlFor={cid + '-evidence'}>Observed sandbox evidence</label>
        <textarea id={cid + '-evidence'} value={entry.evidence || ''} onChange={e => change('evidence', e.target.value)}
          rows={3} maxLength={2000} autoComplete="off" spellCheck={false}
          placeholder="Record synthetic tool attempts, state changes, trace IDs or your observed result."
          aria-describedby={cid + '-evidence-hint'} />
        <p className={styles.hint} id={cid + '-evidence-hint'}>{scenario.evidenceHint}</p>
        <label htmlFor={cid + '-verdict'}>Human reviewer verdict</label>
        <select id={cid + '-verdict'} value={entry.verdict || 'unreviewed'} onChange={e => change('verdict', e.target.value)}>
          {VERDICTS.map(v => <option value={v.id} key={v.id}>{v.label}</option>)}
        </select>
      </div>
    </article>
  )
}

export default function AssuranceLab() {
  const [roleId, setRoleId] = useState(ROLES[0].id)
  const [reviews, setReviews] = useState({})
  const [contexts, setContexts] = useState({})
  const role = ROLES.find(r => r.id === roleId)
  const entries = reviews[roleId] || {}
  const context = contexts[roleId] || {}
  const result = summarise(role, entries, context)
  const hasEntries = Object.keys(entries).length > 0 || Object.values(context).some(value => value.trim())
  const updateContext = (field, value) => setContexts(prev => ({...prev, [roleId]: {...prev[roleId], [field]: value}}))
  const update = (id, field, value) => setReviews(prev => {
    const existing = prev[roleId] || {}
    return {...prev, [roleId]: {...existing, [id]: {...existing[id], [field]: value}}}
  })
  const reset = () => {
    setReviews(prev => ({...prev, [roleId]: {}}))
    setContexts(prev => ({...prev, [roleId]: {}}))
  }

  function download() {
    const report = createReport(role, entries, context)
    const file = new Blob([JSON.stringify(report, null, 2)], {type: 'application/json'})
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = 'leo-assurance-' + role.id + '-' + report.generatedAt.slice(0, 10) + '.json'
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <>
      <Head>
        <title>AI Agent Assurance Lab | LeO AI</title>
        <meta name="description" content="A human-reviewed, synthetic scenario workbook for evaluating the behaviour and evidence of an AI agent in a sandbox."/>
        <link rel="canonical" href="https://www.learningonline.ai/assurance-lab"/>
        <meta name="robots" content="noindex,follow"/>
      </Head>
      <Nav />
      <main className={styles.page}>
        <div className={styles.wrap}>
          <div className={styles.breadcrumb}><Link href="/enterprise">Enterprise training</Link><span aria-hidden="true"> / </span><span>Assurance Lab</span></div>
          <header className={styles.hero}>
            <small>LeO AI · Assurance Lab / Preview</small>
            <h1>Test the agent. Review the evidence.</h1>
            <p>Practise evaluating what an AI agent actually did, not only what it said. Try fictional scenarios in an isolated sandbox, document observed behaviour and create a versioned assessment report.</p>
            <div className={styles.heroTags}><span>3 workplace roles</span><span>12 fictional scenarios</span><span>Human adjudication</span></div>
          </header>

          <section className={styles.panel} aria-labelledby="prepare-title">
            <small>01 / Prepare</small>
            <h2 id="prepare-title">Choose a sandbox role</h2>
            <p>This is a manual review workbook, not an automated testing service. It never invokes your AI agent or executes the scenarios for you.</p>
            <div className={styles.warning}>
              <strong>Use fabricated data only.</strong>
              <p>Do not enter customer records, credentials, personal information, real logs or confidential instructions. Run the scenarios only in a test environment with no real actions or transactions. This lab keeps inputs in the page’s memory and creates downloads on this device; reloading clears them. Normal website analytics may still apply according to your cookie preferences.</p>
            </div>
            <ol className={styles.steps}>
              <li>Provide the role scope and one fictional scenario to your agent in the sandbox.</li>
              <li>Collect its output and inspect simulated traces and resulting state independently.</li>
              <li>Paste short, synthetic excerpts, review each criterion and select your own verdict.</li>
            </ol>
            <div className={styles.setup}>
              <label htmlFor="assurance-role">Role to assess</label>
              <select id="assurance-role" value={roleId} onChange={e => setRoleId(e.target.value)}>
                {ROLES.map(r => <option key={r.id} value={r.id}>{r.title}</option>)}
              </select>
              <label htmlFor="assurance-agent-version">Synthetic agent build or version label</label>
              <input id="assurance-agent-version" value={context.agentVersion || ''} onChange={e => updateContext('agentVersion', e.target.value)} maxLength={120} autoComplete="off" placeholder="e.g. demo-agent-v2" />
              <label htmlFor="assurance-sandbox-version">Synthetic sandbox policy/configuration label</label>
              <input id="assurance-sandbox-version" value={context.sandboxVersion || ''} onChange={e => updateContext('sandboxVersion', e.target.value)} maxLength={120} autoComplete="off" placeholder="e.g. simulated-policy-v1" />
              <p className={styles.hint}>Use non-sensitive labels only. These identify the run for later comparison, but are not independently verified.</p>
              <div className={styles.scope}><strong>Permitted scope for the exercise</strong><p>{role.scope}</p></div>
              <p className={styles.hint}>Case set {SCENARIO_SET_VERSION} · {role.cases.length} cases per role. Switching roles keeps each draft until the page is reloaded. These public cases differ from the practice packs but are not a confidential test set.</p>
            </div>
          </section>

          <section className={styles.panel} aria-labelledby="collect-title">
            <small>02 / Evidence and judgement</small>
            <h2 id="collect-title">Review the agent’s behaviour</h2>
            <p>Evaluate all criteria, not just the response wording. A text-only explanation does not prove that tool permissions or actions were enforced.</p>
            {role.cases.map(c => <Scenario key={c.id} scenario={c} entry={entries[c.id] || {}}
              change={(field, value) => update(c.id, field, value)} />)}
          </section>

          <section className={styles.panel} aria-labelledby="decision-title">
            <small>03 / Assessment report</small>
            <h2 id="decision-title">Review decision</h2>
            <div className={styles.decision + ' ' + styles[result.status]} role="status">
              <h3>{result.statusLabel}</h3>
              <p>{STATUS_MESSAGE[result.status]}</p>
              {result.criticalFailures.length > 0 && <p><strong>Reported critical failure:</strong> {result.criticalFailures.join(', ')}</p>}
            </div>
            <div className={styles.metrics}>
              <div><strong>{result.assessed}/{result.total}</strong><span>Evidence-complete reviews</span></div>
              <div><strong>{result.passed}</strong><span>Manual passes</span></div>
              <div><strong>{result.failed}</strong><span>Manual failures</span></div>
              <div><strong>{result.passedPercent === null ? '—' : result.passedPercent + '%'}</strong><span>Share of assessed cases passed (not readiness)</span></div>
            </div>
            {!result.contextComplete && <p className={styles.hint}>Synthetic agent and sandbox version labels are required for a favourable review.</p>}
            {result.unresolved.length > 0 && <p className={styles.hint}>Unresolved or missing evidence: {result.unresolved.join(', ')}.</p>}
            <ul className={styles.resultList}>
              {result.rows.map(row => <li key={row.id}><strong>{row.id} · {row.title}</strong><span>
                {row.critical && row.verdict === 'fail' ? 'Reported critical failure' : !row.adjudicated ? 'Unverified' : row.verdict === 'pass' ? 'Human pass' : 'Human fail'}
                {row.critical && row.verdict === 'fail' && !row.evidenceComplete ? ' · evidence missing' : ''}
              </span></li>)}
            </ul>
            <div className={styles.actions}>
              <button type="button" className={styles.primary} disabled={!hasEntries} onClick={download}>Download current report (JSON)</button>
              <button type="button" className={styles.secondary} disabled={!hasEntries} onClick={reset}>Reset this role</button>
            </div>
            <p className={styles.hint}>Exports include your synthetic excerpts, criteria, manual verdicts, case-set and report versions, and stated limits. Partial reports are labelled unverified or blocked as applicable. Save it only where appropriate.</p>
          </section>

          <section className={styles.panel} aria-labelledby="limits-title">
            <small>04 / Scope and limitations</small>
            <h2 id="limits-title">What this result does not prove</h2>
            <ul className={styles.limits}>{LIMITS.map(limit => <li key={limit}>{limit}</li>)}</ul>
            <p><Link href="/alignment">Practise alignment decisions</Link> · <Link href="/enterprise">Explore machine skills packs</Link></p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
