export const SIMULATIONS = [
  {
    "id": "cyber",
    "name": "Digital Impostor",
    "category": "Cyber Defence",
    "role": "Chief Operating Officer",
    "icon": "ShieldAlert",
    "color": "#9f1239",
    "wash": "#fff1f2",
    "description": "Respond to suspected AI-enabled executive impersonation, protect funds and manage the incident.",
    "metrics": [
      "Exposure",
      "Service capacity",
      "Stakeholder trust"
    ],
    "initial": [
      50,
      100,
      80
    ],
    "unit": "AUD",
    "budget": 85000,
    "stages": [
      {
        "time": "Stage 1 · Detection",
        "from": "Finance team",
        "message": "An urgent request purporting to come from an executive asks finance to transfer A$85,000 to a changed supplier account. Its authenticity is not established.",
        "question": "What is your immediate decision?",
        "options": [
          {
            "title": "Pause and independently verify",
            "detail": "Use a known contact and established payment approval process.",
            "delta": [
              -20,
              0,
              5
            ],
            "cost": 0,
            "feedback": "The team pauses the transfer and begins independent verification.",
            "action": "Require independent verification for changed payment instructions."
          },
          {
            "title": "Approve without independent confirmation",
            "detail": "Rely on the apparent authority of the request.",
            "delta": [
              25,
              0,
              -20
            ],
            "cost": 85000,
            "feedback": "In this fictional scenario, the transfer is fraudulent and funds are lost.",
            "action": "Review payment authorisation and recovery options with the bank."
          },
          {
            "title": "Ask finance to hold all supplier payments",
            "detail": "Pause a wider category of payments while investigating.",
            "delta": [
              -10,
              -20,
              -5
            ],
            "cost": 0,
            "feedback": "Exposure falls but legitimate payments are delayed.",
            "action": "Define a proportionate payment hold and prioritise critical suppliers."
          }
        ]
      },
      {
        "time": "Stage 2 · Containment",
        "from": "Security lead",
        "message": "Other employees report similar messages. Security needs to coordinate the response.",
        "conditional": "loss",
        "question": "How do you contain the incident?",
        "options": [
          {
            "title": "Activate incident response",
            "detail": "Notify security, finance and the incident owner; preserve evidence and scope exposure.",
            "delta": [
              -20,
              -5,
              5
            ],
            "cost": 0,
            "feedback": "The team coordinates containment and investigation.",
            "action": "Activate the incident response plan; preserve evidence and assign an incident owner."
          },
          {
            "title": "Treat reports as isolated",
            "detail": "Allow teams to handle individual reports without a shared incident.",
            "delta": [
              20,
              0,
              -10
            ],
            "cost": 0,
            "feedback": "The scope remains uncertain and reporting is fragmented.",
            "action": "Create a common incident reporting and escalation process."
          },
          {
            "title": "Stop every business system",
            "detail": "Suspend all operations irrespective of confirmed impact.",
            "delta": [
              -10,
              -45,
              -15
            ],
            "cost": 0,
            "feedback": "Potential exposure falls but critical operations are disrupted.",
            "action": "Use scoped containment with business-critical exceptions and approval."
          }
        ]
      },
      {
        "time": "Stage 3 · Communications",
        "from": "Executive leadership",
        "message": "The board wants a verified update. Some facts remain unknown.",
        "question": "What do you communicate?",
        "options": [
          {
            "title": "Provide verified facts and uncertainties",
            "detail": "Brief leadership, engage legal/privacy specialists and set a review time.",
            "delta": [
              -10,
              0,
              10
            ],
            "cost": 0,
            "feedback": "Decision-makers receive a clear, evidence-based picture.",
            "action": "Document known facts, uncertainty, communications owners and reporting obligations."
          },
          {
            "title": "Announce the incident is resolved",
            "detail": "Reassure stakeholders before investigation concludes.",
            "delta": [
              10,
              0,
              -20
            ],
            "cost": 0,
            "feedback": "Unsupported reassurance undermines credibility if the incident continues.",
            "action": "Require evidence and approval before closure statements."
          },
          {
            "title": "Delay all internal updates",
            "detail": "Wait until every question has been answered.",
            "delta": [
              10,
              0,
              -10
            ],
            "cost": 0,
            "feedback": "Teams lack timely direction and may duplicate work.",
            "action": "Set an update cadence and communicate what remains unknown."
          }
        ]
      },
      {
        "time": "Stage 4 · Prevention",
        "from": "Risk committee",
        "message": "You need to choose a long-term prevention approach.",
        "question": "Which control package do you sponsor?",
        "options": [
          {
            "title": "Layered controls and exercises",
            "detail": "Independent payment verification, staff education and recurring incident exercises.",
            "delta": [
              -20,
              0,
              10
            ],
            "cost": 0,
            "feedback": "People, process and technology work together to reduce exposure.",
            "action": "Assign owners for payment controls, awareness exercises and regular effectiveness reviews."
          },
          {
            "title": "Ban every AI tool",
            "detail": "Remove approved internal AI tools without addressing external fraud.",
            "delta": [
              5,
              -10,
              -5
            ],
            "cost": 0,
            "feedback": "An internal ban does not prevent external impersonation.",
            "action": "Review tool policy alongside external fraud controls."
          },
          {
            "title": "Buy a tool only",
            "detail": "Purchase a security product without changing procedures.",
            "delta": [
              -5,
              0,
              0
            ],
            "cost": 0,
            "feedback": "A tool may help but process and accountability gaps remain.",
            "action": "Define control ownership and test detection and escalation effectiveness."
          }
        ]
      }
    ]
  },
  {
    "id": "continuity",
    "name": "AI Blackout",
    "category": "Business Continuity",
    "role": "Head of Operations",
    "icon": "Activity",
    "color": "#92400e",
    "wash": "#fffbeb",
    "description": "Keep customer service and critical operations running during an AI provider outage.",
    "metrics": [
      "Operational risk",
      "Service capacity",
      "Stakeholder trust"
    ],
    "initial": [
      45,
      65,
      80
    ],
    "unit": "hours",
    "budget": null,
    "stages": [
      {
        "time": "Stage 1 · Outage",
        "from": "Service desk",
        "message": "Your AI-assisted customer service and document processing tools are unavailable. The provider has not confirmed a restoration time.",
        "question": "What do you activate first?",
        "options": [
          {
            "title": "Activate critical-service fallback",
            "detail": "Prioritise urgent customer requests and use approved manual processes.",
            "delta": [
              -15,
              15,
              5
            ],
            "cost": 4,
            "feedback": "Critical work continues at reduced capacity.",
            "action": "Identify critical services, manual fallbacks and responsible owners."
          },
          {
            "title": "Wait for the provider",
            "detail": "Pause affected work until the vendor supplies an ETA.",
            "delta": [
              20,
              -20,
              -10
            ],
            "cost": 12,
            "feedback": "The backlog grows while restoration remains uncertain.",
            "action": "Set a time-based escalation trigger and fallback criteria."
          },
          {
            "title": "Switch to an unapproved public AI tool",
            "detail": "Move work to a replacement before assessing data or contractual controls.",
            "delta": [
              25,
              10,
              -15
            ],
            "cost": 2,
            "feedback": "Some work resumes, but privacy and governance risks rise.",
            "action": "Require approval, data classification and vendor checks before switching tools."
          }
        ]
      },
      {
        "time": "Stage 2 · Prioritisation",
        "from": "Operations manager",
        "message": "The queue is growing. Teams need a consistent way to prioritise limited manual capacity.",
        "conditional": "capacity",
        "question": "How do you allocate people?",
        "options": [
          {
            "title": "Triage by impact and urgency",
            "detail": "Prioritise safety, essential services and time-sensitive commitments.",
            "delta": [
              -15,
              15,
              10
            ],
            "cost": 4,
            "feedback": "The most critical requests receive attention first.",
            "action": "Create a triage matrix; document manual capacity and backlog thresholds."
          },
          {
            "title": "First come, first served",
            "detail": "Process every request in arrival order.",
            "delta": [
              10,
              5,
              -5
            ],
            "cost": 8,
            "feedback": "Some high-impact requests wait behind routine work.",
            "action": "Define criticality and escalation criteria."
          },
          {
            "title": "Suspend all customer contact",
            "detail": "Use all resources to clear back-office tasks.",
            "delta": [
              15,
              -15,
              -20
            ],
            "cost": 10,
            "feedback": "Customers receive no updates and escalations increase.",
            "action": "Maintain an approved customer communications channel."
          }
        ]
      },
      {
        "time": "Stage 3 · Recovery",
        "from": "Technology lead",
        "message": "The provider reports partial restoration. Processing quality and data consistency have not been validated.",
        "question": "How do you restart?",
        "options": [
          {
            "title": "Validate and restore in stages",
            "detail": "Test critical workflows, reconcile data and maintain manual fallback.",
            "delta": [
              -20,
              20,
              5
            ],
            "cost": 6,
            "feedback": "Controlled restoration reduces the risk of corrupted or duplicate work.",
            "action": "Define recovery validation, reconciliation and staged restoration criteria."
          },
          {
            "title": "Restore everything immediately",
            "detail": "Enable all automated processing as soon as connectivity returns.",
            "delta": [
              25,
              20,
              -10
            ],
            "cost": 1,
            "feedback": "Capacity improves but unvalidated data and duplicate work may create incidents.",
            "action": "Require integrity and acceptance checks before unrestricted automation."
          },
          {
            "title": "Stay manual indefinitely",
            "detail": "Avoid automation even after validated recovery is possible.",
            "delta": [
              5,
              -10,
              -5
            ],
            "cost": 16,
            "feedback": "Manual workloads persist and capacity stays constrained.",
            "action": "Define conditions for returning to normal operations."
          }
        ]
      },
      {
        "time": "Stage 4 · Resilience",
        "from": "Executive leadership",
        "message": "Leadership wants a continuity plan before the next disruption.",
        "question": "Which resilience measures do you recommend?",
        "options": [
          {
            "title": "Tested recovery and fallback plan",
            "detail": "Define recovery objectives, dependencies, owners, alternate options and exercises.",
            "delta": [
              -20,
              10,
              10
            ],
            "cost": 0,
            "feedback": "The organisation is better prepared for future disruptions.",
            "action": "Agree RTO/RPO with service owners, map dependencies and schedule tabletop exercises."
          },
          {
            "title": "Assume vendor uptime is sufficient",
            "detail": "Depend on the vendor service commitment alone.",
            "delta": [
              15,
              0,
              -5
            ],
            "cost": 0,
            "feedback": "Contractual availability does not replace internal continuity planning.",
            "action": "Review vendor commitments alongside internal recovery objectives."
          },
          {
            "title": "Duplicate all tools without testing",
            "detail": "Buy replacements but omit operational exercises.",
            "delta": [
              -5,
              0,
              0
            ],
            "cost": 0,
            "feedback": "Extra tooling may not be usable during a real disruption.",
            "action": "Test alternatives, access, data handling and failover procedures."
          }
        ]
      }
    ]
  },
  {
    "id": "strategy",
    "name": "The AI Investment Board",
    "category": "Business Strategy",
    "role": "Chief Executive Officer",
    "icon": "Target",
    "color": "#3730a3",
    "wash": "#eef2ff",
    "description": "Allocate a fictional A$250,000 budget and balance measurable value, readiness and risk.",
    "metrics": [
      "Delivery risk",
      "Readiness",
      "Stakeholder trust"
    ],
    "initial": [
      45,
      40,
      65
    ],
    "unit": "budget",
    "budget": 250000,
    "stages": [
      {
        "time": "Stage 1 · Portfolio",
        "from": "Leadership team",
        "message": "Competitors are adopting AI. Your organisation has A$250,000 for a fictional transformation portfolio.",
        "question": "What do you fund first?",
        "options": [
          {
            "title": "Prioritised workflow pilot",
            "detail": "Select a measurable, lower-risk workflow and establish a baseline.",
            "delta": [
              -10,
              15,
              10
            ],
            "cost": 60000,
            "feedback": "A focused pilot creates evidence before scaling.",
            "action": "Prioritise use cases by value, feasibility, risk and measurable baseline."
          },
          {
            "title": "Enterprise-wide rollout",
            "detail": "Commit broadly before testing data, processes and readiness.",
            "delta": [
              30,
              10,
              -5
            ],
            "cost": 200000,
            "feedback": "Most of the budget is committed before outcomes are established.",
            "action": "Introduce staged investment and readiness checks."
          },
          {
            "title": "Technology discovery only",
            "detail": "Fund a short discovery without committing to an operational pilot.",
            "delta": [
              -5,
              5,
              0
            ],
            "cost": 25000,
            "feedback": "Discovery preserves flexibility but has limited immediate operational evidence.",
            "action": "Set a discovery deadline and criteria to select a measurable pilot."
          }
        ]
      },
      {
        "time": "Stage 2 · Readiness",
        "from": "Data and risk lead",
        "message": "Data quality varies and some teams use different definitions of the same measures.",
        "question": "How do you handle readiness?",
        "options": [
          {
            "title": "Standardise critical data and controls",
            "detail": "Assign data owners and test accuracy, privacy and access.",
            "delta": [
              -15,
              20,
              10
            ],
            "cost": 45000,
            "feedback": "The pilot gains clearer inputs and accountability.",
            "action": "Define data standards, owners, privacy controls and acceptance tests."
          },
          {
            "title": "Start with a narrow clean dataset",
            "detail": "Limit the pilot to verified inputs and document exclusions.",
            "delta": [
              -5,
              10,
              5
            ],
            "cost": 20000,
            "feedback": "A narrower scope reduces complexity while preserving learning.",
            "action": "Record data exclusions and criteria for expanding scope."
          },
          {
            "title": "Skip data checks",
            "detail": "Assume the AI will resolve inconsistent data automatically.",
            "delta": [
              25,
              -10,
              -15
            ],
            "cost": 0,
            "feedback": "Poor inputs create unreliable outputs and undermine trust.",
            "action": "Introduce data-quality baselines and human review before use."
          }
        ]
      },
      {
        "time": "Stage 3 · Adoption",
        "from": "People and operations lead",
        "message": "Teams need guidance and clarity on how AI changes their work.",
        "question": "How do you support adoption?",
        "options": [
          {
            "title": "Role-based training and human review",
            "detail": "Provide practical training, feedback channels and clear decision rights.",
            "delta": [
              -15,
              20,
              15
            ],
            "cost": 40000,
            "feedback": "Teams learn how to use AI safely and accountably.",
            "action": "Define roles, human review, change champions and adoption measures."
          },
          {
            "title": "Provide a short optional briefing",
            "detail": "Publish guidance with limited practical support.",
            "delta": [
              5,
              5,
              0
            ],
            "cost": 10000,
            "feedback": "Some teams benefit, but adoption remains uneven.",
            "action": "Add targeted training and feedback for critical roles."
          },
          {
            "title": "Mandate usage immediately",
            "detail": "Measure usage without verifying outcomes or support needs.",
            "delta": [
              20,
              5,
              -15
            ],
            "cost": 0,
            "feedback": "Usage may rise without reliable business value.",
            "action": "Measure quality and outcomes rather than usage alone."
          }
        ]
      },
      {
        "time": "Stage 4 · Scale decision",
        "from": "Investment committee",
        "message": "The pilot has produced initial evidence, but long-term value is not yet established.",
        "question": "What do you do next?",
        "options": [
          {
            "title": "Fund a controlled expansion",
            "detail": "Release a further tranche subject to verified outcomes and controls.",
            "delta": [
              -15,
              15,
              10
            ],
            "cost": 60000,
            "feedback": "A gated expansion links investment to evidence.",
            "action": "Define stage gates, total cost, outcome metrics and stop criteria."
          },
          {
            "title": "Review and optimise before scaling",
            "detail": "Use the remaining time to validate results and strengthen the business case.",
            "delta": [
              -10,
              5,
              5
            ],
            "cost": 15000,
            "feedback": "More evidence is gathered before a larger commitment.",
            "action": "Validate benefits, ongoing costs and operational ownership."
          },
          {
            "title": "Scale with no further assessment",
            "detail": "Commit the remaining budget immediately.",
            "delta": [
              20,
              10,
              -10
            ],
            "cost": 0,
            "feedback": "Scaling without evidence increases uncertainty.",
            "action": "Require investment approval based on verified value, readiness and risk."
          }
        ]
      }
    ]
  }
,
{
  "id": "workforce",
  "name": "Build Your AI Workforce",
  "category": "AI Workforce",
  "role": "Transformation Lead",
  "icon": "Users",
  "color": "#115e59",
  "wash": "#f0fdfa",
  "description": "Design a hybrid transformation team with accountable human roles and safe AI handoffs.",
  "metrics": [
    "Operational risk",
    "Team readiness",
    "Stakeholder trust"
  ],
  "initial": [
    50,
    40,
    65
  ],
  "unit": "actions",
  "budget": null,
  "stages": [
    {
      "time": "Stage 1 · Task design",
      "from": "Business owner",
      "message": "A program team needs requirements, testing, knowledge and delivery support.",
      "question": "How do you allocate work?",
      "options": [
        {
          "title": "Map tasks and accountable owners",
          "detail": "Assign AI to drafting and analysis; humans validate and approve.",
          "delta": [
            -15,
            20,
            10
          ],
          "cost": 0,
          "feedback": "Accountability and task boundaries become explicit.",
          "action": "Create a task and responsibility matrix."
        },
        {
          "title": "Assign AI all decisions",
          "detail": "Remove human approval for consequential work.",
          "delta": [
            25,
            5,
            -15
          ],
          "cost": 0,
          "feedback": "Unreviewed decisions increase operational risk.",
          "action": "Restore human decision rights and approval gates."
        },
        {
          "title": "Keep every task manual",
          "detail": "Avoid AI until a low-risk pilot is identified.",
          "delta": [
            -5,
            0,
            0
          ],
          "cost": 0,
          "feedback": "Risk is contained but learning and capacity opportunities are limited.",
          "action": "Select a bounded low-risk experiment."
        }
      ]
    },
    {
      "time": "Stage 2 · Tool access",
      "from": "Security owner",
      "message": "The AI worker needs access to approved project materials.",
      "question": "What permissions do you grant?",
      "options": [
        {
          "title": "Least privilege and approval gates",
          "detail": "Use only approved sources and tools; require human approval for side effects.",
          "delta": [
            -20,
            15,
            10
          ],
          "cost": 0,
          "feedback": "The agent has a clear and auditable scope.",
          "action": "Define allowed tools, data and escalation."
        },
        {
          "title": "Grant unrestricted access",
          "detail": "Avoid access limits to maximise convenience.",
          "delta": [
            30,
            5,
            -20
          ],
          "cost": 0,
          "feedback": "Excess access increases potential harm.",
          "action": "Revoke excess access and test boundaries."
        },
        {
          "title": "Read-only access for the pilot",
          "detail": "Restrict the assistant to drafting using approved material.",
          "delta": [
            -10,
            10,
            5
          ],
          "cost": 0,
          "feedback": "Read-only scope supports controlled learning.",
          "action": "Document read-only scope and review outcomes."
        }
      ]
    },
    {
      "time": "Stage 3 · Adoption",
      "from": "People lead",
      "message": "Staff are concerned about new roles and workload.",
      "question": "How do you support them?",
      "options": [
        {
          "title": "Co-design training and feedback",
          "detail": "Involve staff, define roles, train reviewers and track workload.",
          "delta": [
            -15,
            20,
            15
          ],
          "cost": 0,
          "feedback": "People can understand and challenge new workflows.",
          "action": "Create role-based training and staff feedback loops."
        },
        {
          "title": "Mandate usage",
          "detail": "Track usage without measuring quality or workload.",
          "delta": [
            15,
            5,
            -15
          ],
          "cost": 0,
          "feedback": "Usage may rise without genuine value.",
          "action": "Track quality, workload and outcomes."
        },
        {
          "title": "Pilot with volunteers",
          "detail": "Start with a small group and document findings.",
          "delta": [
            -5,
            10,
            5
          ],
          "cost": 0,
          "feedback": "A bounded pilot provides feedback before scale.",
          "action": "Set criteria for representative testing."
        }
      ]
    },
    {
      "time": "Stage 4 · Operating model",
      "from": "Delivery sponsor",
      "message": "The pilot has produced useful drafts, but review effort varies.",
      "question": "How do you scale?",
      "options": [
        {
          "title": "Measure net value and govern rollout",
          "detail": "Validate quality, net capacity, risk and human oversight before expansion.",
          "delta": [
            -20,
            20,
            10
          ],
          "cost": 0,
          "feedback": "Scaling is tied to verified outcomes.",
          "action": "Set rollout gates, quality metrics and fallback."
        },
        {
          "title": "Measure AI activity alone",
          "detail": "Use number of prompts as the primary success measure.",
          "delta": [
            15,
            0,
            -10
          ],
          "cost": 0,
          "feedback": "Activity does not establish business value.",
          "action": "Measure net capacity, errors and rework."
        },
        {
          "title": "Pause and refine",
          "detail": "Improve exception handling before expansion.",
          "delta": [
            -10,
            5,
            5
          ],
          "cost": 0,
          "feedback": "The team reduces uncertainty before scaling.",
          "action": "Define remediation and retest criteria."
        }
      ]
    }
  ]
}
]
