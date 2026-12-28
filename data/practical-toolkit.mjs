// Only intentionally free, newly authored starters are imported by client pages.
// Full catalogue is a separate source file for entitlement review; do not import it into public bundles.
export const STARTER_PROMPTS = [
  {
    "id": "XL-02",
    "category": "Excel & data",
    "title": "Fix a broken formula",
    "input": "Paste the original formula, error message, expected result and a small masked sample.",
    "prompt": "Context and inputs: Paste the original formula, error message, expected result and a small masked sample.\n\nTask: Diagnose the root cause before suggesting changes. Provide one minimal corrected formula, a compatible alternative if needed, and test blanks, zero, missing keys and duplicate keys. Explain why each correction works.\n\nReview: Run the test cases in a copy; do not overwrite the original or suppress errors indiscriminately.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Run the test cases in a copy; do not overwrite the original or suppress errors indiscriminately."
  },
  {
    "id": "XL-03",
    "category": "Excel & data",
    "title": "SUMIFS with multiple conditions",
    "input": "Supply Excel version, table name, amount, region, status and date columns, target region and dates.",
    "prompt": "Context and inputs: Supply Excel version, table name, amount, region, status and date columns, target region and dates.\n\nTask: Write a SUMIFS formula for the chosen region, Paid status and inclusive start/exclusive end dates. Use anchored criteria or structured references. Explain how to handle blank and nonnumeric amounts separately, and provide five test rows and expected totals.\n\nReview: Manually reconcile the included amounts and confirm date boundary handling.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Manually reconcile the included amounts and confirm date boundary handling."
  },
  {
    "id": "XL-04",
    "category": "Excel & data",
    "title": "XLOOKUP and legacy alternatives",
    "input": "Provide lookup key, mapping table, return column, Excel version and duplicate policy.",
    "prompt": "Context and inputs: Provide lookup key, mapping table, return column, Excel version and duplicate policy.\n\nTask: Give an exact-match lookup with a visible Unmapped result, and an INDEX/MATCH alternative for older Excel. Add a duplicate-key check and explain what happens if multiple matches exist. Do not select an arbitrary duplicate.\n\nReview: Check found, missing and duplicated keys; distinguish a matched zero from missing.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Check found, missing and duplicated keys; distinguish a matched zero from missing."
  },
  {
    "id": "XL-06",
    "category": "Excel & data",
    "title": "Reconcile two lists",
    "input": "Attach or paste anonymised source A and B with IDs, amount and currency; describe matching rules.",
    "prompt": "Context and inputs: Attach or paste anonymised source A and B with IDs, amount and currency; describe matching rules.\n\nTask: Create a reconciliation plan, formulas and an exception table for missing IDs, duplicate IDs, amount mismatches and currency differences. Preserve source tabs and use exact matching unless a human approves another rule.\n\nReview: Opening row and amount controls must tie; duplicates cannot be silently eliminated.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Opening row and amount controls must tie; duplicates cannot be silently eliminated."
  },
  {
    "id": "XL-12",
    "category": "Excel & data",
    "title": "Create a KPI dashboard",
    "input": "Provide data dictionary, time grain, KPI definitions and targets.",
    "prompt": "Context and inputs: Provide data dictionary, time grain, KPI definitions and targets.\n\nTask: Design an editable workbook with raw data, calculations and a concise dashboard. Use formula-linked metrics, relevant chart choices and a data-quality note. Create native XLSX only if supported, otherwise give a cell-by-cell specification.\n\nReview: Independently verify numerators, denominators, units, and period filters; charts update on input change.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Independently verify numerators, denominators, units, and period filters; charts update on input change."
  },
  {
    "id": "XL-16",
    "category": "Excel & data",
    "title": "Audit an AI-generated workbook",
    "input": "Attach a copy or paste formulas, expected controls and workbook version.",
    "prompt": "Context and inputs: Attach a copy or paste formulas, expected controls and workbook version.\n\nTask: Inspect formulas, source linkage, constants, references, blanks, errors, duplicates and dates. Identify high-risk errors and propose fixes with evidence. If you can create a corrected copy, preserve the original and report changes.\n\nReview: Recalculate and reopen; independently check key totals, formula propagation and error scan.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Recalculate and reopen; independently check key totals, formula propagation and error scan."
  },
  {
    "id": "PP-01",
    "category": "PowerPoint",
    "title": "Build an executive presentation",
    "input": "Provide objective, audience, decision, time available, source facts and brand guidelines.",
    "prompt": "Context and inputs: Provide objective, audience, decision, time available, source facts and brand guidelines.\n\nTask: Create a 5–7 slide storyline: decision, context, evidence, options, recommendation, next steps. Write action headlines and speaker notes. Use only supplied facts, mark gaps and propose editable diagrams/charts. Generate PPTX only if supported.\n\nReview: Check source accuracy, slide legibility, editability and decision clarity.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Check source accuracy, slide legibility, editability and decision clarity."
  },
  {
    "id": "PP-03",
    "category": "PowerPoint",
    "title": "Weekly project status",
    "input": "Provide dated status, milestones, scope, risks, dependencies and approved dates.",
    "prompt": "Context and inputs: Provide dated status, milestones, scope, risks, dependencies and approved dates.\n\nTask: Draft a two-slide project update: delivery picture and decisions/actions. Show changed items, impact, owner and decision needed. Do not infer a green status or promise a date.\n\nReview: Verify each RAG criterion, owner and deadline against inputs.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Verify each RAG criterion, owner and deadline against inputs."
  },
  {
    "id": "PP-06",
    "category": "PowerPoint",
    "title": "Turn numbers into a chart",
    "input": "Supply data table, units, period, source and message.",
    "prompt": "Context and inputs: Supply data table, units, period, source and message.\n\nTask: Choose the chart that honestly represents the comparison or trend. Use editable chart data, label units and benchmark, preserve denominator and dates. Offer one alternative and explain the tradeoff.\n\nReview: Verify each plotted number, axis and legend against inputs.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Verify each plotted number, axis and legend against inputs."
  },
  {
    "id": "WR-01",
    "category": "Writing & communications",
    "title": "Draft a professional email",
    "input": "Provide recipient, relationship, intent, facts, tone and deadline.",
    "prompt": "Context and inputs: Provide recipient, relationship, intent, facts, tone and deadline.\n\nTask: Write a clear subject and concise message with purpose, necessary context and one action. Do not send it; do not invent promises or facts. Offer a shorter variant if useful.\n\nReview: Check names, dates, tone and ask.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Check names, dates, tone and ask."
  },
  {
    "id": "WR-04",
    "category": "Writing & communications",
    "title": "Create an executive memo",
    "input": "Provide issue, decision, options, evidence, constraints and date.",
    "prompt": "Context and inputs: Provide issue, decision, options, evidence, constraints and date.\n\nTask: Draft a one-page decision memo with recommendation, alternatives, rationale, risks and next steps. Mark uncertainty and distinguish analysis from confirmed fact.\n\nReview: Verify evidence, approval authority and exact decision sought.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Verify evidence, approval authority and exact decision sought."
  },
  {
    "id": "WR-05",
    "category": "Writing & communications",
    "title": "Write a standard operating procedure",
    "input": "Provide task, actors, prerequisites, steps, exceptions and policy.",
    "prompt": "Context and inputs: Provide task, actors, prerequisites, steps, exceptions and policy.\n\nTask: Write an SOP with purpose, roles, entry criteria, ordered actions, exception/escalation path and completion evidence. Highlight missing instructions.\n\nReview: Have an authorised person walk through one normal and one exception case.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Have an authorised person walk through one normal and one exception case."
  },
  {
    "id": "PM-02",
    "category": "Meetings & project work",
    "title": "Meeting notes to actions",
    "input": "Paste consented notes or an authorised transcript.",
    "prompt": "Context and inputs: Paste consented notes or an authorised transcript.\n\nTask: Extract decisions, actions, owners and due dates into separate tables. Quote short evidence if required. Use Not agreed for missing details; distinguish proposals from decisions.\n\nReview: Each owner/date must trace to notes; review before circulation.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Each owner/date must trace to notes; review before circulation."
  },
  {
    "id": "PM-06",
    "category": "Meetings & project work",
    "title": "Generate a test plan",
    "input": "Provide approved requirements, scope, data policy and target environment.",
    "prompt": "Context and inputs: Provide approved requirements, scope, data policy and target environment.\n\nTask: Generate positive, negative, boundary and regression tests with preconditions, steps, expected results and traceability. Use synthetic data; no production execution.\n\nReview: Map each requirement to at least one applicable test; execute safely and capture evidence.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Map each requirement to at least one applicable test; execute safely and capture evidence."
  },
  {
    "id": "LIFE-01",
    "category": "Everyday life",
    "title": "Plan the week",
    "input": "Provide working hours, appointments, priorities, travel buffers and personal commitments without sensitive details.",
    "prompt": "Context and inputs: Provide working hours, appointments, priorities, travel buffers and personal commitments without sensitive details.\n\nTask: Make a realistic weekly plan with fixed events, focused work, errands, breaks and buffers. Show conflicts and an editable fallback plan. Draft calendar entries only; never modify my calendar.\n\nReview: Confirm time zone, dates and feasibility; keep human review.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Confirm time zone, dates and feasibility; keep human review."
  },
  {
    "id": "LIFE-02",
    "category": "Everyday life",
    "title": "Organise household administration",
    "input": "List renewals, maintenance, accounts and tasks without account numbers or passwords.",
    "prompt": "Context and inputs: List renewals, maintenance, accounts and tasks without account numbers or passwords.\n\nTask: Build an owner/date checklist with urgent and recurring items, reminders to verify inputs, and a weekly review. Mark unknown deadlines rather than guessing.\n\nReview: Validate dates from actual notices; no automatic payment or booking.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Validate dates from actual notices; no automatic payment or booking."
  },
  {
    "id": "LIFE-03",
    "category": "Everyday life",
    "title": "Create a shopping and meal plan",
    "input": "Provide dietary needs, allergies, servings, ingredients and time available.",
    "prompt": "Context and inputs: Provide dietary needs, allergies, servings, ingredients and time available.\n\nTask: Suggest meals, quantities and a consolidated grocery list that honour dietary constraints. Use available ingredients first and label substitutions. Avoid extreme restriction or medical nutrition claims.\n\nReview: Check every ingredient for dietary/allergy fit; adjust portions to household needs.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Check every ingredient for dietary/allergy fit; adjust portions to household needs."
  },
  {
    "id": "RAI-03",
    "category": "Research & responsible AI",
    "title": "Verify an AI answer",
    "input": "Paste the answer and relevant source or question.",
    "prompt": "Context and inputs: Paste the answer and relevant source or question.\n\nTask: Break the answer into checkable claims; mark supported, contradicted or unverified. Recalculate numbers and trace citations. Suggest a corrected answer without hiding uncertainty.\n\nReview: Inspect source documents and independently verify important facts before relying on them.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Inspect source documents and independently verify important facts before relying on them."
  },
  {
    "id": "RAI-06",
    "category": "Research & responsible AI",
    "title": "Sanitise information before AI use",
    "input": "Provide categories of data, approved tools and relevant company rules without sharing raw secrets.",
    "prompt": "Context and inputs: Provide categories of data, approved tools and relevant company rules without sharing raw secrets.\n\nTask: Create a redaction checklist: personal identifiers, financial data, credentials, customer details, proprietary text and regulated information. Propose synthetic examples and allowed alternatives; flag policy decisions for the owner.\n\nReview: Independently inspect the sanitised copy; use approved enterprise tools and do not upload confidential data without permission.\n\nIf necessary information, file access, model capability or permission is missing, say so and ask a focused question rather than guessing. Use authorised data only.",
    "check": "Independently inspect the sanitised copy; use approved enterprise tools and do not upload confidential data without permission."
  }
]
export const PRACTICAL_LABS = [
  {
    "id": "formula-lab",
    "title": "Fix an Excel formula",
    "category": "Excel & data",
    "modules": [
      1,
      6,
      8
    ],
    "minutes": 12,
    "promptId": "XL-02",
    "objective": "Use IF, COUNTIF and SUMIFS to separate valid paid records from exceptions.",
    "fixture": "Synthetic orders: A01 NSW Paid 100; A02 NSW Paid 150; A03 VIC Paid 80; A04 NSW Pending 40; A05 NSW Paid 0; A06 NSW Paid 70; A06 NSW Paid 70; A07 NSW Paid [blank]. Columns: ID, region, status, amount, quality. Both repeated ID rows must be flagged. A genuine zero is valid.",
    "steps": [
      "Paste the eight rows into a blank workbook, preserving the original. Ask for a quality flag and a SUMIFS total.",
      "Use a counted duplicate rule and a missing-amount check, not blanket IFERROR(...,0).",
      "Check the formula on valid zero, blank, two repeated IDs and an out-of-region order."
    ],
    "expected": "Verified NSW Paid total 250; 2 duplicate rows; 1 missing amount. Change A01 to 125 => 275; restore 100. The companion XLSX has practice and solution sheets."
  },
  {
    "id": "lookup-reconciliation",
    "title": "Reconcile two lists",
    "category": "Excel & data",
    "modules": [
      6,
      9
    ],
    "minutes": 15,
    "promptId": "XL-06",
    "objective": "Match unique IDs and reveal amount differences without dropping unmatched records.",
    "fixture": "List A: INV01 120; INV02 80; INV03 50; INV04 0. List B: INV01 120; INV02 75; INV03 50 twice; INV05 10. All amounts same fictional currency.",
    "steps": [
      "Separate duplicate, missing and unique keys before lookup.",
      "Build an exception report and reconcile counts/amounts for each original list.",
      "Flag amount mismatches; do not silently select one duplicate or convert missing to zero."
    ],
    "expected": "INV01 matches; INV02 differs by 5; INV03 duplicate in B; INV04 absent in B with valid zero; INV05 absent in A. A total 250; B total 305."
  },
  {
    "id": "data-cleaning",
    "title": "Clean data without losing records",
    "category": "Excel & data",
    "modules": [
      6,
      8
    ],
    "minutes": 12,
    "promptId": "XL-16",
    "objective": "Document a reversible transformation and validate original record counts.",
    "fixture": "Raw rows: 001 | ' NSW ' | 2026-12-01; 002 | 'nsw' | 2026-12-02; 003 | 'VIC' | unknown; 004 | ' VIC ' | 2026-12-03. IDs are text, not numbers.",
    "steps": [
      "Keep the source untouched and create a clean copy.",
      "Trim spaces and normalise state names; mark unknown date separately.",
      "Compare counts, original IDs, transformed values and unresolved issues."
    ],
    "expected": "Four rows before and after; IDs 001–004 retained as text; states NSW, NSW, VIC, VIC; one date exception."
  },
  {
    "id": "kpi-report",
    "title": "Create a reliable KPI report",
    "category": "Excel & data",
    "modules": [
      4,
      6,
      9
    ],
    "minutes": 15,
    "promptId": "XL-12",
    "objective": "Build a weighted KPI from its numerator and denominator.",
    "fixture": "Team A: 8 completed of 10 due. Team B: 3 completed of 5 due. Team C: 0 completed of 0 due. Fictional same-period measures.",
    "steps": [
      "Create a source table and formula-based summary.",
      "Calculate completion rates and overall rate using summed counts; mark division by zero as not applicable.",
      "Design a chart with the period, labelled denominators and no inferred targets."
    ],
    "expected": "A 80%; B 60%; C n.a.; total 11 of 15 = 73.3%, not the unweighted mean."
  },
  {
    "id": "executive-deck",
    "title": "Build a decision presentation",
    "category": "PowerPoint",
    "modules": [
      3,
      8,
      13,
      19
    ],
    "minutes": 15,
    "promptId": "PP-01",
    "objective": "Draft a decision narrative with editable visuals and traceable claims.",
    "fixture": "Fictional reporting team: three weekly reports each took four hours. Manual review is mandatory. A one-week formatting-only pilot using synthetic data is proposed. Cost and future savings unknown.",
    "steps": [
      "Specify audience, decision, time and source facts.",
      "Outline cover, decision, context, options, recommendation and actions; use PowerPoint or a supported file tool.",
      "Check each factual claim, visual and decision request; preview the slides."
    ],
    "expected": "Six-slide storyboard; baseline four hours per sampled report; no invented savings or approvals; recommendation conditional on team lead approval."
  },
  {
    "id": "data-to-slides",
    "title": "Turn a report into an honest chart",
    "category": "PowerPoint",
    "modules": [
      9,
      13
    ],
    "minutes": 12,
    "promptId": "PP-06",
    "objective": "Visualise actual versus target and preserve units and denominators.",
    "fixture": "Fictional completed tickets: Oct 80 of 100; Nov 90 of 120; Dec 95 of 100. No target supplied.",
    "steps": [
      "Create a slide with labels and a chart that compares the rate across periods.",
      "Use editable chart data and show both numerator and denominator.",
      "Explain the change without implying an unprovided target or cause."
    ],
    "expected": "Oct 80%; Nov 75%; Dec 95%; count rises from Oct to Nov while rate falls. No invented target."
  },
  {
    "id": "clear-writing",
    "title": "Write a decision-ready email",
    "category": "Writing & communications",
    "modules": [
      1,
      8,
      12
    ],
    "minutes": 8,
    "promptId": "WR-01",
    "objective": "Draft concise correspondence without inventing commitments.",
    "fixture": "A release planned for 15 January has 8/10 cases passed; two not executed. No revised release date or test owner agreed. Ask the delivery lead to confirm next steps.",
    "steps": [
      "Supply role, facts and tone.",
      "Draft a subject, short context, explicit request and unresolved gaps.",
      "Check that no promises or invented dates slipped in."
    ],
    "expected": "States 8 of 10 passed and two not executed; asks delivery lead to confirm owner/date; no guarantee of release."
  },
  {
    "id": "sop-workflow",
    "title": "Document a workflow and its exceptions",
    "category": "Writing & communications",
    "modules": [
      5,
      8,
      12
    ],
    "minutes": 12,
    "promptId": "WR-05",
    "objective": "Write an SOP that distinguishes normal steps from escalation.",
    "fixture": "Fictional incoming report: analyst checks source totals, reviewer approves, analyst publishes approved report. If totals differ, stop and ask owner to resolve; if reviewer unavailable, do not publish.",
    "steps": [
      "Write prerequisites, ordered steps, accountable roles and completion evidence.",
      "Add exception branches for mismatch and missing approval.",
      "Walk through one normal and one exception case."
    ],
    "expected": "No publication without reviewer approval, mismatches stop the flow, evidence includes approved report and reviewer decision."
  },
  {
    "id": "meeting-actions",
    "title": "Turn meeting notes into actions",
    "category": "Meetings & project work",
    "modules": [
      2,
      5,
      12
    ],
    "minutes": 8,
    "promptId": "PM-02",
    "objective": "Extract actions and decisions with evidence, owners and real deadlines.",
    "fixture": "Jordan will send a revised design by Friday. Casey will review after receiving it. No review date or approval agreed.",
    "steps": [
      "Extract actions, owners, due dates and decisions separately.",
      "Mark missing review date Not agreed; confirm calendar date for Friday.",
      "Compare every line to the notes before sharing."
    ],
    "expected": "Two open actions; Jordan sends Friday, Casey reviews with no agreed due date; no decision recorded."
  },
  {
    "id": "requirements-testing",
    "title": "Build a test plan from requirements",
    "category": "Meetings & project work",
    "modules": [
      5,
      8,
      10,
      15
    ],
    "minutes": 12,
    "promptId": "PM-06",
    "objective": "Trace positive, negative and boundary tests to stated requirements.",
    "fixture": "Fictional order page: only authenticated users can save an order. Quantity must be integer 1–10. Blank or invalid inputs are rejected. Successful save returns an order ID.",
    "steps": [
      "Draft cases for unauthenticated, valid endpoints, out-of-range, decimal and blank quantities.",
      "Include preconditions, steps and exact expected result.",
      "Use synthetic records only; no test execution against production."
    ],
    "expected": "Tests cover auth, quantities 1 and 10, 0 and 11, 1.5, blank, and order ID on successful save. No production side effects."
  },
  {
    "id": "weekly-plan",
    "title": "Organise a realistic week",
    "category": "Everyday life",
    "modules": [
      1,
      3,
      8
    ],
    "minutes": 10,
    "promptId": "LIFE-01",
    "objective": "Produce an editable plan respecting appointments, breaks and buffers.",
    "fixture": "Monday: team meeting 9–10, lunch 12–1, appointment 3–4. Travel 30 minutes each side. One 90-minute focus block required; no changes to calendar.",
    "steps": [
      "Provide fixed times and local timezone; label illustrative dates.",
      "Draft focus time, routine and fallback plan.",
      "Check for overlap and travel; don't automatically create appointments."
    ],
    "expected": "90-minute focus block could be 10:15–11:45, travel 2:30–3 and 4–4:30; no conflicts or calendar writes."
  },
  {
    "id": "family-life",
    "title": "Plan a family meal and shopping list",
    "category": "Everyday life",
    "modules": [
      1,
      10
    ],
    "minutes": 10,
    "promptId": "LIFE-03",
    "objective": "Use AI for practical planning while respecting dietary constraints and privacy.",
    "fixture": "Fictional four-person household: vegetarian, no eggs, dairy allowed; some rice, lentils and carrots in pantry. Confirm any allergies before use.",
    "steps": [
      "Ask for two suitable meal ideas and combined grocery list.",
      "Check every ingredient, sauces, pantry quantities and substitutions.",
      "Review with the household and avoid medical or restrictive nutrition claims."
    ],
    "expected": "E.g. lentil-and-vegetable rice bowls with optional yogurt if suitable; no meat, eggs or fish; check label ingredients and allergies."
  }
]
export const STARTER_RESOURCES = [
  {
    "id": "formula-lab",
    "title": "Fix an Excel formula",
    "category": "Excel & data",
    "format": "MD",
    "access": "public-starter",
    "file": "/practical-toolkit/formula-lab.md",
    "description": "Use IF, COUNTIF and SUMIFS to separate valid paid records from exceptions.",
    "promptId": "XL-02"
  },
  {
    "id": "lookup-reconciliation",
    "title": "Reconcile two lists",
    "category": "Excel & data",
    "format": "MD",
    "access": "public-starter",
    "file": "/practical-toolkit/lookup-reconciliation.md",
    "description": "Match unique IDs and reveal amount differences without dropping unmatched records.",
    "promptId": "XL-06"
  },
  {
    "id": "data-cleaning",
    "title": "Clean data without losing records",
    "category": "Excel & data",
    "format": "MD",
    "access": "public-starter",
    "file": "/practical-toolkit/data-cleaning.md",
    "description": "Document a reversible transformation and validate original record counts.",
    "promptId": "XL-16"
  },
  {
    "id": "kpi-report",
    "title": "Create a reliable KPI report",
    "category": "Excel & data",
    "format": "MD",
    "access": "public-starter",
    "file": "/practical-toolkit/kpi-report.md",
    "description": "Build a weighted KPI from its numerator and denominator.",
    "promptId": "XL-12"
  },
  {
    "id": "executive-deck",
    "title": "Build a decision presentation",
    "category": "PowerPoint",
    "format": "MD",
    "access": "public-starter",
    "file": "/practical-toolkit/executive-deck.md",
    "description": "Draft a decision narrative with editable visuals and traceable claims.",
    "promptId": "PP-01"
  },
  {
    "id": "data-to-slides",
    "title": "Turn a report into an honest chart",
    "category": "PowerPoint",
    "format": "MD",
    "access": "public-starter",
    "file": "/practical-toolkit/data-to-slides.md",
    "description": "Visualise actual versus target and preserve units and denominators.",
    "promptId": "PP-06"
  },
  {
    "id": "clear-writing",
    "title": "Write a decision-ready email",
    "category": "Writing & communications",
    "format": "MD",
    "access": "public-starter",
    "file": "/practical-toolkit/clear-writing.md",
    "description": "Draft concise correspondence without inventing commitments.",
    "promptId": "WR-01"
  },
  {
    "id": "sop-workflow",
    "title": "Document a workflow and its exceptions",
    "category": "Writing & communications",
    "format": "MD",
    "access": "public-starter",
    "file": "/practical-toolkit/sop-workflow.md",
    "description": "Write an SOP that distinguishes normal steps from escalation.",
    "promptId": "WR-05"
  },
  {
    "id": "meeting-actions",
    "title": "Turn meeting notes into actions",
    "category": "Meetings & project work",
    "format": "MD",
    "access": "public-starter",
    "file": "/practical-toolkit/meeting-actions.md",
    "description": "Extract actions and decisions with evidence, owners and real deadlines.",
    "promptId": "PM-02"
  },
  {
    "id": "requirements-testing",
    "title": "Build a test plan from requirements",
    "category": "Meetings & project work",
    "format": "MD",
    "access": "public-starter",
    "file": "/practical-toolkit/requirements-testing.md",
    "description": "Trace positive, negative and boundary tests to stated requirements.",
    "promptId": "PM-06"
  },
  {
    "id": "weekly-plan",
    "title": "Organise a realistic week",
    "category": "Everyday life",
    "format": "MD",
    "access": "public-starter",
    "file": "/practical-toolkit/weekly-plan.md",
    "description": "Produce an editable plan respecting appointments, breaks and buffers.",
    "promptId": "LIFE-01"
  },
  {
    "id": "family-life",
    "title": "Plan a family meal and shopping list",
    "category": "Everyday life",
    "format": "MD",
    "access": "public-starter",
    "file": "/practical-toolkit/family-life.md",
    "description": "Use AI for practical planning while respecting dietary constraints and privacy.",
    "promptId": "LIFE-03"
  }
]
export const PRACTICAL_CATEGORIES = [...new Set(STARTER_PROMPTS.map(r => r.category))]
export const findStarterPrompts = (category = '', query = '') => {
 const q = String(query).trim().toLowerCase()
 return STARTER_PROMPTS.filter(r => (!category || category === r.category) && (!q || [r.id,r.title,r.category,r.input,r.prompt].join(' ').toLowerCase().includes(q)))
}
export function buildPracticalPrompt(id, context = '') {
 const recipe = STARTER_PROMPTS.find(r => r.id === id)
 if (!recipe) return ''
 const supplied = String(context).trim()
 return recipe.prompt + '\n\nMy supplied context:\n' + (supplied || '[Replace with approved details.]')
}
export const labsForModule = number => PRACTICAL_LABS.filter(l => l.modules.includes(number))

