// Original demonstration material: deliberately independent of paid course data.
export const DEMO_MODULE = {
 id:'demo-practical-ai',
 title:'Everyday AI at work',
 description:'Turn everyday tasks into clear, repeatable AI workflows — and know how to check the results.',
 outcome:'Build a useful prompt, verify the answer and decide when human review is needed.',
 lessons:[
  {
   id:'frame-task', title:'Start with the right task', duration:'5 min',
   intro:'Start with a specific job you already do. AI is most useful when you can describe what a good result looks like.',
   outcomes:['Identify a suitable everyday AI task.','Define the desired result and its constraints.','Keep sensitive information out of unapproved tools.'],
   sections:[
    {id:'choose-task',title:'Choose a task worth improving',paragraphs:['Look for repeatable work where the input and expected output are clear: drafting a status update, organising notes or checking spreadsheet formulas.','Use a task you understand well enough to verify. If you cannot judge whether the answer is correct, start with a smaller example.'],callout:{kind:'key',title:'A good first use case',text:'Turn your own rough meeting notes into a short action list. You can verify the owners, dates and decisions yourself.'}},
    {id:'define-success',title:'Define what good looks like',paragraphs:['Before opening your assistant, write one sentence describing the outcome. Include format, audience, deadline and any important rules.'],steps:['Outcome: a one-page status summary.','Inputs: fictional or approved meeting notes.','Quality check: every action has an owner and an agreed date, or is marked as unknown.']},
    {id:'protect-data',title:'Choose safe inputs',paragraphs:['Replace personal identifiers, customer details and confidential information with synthetic examples. Use an approved assistant for work material.'],callout:{kind:'caution',title:'Pause before sharing',text:'If you are unsure whether a file may be uploaded, ask the appropriate data owner. Never assume an AI subscription grants permission.'}}
   ],
   practice:'Choose one routine task. Write the task, approved inputs, desired output and review criteria in four short lines.',
   recap:['A suitable starting task has a clear input and a verifiable output.','Write the outcome and constraints before prompting.','Use fictional data or information you are authorised to share.'],
   check:{question:'Which task is a sensible first AI experiment?',options:['Automatically approve unknown customer requests','Summarise fictional meeting notes and verify the actions','Upload an entire confidential client database'],correct:1,explanation:'A bounded summary using fictional notes has a clear output and can be checked by the learner.'}
  },
  {
   id:'write-prompt',title:'Build a precise prompt',duration:'7 min',
   intro:'A strong prompt gives the assistant a job, relevant context, a desired format and an explicit way to handle uncertainty.',
   outcomes:['Write a prompt with context, task, constraints and output format.','Separate confirmed information from assumptions.','Ask for an answer you can inspect.'],
   sections:[
    {id:'four-parts',title:'Use four building blocks',paragraphs:['Clear instructions reduce avoidable ambiguity. State the goal and audience, supply only relevant facts, set boundaries and describe the deliverable.'],steps:['Context: who is the output for?','Task: what should the assistant do?','Constraints: what must it not invent or disclose?','Format: how should the result be structured?']},
    {id:'example-prompt',title:'Turn an ordinary request into a useful prompt',paragraphs:['Instead of “summarise this”, tell the assistant how to organise the information and what to do when something is missing.'],prompt:'Summarise these fictional meeting notes for the project lead. Return decisions, actions, owners and due dates in a table. Do not invent missing details. Mark anything unconfirmed as “to clarify”. Finish with the three most important open questions.'},
    {id:'refine-prompt',title:'Refine one thing at a time',paragraphs:['If the first result is too long or misses a requirement, change one instruction and compare the new answer. Keep the original facts unchanged.'],callout:{kind:'key',title:'Make the review part of the prompt',text:'Ask the assistant to list assumptions and uncertainties separately. A polished answer is not proof that its claims are accurate.'}}
   ],
   practice:'Rewrite a vague instruction from your own day using the four building blocks. Test two versions using fictional notes.',
   recap:['Context, task, constraints and format are the four building blocks.','Missing facts should be labelled rather than invented.','Compare prompt versions against the same input.'],
   check:{question:'What instruction helps prevent invented meeting deadlines?',options:['Make the answer sound confident','Use a longer response','Mark unconfirmed dates as “to clarify”'],correct:2,explanation:'Explicitly labelling missing or unconfirmed dates makes the uncertainty visible for your review.'}
  },
  {
   id:'review-output',title:'Check the answer before using it',duration:'6 min',
   intro:'AI output is a draft. Use the source evidence and a repeatable check before relying on it.',
   outcomes:['Check accuracy against supplied evidence.','Identify unsupported claims and missing information.','Decide when to ask for human review.'],
   sections:[
    {id:'compare-evidence',title:'Compare the result with the source',paragraphs:['Read each important claim alongside the original information. Pay particular attention to numbers, units, dates, names and commitments.'],steps:['Check each factual statement against the source.','Flag invented details and missing information.','Reconcile arithmetic independently.']},
    {id:'quality-checks',title:'Look for common failure modes',paragraphs:['A plausible answer may still contain incorrect arithmetic, outdated information or overconfident recommendations. Ask for missing evidence, then verify it yourself.'],callout:{kind:'caution',title:'Confidence is not certainty',text:'Do not treat a model’s confident language or a generated citation as verification. Open the original source when the stakes matter.'}},
    {id:'human-review',title:'Keep human judgement in the workflow',paragraphs:['For consequential outputs, obtain the appropriate human approval. Make clear which parts are drafts and which have been checked.'],callout:{kind:'key',title:'Release checklist',text:'Accurate facts, calculations verified, limitations documented, relevant approvals obtained.'}}
   ],
   practice:'Ask an assistant for a short summary of a fictional note, then independently check every number, date and action.',
   recap:['Audit the answer against the source, especially facts and numbers.','Unsupported information and uncertainty require follow-up.','Human review protects consequential decisions.'],
   check:{question:'A convincing answer includes a figure not present in the source. What should you do?',options:['Keep it because the wording is confident','Flag it and verify or remove it before use','Ask the AI to hide uncertainty'],correct:1,explanation:'The figure needs independent evidence; remove or label it if you cannot verify it.'}
  },
  {
   id:'excel-workflow',title:'Apply the method in Excel',duration:'10 min',
   intro:'Put the workflow into practice using a small fictional spreadsheet. The aim is not just to generate a formula, but to understand and check its result.',
   outcomes:['Describe a calculation precisely.','Test an AI-generated formula against a worked example.','Document boundary cases before applying it to real work.'],
   sections:[
    {id:'sample-data',title:'Start with a tiny test table',paragraphs:['Suppose you need the total amount for paid NSW orders. The following example is fictional.'],table:{headers:['Region','Status','Amount'],rows:[['NSW','Paid','100'],['VIC','Paid','200'],['NSW','Pending','75'],['NSW','Paid','150']]}},
    {id:'ask-for-formula',title:'Ask for a formula and an explanation',paragraphs:['Columns A, B and C contain Region, Status and Amount. Ask the assistant for a formula and a plain-language explanation of the matching criteria.'],prompt:'Using A2:A5 for region, B2:B5 for status and C2:C5 for amount, calculate the total for NSW rows whose status is Paid. Explain the formula, expected answer and how blanks or invalid amounts should be handled.'},
    {id:'test-result',title:'Verify the result',paragraphs:['The expected total is 100 + 150 = 250. A possible Excel formula is =SUMIFS(C2:C5,A2:A5,"NSW",B2:B5,"Paid"). Check your spreadsheet version and regional separator settings.'],callout:{kind:'key',title:'Expected answer: 250',text:'The Victorian order and pending NSW order must be excluded. Review invalid or missing amounts separately instead of assuming they are valid.'}}
   ],
   practice:'Download the Excel sample data from Module resources, open it in Excel, change one paid NSW amount and independently calculate the expected result. Then try the separate formula lab for additional practice.',
   recap:['Give the assistant the data layout and precise matching criteria.','Verify the formula using a small dataset with a known answer.','Test exclusions, blanks and invalid values before using the formula on real work.'],
   check:{question:'What is the correct total for paid NSW orders in the demonstration?',options:['350','250','325'],correct:1,explanation:'Only the two paid NSW rows qualify: 100 + 150 = 250.'},
   resource:{title:'Excel formula practice workbook',href:'/practical-toolkit/native/formula-lab.xlsx',description:'Editable Office workbook from the free Practical Toolkit.'}
  }
 ]
}

export function completedLessons(lessons,completedIds){
 const ids=new Set(completedIds)
 return lessons.filter(l=>ids.has(l.id))
}
