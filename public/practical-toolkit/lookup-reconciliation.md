# LeO AI — Reconcile two lists

Editable practice worksheet (Markdown text), version 2026-12-27. Fictional data only. Do not upload unapproved information to an AI assistant. No bookings, messages, transactions or system changes are authorised by this exercise.

## Objective
Match unique IDs and reveal amount differences without dropping unmatched records.

## Synthetic starting scenario
List A: INV01 120; INV02 80; INV03 50; INV04 0. List B: INV01 120; INV02 75; INV03 50 twice; INV05 10. All amounts same fictional currency.

## Practice
1. Separate duplicate, missing and unique keys before lookup.
2. Build an exception report and reconcile counts/amounts for each original list.
3. Flag amount mismatches; do not silently select one duplicate or convert missing to zero.

## Your own authorised context
- Inputs / criteria: [write here]
- Draft output: [write here]
- Validation evidence: [write here]
- Unresolved questions: [write here]

## Expected result / review
INV01 matches; INV02 differs by 5; INV03 duplicate in B; INV04 absent in B with valid zero; INV05 absent in A. A total 250; B total 305.

Compare your result independently to the scenario. Use a copy of your files. Do not treat a generated answer as confirmed.

Related prompt: XL-06. Use the Practical Toolkit to customise, copy or download it. Actual file creation depends on the AI tool and version.
