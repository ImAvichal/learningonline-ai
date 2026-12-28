# LeO AI — Fix an Excel formula

Editable practice worksheet (Markdown text), version 2026-12-27. Fictional data only. Do not upload unapproved information to an AI assistant. No bookings, messages, transactions or system changes are authorised by this exercise.

## Objective
Use IF, COUNTIF and SUMIFS to separate valid paid records from exceptions.

## Synthetic starting scenario
Synthetic orders: A01 NSW Paid 100; A02 NSW Paid 150; A03 VIC Paid 80; A04 NSW Pending 40; A05 NSW Paid 0; A06 NSW Paid 70; A06 NSW Paid 70; A07 NSW Paid [blank]. Columns: ID, region, status, amount, quality. Both repeated ID rows must be flagged. A genuine zero is valid.

## Practice
1. Paste the eight rows into a blank workbook, preserving the original. Ask for a quality flag and a SUMIFS total.
2. Use a counted duplicate rule and a missing-amount check, not blanket IFERROR(...,0).
3. Check the formula on valid zero, blank, two repeated IDs and an out-of-region order.

## Your own authorised context
- Inputs / criteria: [write here]
- Draft output: [write here]
- Validation evidence: [write here]
- Unresolved questions: [write here]

## Expected result / review
Verified NSW Paid total 250; 2 duplicate rows; 1 missing amount. Change A01 to 125 => 275; restore 100. The practice text is not a prebuilt XLSX.

Compare your result independently to the scenario. Use a copy of your files. Do not treat a generated answer as confirmed.

Related prompt: XL-02. Use the Practical Toolkit to customise, copy or download it. Actual file creation depends on the AI tool and version.
