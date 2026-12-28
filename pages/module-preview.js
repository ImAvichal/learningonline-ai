import Head from 'next/head'
import ModuleLearningShell from '../components/ModuleLearningShell'
import { DEMO_MODULE } from '../data/module-preview.mjs'
import { MODULE_RESOURCES, MODULE_PACK_FILENAME, buildModulePack } from '../data/module-resources.mjs'

// Preview-only route. No authenticated content or progress writes.
export async function getServerSideProps({query,res}){
 if(process.env.VERCEL_ENV==='production')return {notFound:true}
 res.setHeader('X-Robots-Tag','noindex, nofollow')
 res.setHeader('Cache-Control','private, no-store')
 if(query.download!==undefined){
  const pack=query.download==='module-pack'
  const item=MODULE_RESOURCES.find(r=>r.id===query.download)
  if(!pack&&!item)return {notFound:true}
  const filename=pack?MODULE_PACK_FILENAME:item.filename
  const data=pack?buildModulePack():new TextEncoder().encode(item.content)
  res.setHeader('Content-Type',pack?'application/zip':item.format==='CSV'?'text/csv; charset=utf-8':'text/plain; charset=utf-8')
  res.setHeader('Content-Disposition',`attachment; filename="${filename}"`)
  res.setHeader('X-Content-Type-Options','nosniff')
  res.end(Buffer.from(data))
 }
 return {props:{}}
}
export default function ModulePreview(){
 return <><Head><title>LeO AI — Module learning experience preview</title><meta name="robots" content="noindex,nofollow"/></Head><ModuleLearningShell module={DEMO_MODULE}/></>
}
