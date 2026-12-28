# Practical Toolkit — native Office companions
29 December 2026. Development preview, not production.

## Scope
Every existing deliberately public starter worksheet and guided lab has one editable, macro-free native Office companion. This is 12 practical topics, 24 files (12 Markdown + 12 Office), not 24 distinct native packs and not a release of the 44 historical course template entries. The first formula lab reuses the existing synthetic exercise workbook; the other 11 files were authored for this stage.

| Companion | Format | Worked case / expected result |
| --- | --- | --- |
| formula-lab | XLSX | Practice, solution and guide: paid NSW total 250, two duplicate rows, one missing amount |
| lookup-reconciliation | XLSX | A 250, B 305; matched, mismatched, duplicate, missing on either side; change a payment to see the status update |
| data-cleaning | XLSX | Four retained string IDs, trimmed/uppercase states, one unknown date; date conversion is explicitly manual |
| kpi-report | XLSX | Completed/due editable chart and weighted rate 11/15 = 73.3%; zero denominator n.a. |
| weekly-plan | XLSX | Monday sample, 90-minute focus, travel, 330 planned minutes and zero overlap; change start to flag conflicts |
| executive-deck | PPTX | Six editable decision slides, no invented savings or approval |
| data-to-slides | PPTX | Two editable slides, native chart with embedded data, rates 80%, 75%, 95% plus counts |
| clear-writing | DOCX | Worked email and fill-in template; no invented commitments |
| sop-workflow | DOCX | Worked process with stop conditions and editable steps/exception table |
| meeting-actions | DOCX | Action evidence and missing dates, blank meeting register |
| requirements-testing | DOCX | Seven cases mapped to requirements plus blank test plan |
| family-life | DOCX | Two meal ideas, combined shopping list, allergy/label check and editable family plan |

## Verification
- Four newly authored workbooks recalculated using the artifact authoring engine; representative editable input changed then restored in each; error scan found no match. Saved workbook caches re-read, including the existing formula lab results. Actual desktop Excel compatibility still requires a user/application check.
- Eight slides were reopened and rendered from saved PowerPoint. Slide package integrity passes for both decks; editable chart embedded workbook contains 0.80, 0.75 and 0.95. Word captured seven rendered pages across five files; all examples and editable tables checked.
- Native public mapping explicitly ties every published Office file to an existing public starter topic. Manifest stores exact MIME, SHA-256, byte length, version, filename and access. Static guard rejects changed bytes, unlisted files, missing topic mappings and unknown private IDs. Public browser smoke checks verify all 12 HTTP responses and an actual browser download on desktop and mobile.
- No private templates, paid resources, storage policy, prices, existing learner access, Stripe flow, database or customer data were changed. Public resource selection is preview-only pending founder launch approval.
- Remaining release gates: obtain read-only historical storage/policy audit and verified file mapping; require real safe authenticated/expired-trial/paid and no-charge payment paths, cross-provider benchmarks, commercial review. Do not enable paid historical downloads without server-side entitlement and storage verification. Do not merge or promote while mandatory checks are absent.
