import { readFileSync, readdirSync, lstatSync, readlinkSync, existsSync } from 'node:fs';
import { resolve, relative, sep, join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
export const digest = bytes => createHash('sha256').update(bytes).digest('hex');
/** @param {string} root @param {string} file @param {boolean} [mustExist] @param {Set<string>} [checkedDirs] */
export function owned(root, file, mustExist = true, checkedDirs = undefined) {
  if (typeof file !== 'string' || !file || file.includes('\\') || file.split('/').includes('..') || /^[A-Za-z]:|^\//.test(file)) throw Error('Expected a relative owned path');
  const base = resolve(root), full = resolve(base, file);
  if (full !== base && !full.startsWith(base + sep)) throw Error('Path leaves root');
  const parts = relative(base, full).split(sep).filter(Boolean);
  let current = base;
  for (let i = 0; i <= parts.length; i++) {
    if (i > 0) current = join(current, parts[i - 1]);
    const isDir = i < parts.length;
    if (isDir && checkedDirs?.has(current)) continue;
    try {
      const st = lstatSync(current);
      if (st.isSymbolicLink()) throw Error('Symlink path refused');
      if (isDir && st.isDirectory()) checkedDirs?.add(current);
    } catch (e) { if (e.code !== 'ENOENT' || mustExist) throw e; }
  }
  return full;
}
export const read = (root, file) => readFileSync(owned(root, file), 'utf8');
export function readOptional(root, file) { try { return read(root, file); } catch (e) { if (e.code === 'ENOENT') return ''; throw e; } }
export function jsonOptional(root, file, fallback = null) { const s = readOptional(root, file); return s ? JSON.parse(s) : fallback; }
export function walk(root, dir = '') {
  const files = [];
  for (const item of readdirSync(join(root, dir), {withFileTypes:true}).sort((a,b) => a.name.localeCompare(b.name))) {
    if (['.git','node_modules','.venv','dist','build','.test-work'].includes(item.name)) continue;
    const file = dir ? `${dir}/${item.name}` : item.name;
    if (item.isDirectory()) files.push(...walk(root,file));
    else files.push(file);
  }
  return files;
}
// A checked repository controls its own .git/config, so every git call switches off the keys that run programs.
const GIT_SAFE = ['-c', 'core.fsmonitor=false', '-c', 'core.hooksPath=/dev/null', '-c', 'core.untrackedCache=false'];
/** @param {string} root @param {string[]} args @param {{input?:string|Buffer, encoding?:any, maxBuffer?:number}} [options] @returns {any} */
export function git(root, args, {input, encoding = 'utf8', maxBuffer = 64*1024*1024} = {}) {
  return execFileSync('git', [...GIT_SAFE, '-C', root, ...args], {encoding, input, maxBuffer, stdio:[input === undefined ? 'ignore' : 'pipe','pipe','pipe'], env:{...process.env, GIT_CONFIG_NOSYSTEM:'1', GIT_TERMINAL_PROMPT:'0'}});
}
export function publicFiles(root) {
  let current = resolve(root);
  while (!existsSync(join(current,'.git'))) {
    const parent = dirname(current);
    if (parent === current) return walk(root);
    current = parent;
  }
  const gitlinks = new Set(git(root,['ls-files','-s','-z']).split('\0').flatMap(record => { const m = record.match(/^(\d+) [0-9a-f]+ \d\t([\s\S]*)$/); return m?.[1] === '160000' ? [m[2]] : []; }));
  return [...new Set(git(root,['ls-files','-z','--cached','--others','--exclude-standard']).split('\0').filter(file => file && !file.endsWith('/') && !gitlinks.has(file)))];
}
/** @param {string} root @param {string} file @param {Set<string>} [checkedDirs] */
export function textFile(root, file, checkedDirs = undefined) {
  const full = join(root,file), st = lstatSync(full);
  const bytes = st.isSymbolicLink() ? Buffer.from(readlinkSync(full)) : readFileSync(owned(root,file,true,checkedDirs));
  return bytes.includes(0) ? '' : bytes.toString('utf8');
}
