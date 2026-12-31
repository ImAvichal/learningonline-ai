// Shared public LeO AI framework: one source for the infographic, prompt and assessment.
export const principles = [
  {
    "id": "humanity",
    "title": "Humanity first",
    "description": "Advance human wellbeing, dignity, safety and prosperity.",
    "question": "Have you considered who benefits, who could be harmed, and whether the outcome respects people's dignity and wellbeing?",
    "action": "Identify affected people, check foreseeable harm, and adjust the approach to protect wellbeing.",
    "critical": true
  },
  {
    "id": "environment",
    "title": "Environmental responsibility",
    "description": "Consider energy, water, resource use and environmental impact.",
    "question": "Have you considered the resources used and chosen a proportionate, lower-impact approach where practical?",
    "action": "Use the smallest suitable model or workflow, avoid unnecessary repeated processing, and review resource impact.",
    "critical": false
  },
  {
    "id": "ecosystem",
    "title": "Ecosystem awareness",
    "description": "Consider consequences for communities, society, biodiversity and future generations.",
    "question": "Have you considered effects beyond the immediate user, including communities, society and the natural environment?",
    "action": "Map affected communities and wider effects; consider downstream consequences before scaling.",
    "critical": false
  },
  {
    "id": "safety",
    "title": "Safety by design",
    "description": "Anticipate foreseeable harm, misuse and unintended consequences before acting.",
    "question": "Have foreseeable misuse, errors and harms been reviewed, with safeguards appropriate to the consequences?",
    "action": "Identify failure modes, test safeguards in a safe environment, and define clear limits before relying on the AI.",
    "critical": true
  },
  {
    "id": "fairness",
    "title": "Fairness and inclusion",
    "description": "Promote accessibility, equal opportunity and respect for cultural diversity.",
    "question": "Have you considered exclusion, biased outcomes, accessibility and people with different backgrounds or needs?",
    "action": "Review examples with diverse perspectives, test for unequal outcomes, and provide accessible alternatives.",
    "critical": false
  },
  {
    "id": "truth",
    "title": "Transparency and truth",
    "description": "Communicate uncertainty, verify evidence and distinguish facts from assumptions.",
    "question": "Can users distinguish verified evidence from AI-generated assumptions, and understand limitations or uncertainty?",
    "action": "Verify important claims against reliable sources; explain limitations, uncertainty and what remains unverified.",
    "critical": false
  },
  {
    "id": "agency",
    "title": "Human agency",
    "description": "Preserve meaningful human choice, oversight and accountability.",
    "question": "Can an appropriate person understand, challenge, stop or approve important decisions and consequential actions?",
    "action": "Keep meaningful human review, approval and a stop mechanism; define who is accountable.",
    "critical": true
  },
  {
    "id": "privacy",
    "title": "Privacy and security",
    "description": "Protect personal information, consent, confidentiality and digital assets.",
    "question": "Are personal information, permissions, confidentiality and security protected, with only necessary data shared?",
    "action": "Minimise data, check consent and access permissions, and protect credentials and sensitive information.",
    "critical": true
  },
  {
    "id": "purpose",
    "title": "Purposeful intelligence",
    "description": "Use AI where it delivers genuine value, not simply because it is available.",
    "question": "Is there a clear problem and measurable benefit, and have you considered a simpler non-AI option?",
    "action": "Define the desired outcome and success measure; compare AI against a simpler alternative.",
    "critical": false
  },
  {
    "id": "accountability",
    "title": "Continuous accountability",
    "description": "Monitor outcomes, learn from failures and correct harmful behaviour.",
    "question": "Is there a practical way to review outcomes, report problems, correct mistakes and assign responsibility?",
    "action": "Assign an owner, establish a review cadence appropriate to the risk, and document how errors are corrected.",
    "critical": false
  }
]
export const groups = [
  { title: 'People & planet', start: 0, end: 3, tone: 'green' },
  { title: 'Responsible interaction', start: 3, end: 8, tone: 'slate' },
  { title: 'Purpose & accountability', start: 8, end: 10, tone: 'navy' },
]

export const contexts = [
  { id: 'chat', title: 'AI conversation', description: 'A chat, prompt or everyday interaction.', guidance: 'Think about the information you share, the advice you rely on and decisions you make after the conversation.' },
  { id: 'project', title: 'AI project', description: 'A workflow, product or business use case.', guidance: 'Think about intended users, data, testing, approval and outcomes across the project lifecycle.' },
  { id: 'agent', title: 'AI agent', description: 'An assistant that can take actions or use tools.', guidance: 'Think about permissions, autonomy, data access, approval of consequential actions and the ability to stop or recover.' },
]

export const options = [
  { id: 'checked', label: 'Addressed & checked', score: 2 },
  { id: 'partial', label: 'Partly addressed', score: 1 },
  { id: 'missing', label: 'Not addressed', score: 0 },
  { id: 'unknown', label: 'Not sure', score: 0 },
]

export function evaluateAssessment(answers) {
  const entries = principles.map(p => ({ ...p, response: options.find(o => o.id === answers?.[p.id]) }))
  const answered = entries.filter(e => e.response).length
  if (answered !== principles.length) return { complete: false, answered }
  const score = entries.reduce((sum, e) => sum + e.response.score, 0) * 5
  const gaps = entries.filter(e => e.response.score < 2)
  const critical = gaps.filter(e => e.critical)
  const label = critical.length ? 'Priority safeguards need attention' : score >= 90 ? 'Strong self-reported foundation' : score >= 60 ? 'Developing foundation' : 'Substantial improvement needed'
  return { complete: true, answered, score, label, gaps, critical, entries }
}

export function buildReviewPrompt(contextId, result) {
  const context = contexts.find(c => c.id === contextId)
  if (!context || !result?.complete) return ''
  return [
    'LeO AI Responsibility Assessment — Learning Online (www.learningonline.ai)',
    'Assessment context: ' + context.title,
    'Self-reported score: ' + result.score + '/100. This is not a safety certification or independent verification.',
    ...result.entries.map(e => e.title + ': ' + e.response.label),
    result.critical.length ? 'Priority safeguards needing attention: ' + result.critical.map(e => e.title).join(', ') : 'No priority safeguards marked as incomplete in this self-assessment; this does not demonstrate safety.',
    'Please help me review these answers critically. Ask for the minimum non-sensitive evidence needed, identify overlooked risks and propose practical improvements in priority order. Do not assume that a self-reported score is proof of safety or compliance. Flag issues needing qualified human review and pause before consequential or irreversible actions. Respect existing safety rules and do not request private details unnecessarily.',
  ].join('\n\n')
}
