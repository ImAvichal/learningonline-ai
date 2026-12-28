// Store-only ZIP with CRC32; all file names and data are fixed, original material.
// Uses standard Uint8Array/DataView so it can be tested without native dependencies.
function crc32(bytes){
 let crc=0xffffffff
 for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
 return (crc^0xffffffff)>>>0
}
export function buildLearningZip(resources){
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

// This runs only in the signed-in learning interface, using exactly the
// filtered lessons already available to that learner. No resource endpoint,
// privileged API, private storage path or public static paid file is created.
export function lessonNotes(lesson,recap,prompt=''){
 const template=document.createElement('template')
 template.innerHTML=lesson.content
 const lines=[]
 function walk(node){
  if(node.nodeType===3){lines.push(node.textContent);return}
  if(node.nodeType!==1&&node.nodeType!==11)return
  const tag=node.nodeName.toLowerCase()
  if(['script','style','iframe','object','embed','svg','img','video','audio','form'].includes(tag))return
  if(/^h[1-6]$/.test(tag))lines.push('\n\n'+('#'.repeat(Math.min(6,Number(tag[1])+1)))+' ')
  else if(tag==='li')lines.push('\n- ')
  else if(tag==='tr')lines.push('\n')
  else if(['p','div','pre','ul','ol','table'].includes(tag))lines.push('\n\n')
  for(const child of node.childNodes)walk(child)
  if(tag==='td'||tag==='th')lines.push(' | ')
  if(tag==='a'){const href=node.getAttribute('href');if(/^https?:\/\//i.test(href||''))lines.push(' ('+href+')')}
  if(/^h[1-6]$/.test(tag)||['p','div','pre','ul','ol','table','tr'].includes(tag))lines.push('\n')
 }
 walk(template.content)
 return '# '+lesson.title+'\n\nLeO AI | Learning notes\n\n'+lines.join('').replace(/\n{3,}/g,'\n\n').trim()+'\n\n## What you’ve learned\n\n'+recap.map(x=>'- '+x).join('\n')+(prompt?'\n\n## Try it yourself\n\n'+prompt:'')+'\n\nUse only fictional or authorised information. Verify AI results before relying on them.\n'
}
export function makeLearningFiles(lessons,recaps,prompts={}){
 return lessons.map(lesson=>({filename:lesson.id+'.md',content:lessonNotes(lesson,recaps[lesson.id]||[],prompts[lesson.id])}))
}
export function downloadLearningFile(filename,bytes,mime){
 const url=URL.createObjectURL(new Blob([bytes],{type:mime}))
 const anchor=document.createElement('a')
 anchor.href=url;anchor.download=filename;document.body.appendChild(anchor);anchor.click();anchor.remove()
 setTimeout(()=>URL.revokeObjectURL(url),1000)
}
