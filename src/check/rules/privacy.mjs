import { readFileSync, lstatSync, existsSync, realpathSync } from 'node:fs';
import { resolve, join, dirname, relative, delimiter } from 'node:path';
import { rule,fail,skip } from '../rule.mjs';
import { git } from '../../io.mjs';
const placeholder=/^(?:you|user|<user>|me|example|runner|name)$/i;
const homeName=/\/(?:Users|home)\/([^/\\\s"'`)\]},;]+)|[A-Za-z]:\\{1,2}Users\\{1,2}([^\\\s"'`)\]},;]+)/g;
export function pathHits(text) {
  if(!text.includes('Users')&&!text.includes('/home/'))return [];
  const hits=[];for(const m of text.matchAll(homeName)){const name=(m[1]||m[2]).replace(/[.:!?]+$/,'');if(name&&!placeholder.test(name))hits.push(m.index);}return hits;
}
const tokenFast=/gh[pousr]_|github_pat_|npm_|sk-|AKIA|xox[baprs]-|-----BEGIN |AIza/;
const tokenPatterns=[/gh[pousr]_[A-Za-z0-9]{20,}/g,/github_pat_[A-Za-z0-9_]{20,}/g,/npm_[A-Za-z0-9]{20,}/g,/sk-(?:proj-)?[A-Za-z0-9_-]{20,}/g,/AKIA[A-Z0-9]{16}/g,/xox[baprs]-[A-Za-z0-9-]{20,}/g,/-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g,/AIza[A-Za-z0-9_-]{30,}/g];
export const tokenHits=text=>tokenFast.test(text)?tokenPatterns.flatMap(re=>[...text.matchAll(re)].map(m=>m.index)):[];
const compileTerms=terms=>terms.map(t=>typeof t==='string'?{plain:t,re:new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g')}:{plain:null,re:t});
export function loadPrivateLists(root,env=process.env) {
  const paths=[join(root,'.repo-build/private.local.txt'),...(env.REPO_BUILD_PRIVATE_LISTS||'').split(delimiter).filter(Boolean).map(p=>resolve(p))];
  const lists=[],terms=[],allow=[],problems=[];
  for(const [i,path] of [...new Set(paths)].entries()) {
    if(!existsSync(path)){if(i>0)throw Error('Configured private list is unavailable');continue;}
    if(lstatSync(path).isSymbolicLink()||!lstatSync(path).isFile())throw Error('Private list must be a regular file');
    const real=realpathSync(path);let current=dirname(real);
    while(true){if(existsSync(join(current,'.git'))&&git(current,['ls-files','-z','--cached','--',`:(literal)${relative(current,real)}`]).length)problems.push('A private list is tracked by git.');const p=dirname(current);if(p===current)break;current=p;}
    lists.push(real);
    for(const raw of readFileSync(real,'utf8').split(/\r?\n/)){
      const s=raw.trim();if(!s||s.startsWith('#'))continue;
      if(s.startsWith('allow:')){if(!s.slice(6).trim())throw Error('Empty private list allow entry');allow.push(s.slice(6).trim().toLowerCase());}
      else if(s.startsWith('re:')){try{terms.push(new RegExp(s.slice(3),'gi'));}catch{throw Error('Invalid private list regular expression');}}
      else terms.push(s.toLowerCase());
    }
  }
  return {paths:lists,terms,compiled:compileTerms(terms),allow,problems};
}
export function listHits(text,list) {
  const compiled=list.compiled||(list.compiled=compileTerms(list.terms));
  if(!compiled.length)return [];
  const lower=text.toLowerCase(),hits=[];let spans=null;
  const getSpans=()=>{if(spans===null){spans=[];for(const a of list.allow){let i=lower.indexOf(a);while(i>=0){spans.push([i,i+a.length]);i=lower.indexOf(a,i+1);}}}return spans;};
  for(const item of compiled){
    if(item.plain!==null&&!lower.includes(item.plain))continue;
    const target=item.plain!==null?lower:text;
    for(const m of target.matchAll(item.re)){
      const i=m.index,n=m[0].length;
      if(!list.allow.length||!getSpans().some(([a,b])=>i>=a&&i+n<=b))hits.push(i);
    }
  }
  return hits;
}
// Each blob is read once by object id and keeps the path where it was first seen; binary blobs skip UTF-8 decoding.
function blobsOnce(root) {
  const firstPath=new Map();
  for(const line of git(root,['rev-list','--objects','--all']).split('\n')){const at=line.indexOf(' ');if(at>0&&!firstPath.has(line.slice(0,at)))firstPath.set(line.slice(0,at),line.slice(at+1));else if(at<0&&line&&!firstPath.has(line))firstPath.set(line,'');}
  const oids=[...firstPath.keys()];if(!oids.length)return [];
  const sizes=git(root,['cat-file','--batch-check=%(objectname) %(objecttype) %(objectsize)'],{input:oids.join('\n')+'\n'}).split('\n').filter(Boolean).map(row=>row.split(' ')).filter(row=>row[1]==='blob');
  const batches=[];let current=[],total=0;
  for(const [oid,,size] of sizes){current.push(oid);total+=Number(size);if(total>=32*1024*1024||current.length>=5000){batches.push(current);current=[];total=0;}}
  if(current.length)batches.push(current);
  const items=[];
  for(const batch of batches){
    const out=git(root,['cat-file','--batch'],{input:Buffer.from(batch.join('\n')+'\n'),encoding:'buffer',maxBuffer:1024*1024*1024});
    let at=0;
    for(const oid of batch){
      const eol=out.indexOf(10,at),size=Number(out.toString('utf8',at,eol).split(' ')[2]),slice=out.subarray(eol+1,eol+1+size);
      items.push({file:`history:${oid}:${firstPath.get(oid)}`,name:firstPath.get(oid),text:slice.includes(0)?'\0':slice.toString('utf8')});
      at=eol+1+size+1;
    }
  }
  return items;
}
export function historyItems(root) {
  const items=[];
  for(const record of git(root,['log','--all','-z','--no-textconv','--no-ext-diff','--format=%H%n%B']).split('\0').filter(Boolean)){const eol=record.indexOf('\n');items.push({file:`history:${record.slice(0,eol).trim()}:message`,text:record.slice(eol+1)});}
  items.push(...blobsOnce(root));
  const tagRefs=git(root,['for-each-ref','--format=%(refname)','refs/tags']).trim().split('\n').filter(Boolean);
  if(tagRefs.length){
    const out=git(root,['cat-file','--batch'],{input:Buffer.from(tagRefs.join('\n')+'\n'),encoding:'buffer',maxBuffer:64*1024*1024});
    let at=0;
    for(const ref of tagRefs){
      const eol=out.indexOf(10,at),parts=out.toString('utf8',at,eol).split(' '),size=Number(parts[2]||0);
      if(parts[1]==='missing'){at=eol+1;continue;}
      const slice=out.subarray(eol+1,eol+1+size);
      items.push({file:`tag:${ref}`,name:ref,text:slice.includes(0)?'\0':slice.toString('utf8')});
      at=eol+1+size+1;
    }
  }
  return items;
}
const preparedCache=new WeakMap();
function prepareScan(c) {
  let entry=preparedCache.get(c);
  if(!entry){
    const workItems=[],workErrors=[],listPaths=c.privateLists.paths.length?new Set(c.privateLists.paths):null;
    for(const file of c.files){
      if(listPaths){try{if(listPaths.has(realpathSync(resolve(c.root,file))))continue;}catch{}}
      try{const text=c.read(file);workItems.push({file,name:file,lines:text.includes('\0')?null:text.split('\n')});}
      catch(e){workErrors.push({file,detail:e.code||e.message});}
    }
    entry={workItems,workErrors,historyItems:null};
    preparedCache.set(c,entry);
  }
  if(c.options.history&&entry.historyItems===null){
    entry.historyItems=c.history.map(item=>({file:item.file,name:item.name,lines:item.text.includes('\0')?null:item.text.split('\n')}));
  }
  return entry;
}
function scan(c,probe,message,history=false) {
  const {workItems,workErrors,historyItems:hist}=prepareScan(c);
  const findings=workErrors.map(e=>fail(e.file,`Unreadable path, so it was not scanned (${e.detail}).`,0));
  const sets=history&&c.options.history&&hist?[workItems,hist]:[workItems];
  for(const group of sets)for(const item of group){
    if(item.name&&probe(item.name).length)findings.push(fail(item.file,message+' (filename)',0));
    if(item.lines)for(let i=0;i<item.lines.length;i++)if(probe(item.lines[i]).length)findings.push(fail(item.file,message,i+1));
  }
  return findings;
}
const fileDomain=/(?:^|\.)(?:md|txt|json|js|mjs|cjs|ts|yml|yaml|toml|py|sh)$/;
// A file reference has no mailbox name: "`@AGENTS.md`", or the escaped newline in a quoted "\n@AGENTS.md" source string.
const fileReference=(m,text)=>{const local=m[0].split('@')[0];return !/[A-Za-z0-9]/.test(local)||local==='n'&&text[m.index-1]==='\\';};
const emailPattern=/[A-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
export function emailHits(text,facts={},allowSet=null) {
  if(!text.includes('@'))return [];
  const allow=allowSet||new Set((facts.emails_allow||[]).map(x=>x.toLowerCase()));
  return [...text.matchAll(emailPattern)].filter(m=>{
    const raw=m[0].toLowerCase(),s=raw.startsWith("'")&&text[m.index+m[0].length]==="'"?raw.slice(1):raw,domain=s.split('@')[1];
    return !allow.has(s)&&!['noreply@anthropic.com','noreply@openai.com'].includes(s)&&!['users.noreply.github.com','example.com','example.org','example.net'].includes(domain)&&!/(?:^|\.)(?:invalid|test|example|localhost)$/.test(domain)&&!(fileDomain.test(domain)&&fileReference(m,text));
  }).map(m=>m.index);
}
export default [
rule('P_PATH','registries','03-scaffold','Keep home paths private','Local usernames are private environment details.','Home paths use placeholder usernames in contents and filenames.',c=>scan(c,pathHits,'Replace the private home path with a placeholder.',true)),
rule('P_EMAIL','registries','03-scaffold','Publish only approved contact addresses','A contact address should be an explicit public choice.','Email addresses are in the allowlist or a standard example or noreply domain.',c=>{const allow=new Set((c.facts.emails_allow||[]).map(x=>x.toLowerCase()));return scan(c,text=>emailHits(text,c.facts,allow),'Use an explicitly approved public email address.');}),
rule('P_TOKEN','registries','03-scaffold','Keep token-shaped values private','A public artifact must not carry access credentials.','Token-shaped strings and private key headers are absent.',c=>scan(c,tokenHits,'Remove the token-shaped value.',true)),
rule('P_LIST','registries','03-scaffold','Apply the maintainer privacy lists','Private names are supplied locally by the maintainer.','Untracked list files contain no matches in the public tree or history.',c=>c.privateLists.problems.length?c.privateLists.problems.map(m=>fail('.repo-build/private.local.txt',m)):c.privateLists.paths.length?scan(c,text=>listHits(text,c.privateLists),'Remove the private-list match.',true):[skip('No maintainer private list supplied.')])
];
