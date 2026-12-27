// Dated capability examples, not independent benchmark or pricing claims.
export const GUIDE_REVIEWED = '2026-12-27'
export const PROVIDERS = [
  {
    "id": "openai",
    "name": "ChatGPT",
    "examples": "GPT-6.2 Sol and GPT-6.2 Astra",
    "date": "2026-12-26",
    "description": "OpenAI positions Sol for everyday work and Astra for demanding professional tasks, including files. Availability and file tools depend on your plan and workspace.",
    "try": "Compare a concise email or formula explanation with a harder report-to-slides workflow. Ask for an editable file only where supported.",
    "source": "https://openai.com/index/introducing-gpt-6-2-astra-sol/"
  },
  {
    "id": "anthropic",
    "name": "Claude",
    "examples": "Claude Sonnet 5.6 and Opus 5.6",
    "date": "2026-12-21",
    "description": "Anthropic announced Sonnet 5.6 for everyday work and Opus 5.6 for more complex analysis and design. Check the app or API capabilities and access.",
    "try": "Test a long document summary and a chart explanation against the same approved sources.",
    "source": "https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6"
  },
  {
    "id": "google",
    "name": "Gemini / Google Workspace",
    "examples": "Gemini agent and minis, optimised for Gemini 4 Neon",
    "date": "2026-12-09",
    "description": "Google announced cross-app Workspace assistance. Availability, permissions and admin controls vary; never assume it can read or change every file.",
    "try": "Use a fictional Sheets table and compare the generated analysis against its source.",
    "source": "https://workspace.google.com/blog/product-announcements/introducing-the-gemini-agent-and-minis-in-google-workspace"
  },
  {
    "id": "microsoft",
    "name": "Microsoft 365 Copilot",
    "examples": "Copilot in Excel",
    "date": "2026-12-27",
    "description": "Microsoft documents native Excel tables, formulas, charts and PivotTables in Copilot. It requires a supported subscription, settings and environment.",
    "try": "In a copy of a synthetic workbook, generate a conditional total or a chart; validate the live formula and file.",
    "source": "https://support.microsoft.com/en-us/excel/copilot/get-started-with-copilot-in-excel"
  }
]
export const TASK_CHECKS = [
  {
    "task": "Everyday drafting",
    "approach": "Use a capable, fast model and include context, audience, facts and constraints.",
    "review": "Check names, dates, commitments and tone."
  },
  {
    "task": "Complex Excel or analysis",
    "approach": "Use a model or in-app assistant with workbook access where approved; request explicit formulas and test cases.",
    "review": "Recalculate, check references and manually verify sample cases."
  },
  {
    "task": "PowerPoint and Word",
    "approach": "Use a file-enabled assistant or build from a storyboard in your Office application.",
    "review": "Reopen the native file, render every page or slide and verify claims and editability."
  },
  {
    "task": "Research",
    "approach": "Choose an assistant with current web sources, or supply reliable sources yourself.",
    "review": "Open original sources, confirm dates and distinguish facts from interpretation."
  },
  {
    "task": "Repeatable or agent workflow",
    "approach": "Use the least permissions required, a safe test environment, limited actions and a review gate.",
    "review": "Test normal and exception paths. Approve before sending, publishing, buying or changing external systems."
  }
]
