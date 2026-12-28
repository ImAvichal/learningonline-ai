// Standalone, original, fictional materials for the public preview.
// Do not add members-only course files to this client-visible catalogue.
export const MODULE_RESOURCES = [
 {id:'prompt-cheat-sheet',name:'Prompt building cheat sheet',filename:'prompt-cheat-sheet.md',format:'Markdown',description:'A reusable four-part prompt and a review checklist.',lessonIds:['frame-task','write-prompt'],content:`# LeO AI | Prompt building cheat sheet

## Four building blocks
- Context: who is the output for? What information is relevant?
- Task: what specific action should the assistant take?
- Constraints: what must it not invent, share or assume?
- Format: how should the answer be presented?

## Reusable prompt
Using ONLY the approved information below, [describe the task] for [audience].
Return [format]. Label missing facts as "to clarify". Separate assumptions from confirmed facts.
Do not include personal or confidential information. Explain any important uncertainties.

## Review before using
- Check facts, numbers, names and dates against the source.
- Confirm that all required output fields are present.
- Remove unsupported claims. Obtain human approval when needed.
`},
 {id:'meeting-notes',name:'Fictional meeting exercise',filename:'meeting-notes.txt',format:'Text',description:'Safe sample notes to practise prompts, summaries and verification.',lessonIds:['frame-task','write-prompt','review-output'],content:`LeO AI | Fictional project meeting notes
All names, facts and decisions below are invented for practice.

The team decided to prepare a one-page onboarding guide. Maya owns the first draft; the due date is not yet agreed. Jamie will gather three sample questions by Friday 15 January 2027. A review session was proposed for the following week but is not confirmed.
The group did not approve a budget or select a supplier.

Exercise:
Ask your assistant for a table of decisions, actions, owners and dates. Require unknown details to be labelled "to clarify". Verify each statement against these notes. A correct summary must not invent a date for Maya's draft or claim that a budget, supplier or review date was approved.
`},
 {id:'output-review',name:'AI output review checklist',filename:'output-review-checklist.md',format:'Markdown',description:'A practical pre-release quality and safety checklist.',lessonIds:['review-output','excel-workflow'],content:`# LeO AI | Output review checklist

Task: __________________________
Source used: ___________________
Reviewer: ______________________

- [ ] Input was fictional or approved for this tool.
- [ ] Each important claim matches the original source.
- [ ] Numbers, units, dates and calculations were independently checked.
- [ ] Missing facts, assumptions and uncertainties are labelled.
- [ ] The output meets the requested format and audience.
- [ ] Any required human approval has been obtained before use.

Record changes, open questions and limitations here:
_______________________________
`},
 {id:'excel-practice',name:'Excel sample data',filename:'excel-practice-data.csv',format:'CSV',description:'Four fictional orders, matching the lesson exercise. Open in Excel.',lessonIds:['excel-workflow'],content:'Region,Status,Amount\r\nNSW,Paid,100\r\nVIC,Paid,200\r\nNSW,Pending,75\r\nNSW,Paid,150\r\n'}
]

export const MODULE_PACK_FILENAME='leo-ai-everyday-ai-module-pack.zip'

// Store-only ZIP with CRC32; all file names and data are fixed, original material.
// Uses standard Uint8Array/DataView so it can be tested without native dependencies.
function crc32(bytes){
 let crc=0xffffffff
 for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
 return (crc^0xffffffff)>>>0
}
export function buildModulePack(resources=MODULE_RESOURCES){
 const encoder=new TextEncoder(),chunks=[],central=[]
 let offset=0,centralSize=0
 for(const resource of resources){
  const name=encoder.encode(resource.filename),data=encoder.encode(resource.content),crc=crc32(data)
  const header=new Uint8Array(30+name.length),h=new DataView(header.buffer)
  h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,0x21,true)
  h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,name.length,true);header.set(name,30)
  chunks.push(header,data)
  const entry=new Uint8Array(46+name.length),e=new DataView(entry.buffer)
  e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x800,true);e.setUint16(14,0x21,true)
  e.setUint32(16,crc,true);e.setUint32(20,data.length,true);e.setUint32(24,data.length,true);e.setUint16(28,name.length,true);e.setUint32(42,offset,true);entry.set(name,46)
  central.push(entry);centralSize+=entry.length;offset+=header.length+data.length
 }
 const end=new Uint8Array(22),d=new DataView(end.buffer)
 d.setUint32(0,0x06054b50,true);d.setUint16(8,resources.length,true);d.setUint16(10,resources.length,true);d.setUint32(12,centralSize,true);d.setUint32(16,offset,true)
 const result=new Uint8Array(offset+centralSize+end.length);let pos=0
 for(const chunk of [...chunks,...central,end]){result.set(chunk,pos);pos+=chunk.length}
 return result
}
