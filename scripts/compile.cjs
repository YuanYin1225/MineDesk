'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const root=path.resolve(__dirname,'..'),source=path.join(root,'src'),dest=path.join(root,'out')
const ui=path.join(source,'ui'),assets=path.join(ui,'assets')
const read=(file)=>fs.readFileSync(path.join(ui,file),'utf8').replace(/^\uFEFF/,'').trim()
const emit=(file,data)=>fs.writeFileSync(path.join(dest,file),data)
const names=['mine','p18','d287','d292','d278','p19','p20','p21','d304','d291','p17','p22','p38','p83','p103','p104','p107','p108','p124']
const files=fs.readdirSync(assets)
const pics={}
for(const key of names){
  const list=files.filter(f=>path.parse(f).name===key&&/\.jpe?g$|\.png$/.test(f))
  if(list.length!==1)throw Error('缺少或重复的参考图 '+key)
  pics[key]='assets/'+list[0]
}
const base=read('基础数据.js').replace('RAW_DATA',()=>JSON.stringify(JSON.parse(read('目录.json'))))
const labels=read('短标题.txt').split(/\r?\n/).map(l=>l.split('|'))
const db=vm.runInNewContext(base+'\n;db')
const titles={}
for(let j=0;j<9;j++){
  const ids=Object.keys(db).filter(k=>k.startsWith(j+'-'))
  if(labels[j]?.length!==ids.length)throw Error('系统 '+(j+1)+' 的标题数量不匹配')
  ids.forEach((id,n)=>{titles[id]=labels[j][n]})
}
if(Object.keys(db).length!==205)throw Error('需求目录条目数量异常')
const html=read('模板.html')
const script=["'use strict';",'const pics='+JSON.stringify(pics)+';',base,'const titles='+JSON.stringify(titles)+';',
  ...['图标.js','界面.js','场景.js','方案.js','desktop.js'].map(read)].join('\n')
if(/\son(click|change|input)="/i.test(html+script))throw Error('发现内联事件')
new vm.Script(script,{filename:'app.js'})
fs.mkdirSync(path.join(dest,'ui','assets'),{recursive:true})
for(const file of ['main.cjs','preload.cjs','documents.cjs']){
  const code=fs.readFileSync(path.join(source,file),'utf8')
  new vm.Script(code,{filename:file})
  emit(file,code)
}
emit('mine.ico',require('./icon.cjs')())
emit('ui/index.html',html)
emit('ui/app.css',read('界面.css')+'\n'+read('desktop.css'))
emit('ui/app.js',script)
for(const file of Object.values(pics))fs.copyFileSync(path.join(ui,file),path.join(dest,'ui',file))
console.log('MineDesk '+require('../package.json').version+' | 9 systems | 205 options | 19 images | out/')
