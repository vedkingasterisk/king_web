import {test} from 'node:test'
import assert from 'node:assert/strict'
import {tsImport} from 'tsx/esm/api'
const {article,preflight,templates,event}=await tsImport('../server/contract.ts',import.meta.url)
const sample={title:'Structured fixture',path:'/blog/local-post/',doc:{type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'An isolated article for testing structured content.'}]}]}}
test('Editorial paths exclude ambiguous encodings, traversal and external URLs',()=>{
 for(const path of ['/blog/%2e/', '/blog/a//b/','/blog/../','//host/','/blog/?q=x','/post/#fragment','https://example.test/'])assert(!article.safeParse({...sample,path}).success)
 assert(article.safeParse({...sample,path:'/vicidial-webrtc-browser-based-calling/'}).success)
})
test('Every built-in theme has a strict palette and readable defaults',()=>{
 assert.equal(templates.length,4)
 for(const template of templates){
 const a=article.parse({...sample,theme:{template}})
 assert.equal(a.theme.template,template)
 assert(!a.noindex)
 assert.equal(preflight(a).errors.length,0)
 }
 assert(!article.safeParse({...sample,theme:{accent:'url(data:text/html,unsafe)'}}).success)
})
test('Preflight separates body requirements from SEO suggestions',()=>{
 const a=article.parse({...sample,doc:{type:'doc',content:[]}})
 assert(preflight(a).errors.length)
 assert(preflight(a).tips.length)
})
test('Analytics rejects extra personal fields and arbitrary event names',()=>{
 const e={id:crypto.randomUUID(),session:crypto.randomUUID(),visitor:crypto.randomUUID(),channel:'Direct',path:'/',device:'Phone',kind:'view'}
 assert(event.safeParse(e).success)
 assert(!event.safeParse({...e,email:'local@example.test'}).success)
 assert(!event.safeParse({...e,kind:'arbitrary'}).success)
})
