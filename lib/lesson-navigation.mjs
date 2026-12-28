// Headings come from the existing, authored course HTML. Stable lesson-scoped
// anchors preserve the dashboard's #course tab hash: buttons scroll, not navigate.
export function prepareLesson(html='',lessonId='lesson'){
 const topics=[]
 const cleaned=html.replace(/<h([23])\b([^>]*)>([\s\S]*?)<\/h\1>/gi,(match,level,attributes,body)=>{
  const label=body.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").trim()
  const existing=attributes.match(/\bid\s*=\s*["']([^"']+)["']/i)
  const id=existing?.[1]??'leo-topic-'+lessonId+'-'+(topics.length+1)
  if(label)topics.push({id,label,level:Number(level)})
  return '<h'+level+attributes+(existing?'':' id="'+id+'"')+' tabindex="-1">'+body+'</h'+level+'>'
 })
 return {html:cleaned,topics}
}
