'use strict'
const fs = require('node:fs/promises')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
const limit = 64 * 1024 * 1024

function safeName(value) {
  let name = String(value || '').normalize('NFC').replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-')
    .trim().slice(0, 75).replace(/[. ]+$/, '')
  if (/^(CON|AUX|NUL|PRN|CLOCK\$|COM\d|LPT\d)(\.|$)/i.test(name)) name = '_' + name
  return name || '智慧矿山'
}

async function atomicWrite(file, bytes) {
  const temp = path.join(path.dirname(file), '.mine-' + randomUUID() + '.tmp')
  try {
    await fs.writeFile(temp, bytes, {flag:'wx', flush:true})
    await fs.rename(temp, file)
  } finally {
    await fs.unlink(temp).catch(() => {})
  }
}

function checkProject(text) {
  if (typeof text !== 'string' || Buffer.byteLength(text) > limit) throw Error('方案不能超过 64 MB')
  const doc = JSON.parse(text)
  if (!Array.isArray(doc) || typeof doc[0] !== 'string' || !doc[1] || typeof doc[1] !== 'object' || Array.isArray(doc[1])) {
    throw Error('文件不是矿境 JSON 方案')
  }
  return doc
}

function createStore(dir) {
  const index = path.join(dir, 'recent-v1.json')
  let current = null, candidate = null, recent = []

  async function init() {
    await fs.mkdir(dir,{recursive:true})
    try {
      const list = JSON.parse(await fs.readFile(index,'utf8'))
      recent = list.filter(r => typeof r.path === 'string' && path.isAbsolute(r.path) &&
        path.extname(r.path).toLowerCase()==='.json' && typeof r.title==='string' && Number.isFinite(r.when)).slice(0,10)
    } catch (err) { if (err.code !== 'ENOENT') console.warn('最近项目列表无法读取') }
  }

  async function remember(file, name) {
    current = file
    recent = [{path:file, title:name || path.basename(file), when:Date.now()},
      ...recent.filter(r=>r.path.toLowerCase()!==file.toLowerCase())].slice(0,10)
    await atomicWrite(index,JSON.stringify(recent)).catch(()=>console.warn('无法更新最近项目'))
    return path.basename(file)
  }

  return {
    init,
    current:()=>current,
    list:()=>recent.map(r => ({...r})),
    clear:async()=>{await atomicWrite(index,'[]'); recent=[]},
    detach:()=>{current=null;candidate=null},
    async read(file, slot) {
      if (Number.isInteger(slot)) file=recent[slot]?.path
      if (!file || path.extname(file).toLowerCase()!=='.json') throw Error('请选择 JSON 方案')
      const stat=await fs.stat(file)
      if (!stat.isFile() || stat.size>limit) throw Error('只支持 64 MB 以内的 JSON 方案')
      const text=(await fs.readFile(file,'utf8')).replace(/^\uFEFF/,'')
      const doc=checkProject(text)
      candidate={file, title:doc[0], id:randomUUID()}
      return {text,id:candidate.id}
    },
    async accept(id) {
      if (!candidate || candidate.id!==id) throw Error('方案已变更，请重新打开')
      const item=candidate
      candidate=null
      return remember(item.file,item.title)
    },
    async write(file,text) {
      if (path.extname(file).toLowerCase()!=='.json') throw Error('方案文件名需以 .json 结尾')
      const doc=checkProject(text)
      await atomicWrite(file,text)
      return remember(file,doc[0])
    }
  }
}
module.exports={safeName,atomicWrite,createStore,limit}
