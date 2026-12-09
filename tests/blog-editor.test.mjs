import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { readFile,writeFile,unlink } from 'node:fs/promises';
import blogEditor from '../integrations/blog-editor.mjs';
let middleware;
blogEditor().hooks['astro:server:setup']({server:{middlewares:{use(path,handler){middleware=handler;}}}});
function request(method,body,headers={},url='/?slug=editor-test-fixture') {
 return new Promise(resolve=>{
  const req=Readable.from(body?[JSON.stringify(body)]:[]);
  Object.assign(req,{method,url,headers:{host:'localhost:4321',...headers}});
  const res={writeHead(status){this.status=status;},end(text){resolve({status:this.status,data:JSON.parse(text)});}};
  middleware(req,res);
 });
}
const paths=['en','bg'].map(lang=>new URL(`../src/content/blog/${lang}/editor-test-fixture.md`,import.meta.url));
const original='---\r\ntitle: Editor test\r\ndraft: true\r\n---\r\n\r\nBody must stay unchanged.\r\n';
const created=[];
try {
 for(const path of paths) { await writeFile(path,original,{flag:'wx'}); created.push(path); }
 const initial=await request('GET');assert.equal(initial.status,200);
 const headers={origin:'http://localhost:4321','x-editor-token':initial.data.token};
 assert.equal((await request('POST',{slug:'editor-test-fixture',language:'en',draft:false},{...headers,origin:'http://evil.example'})).status,403);
 assert.equal((await request('POST',{slug:'editor-test-fixture',language:'en',draft:false},{origin:'http://localhost:4321'})).status,403);
 assert.equal((await request('GET',null,{},'/?slug=../outside')).status,400);
 assert.equal((await request('POST',{slug:'editor-test-fixture',language:'en',draft:false},headers)).status,200);
 assert.equal(await readFile(paths[0],'utf8'),original.replace('draft: true','draft: false'));
 assert.equal(await readFile(paths[1],'utf8'),original);
 assert.equal((await request('POST',{slug:'editor-test-fixture',language:'both',draft:false},headers)).status,200);
 assert.equal(await readFile(paths[1],'utf8'),original.replace('draft: true','draft: false'));
 assert.equal((await request('POST',{slug:'editor-test-fixture',language:'both',draft:true},headers)).status,200);
 for(const path of paths)assert.equal(await readFile(path,'utf8'),original);
 console.log('PASS: independent status changes, both-language publication, reverting to draft, exact Markdown preservation, and request validation.');
} finally { for(const path of created)await unlink(path).catch(()=>{}); }
