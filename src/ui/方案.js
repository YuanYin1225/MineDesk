let savedPic='',imageKey='',saving=null,timer,rev=0,dirty=false
const pack=(pic=localPic)=>[$('mine').value,s,pic,view,i]
const statusMsg=(t,warn=false)=>{$('status').textContent=t;$('status').classList.toggle('warn',warn)}
function cacheImage(id,data){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('mine-figures',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('photos')
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>{
    const database=request.result,tx=database.transaction('photos',data?'readwrite':'readonly'),store=tx.objectStore('photos')
    const result=data?store.put(data,id):store.get(id)
    tx.oncomplete=()=>{database.close();resolve(result.result)}
    tx.onabort=()=>{database.close();reject(tx.error)}
  }
 })
}
async function sync(changed=true){
 if(changed)markChanged(true)
 const seq=++rev
 try{
  let pic=localPic
  if(pic.length>1200000){
   if(savedPic!==pic){
    savedPic=pic;imageKey='idb-'+Date.now()+'-'+Math.random().toString(36).slice(2)
    saving=cacheImage(imageKey,pic)
   }
   await saving
   if(seq!==rev)return
   pic=imageKey
  }
  localStorage.setItem(key,JSON.stringify(pack(pic)))
  dirty=false;statusMsg(modified?'草稿已存 · 项目待保存':'本机草稿已同步')
 }catch{
  if(seq!==rev)return
  savedPic='';dirty=true;statusMsg('未自动保存，请手动保存方案',true)
 }
}
async function validImage(src){
 if(typeof src!=='string'||!/^data:image\/(png|jpeg|webp);base64,/.test(src))throw Error()
 const im=new Image();im.src=src;await im.decode()
}
async function restore(t,manual=false){
 const [name,obj,source='',v='mine',sys]=JSON.parse(t)
 if(typeof name!=='string'||!obj||Array.isArray(obj)||typeof obj!=='object'||typeof source!=='string')throw Error()
 for(let [k,r] of Object.entries(obj)){
  if(!/^[0-8][-px]\d+$/.test(k)||(!db[k]&&!k.includes('x'))||!Array.isArray(r)||![8,9].includes(r.length)||r[0]!==+k[0]||!Number.isInteger(r[5])||!options[r[5]]||!phases.includes(r[6])||[1,2,7].some(n=>typeof r[n]!=='string')||[3,4].some(n=>r[n]!=null&&typeof r[n]!=='string'))throw Error()
  if(r[8]&&(!Array.isArray(r[8])||r[8].length!==3||typeof r[8][0]!=='string'||!Object.hasOwn(views,r[8][0])||!r[8].slice(1).every(x=>Number.isFinite(x)&&x>=0&&x<=100)||(r[8][0]==='local'&&!source)))throw Error()
 }
 const cached=!manual&&source.startsWith('idb-')
 const pic=cached?await cacheImage(source):source
 if(source)await validImage(pic)
 if(cached){savedPic=pic;imageKey=source;saving=Promise.resolve()}
 localPic=pic;$('mine').value=name;s=obj
 i=Number.isInteger(sys)&&names[sys]?sys:s[ordered()[0]]?.[0]??3
 previous='';view=typeof v==='string'&&Object.hasOwn(views,v)&&(v!=='local'||pic)?v:'mine'
 if(!manual&&sys===undefined&&!name&&!pic&&!keys().length&&view==='d292')view='mine'
 resetFilter();expanded.clear();refresh(false)
 if(!manual)statusMsg('已恢复本机草稿')
}
function review(){
 const rows=ordered()
 const summary=phases.map(f=>f+' '+rows.filter(k=>s[k][6]===f).length+' 项').join('　')
 let content='<small class="reportDate">矿境 · 智慧矿山选配平台　'+new Date().toLocaleDateString('zh-CN')+'</small><div class="row"><b>已选 '+rows.length+' 项</b>　'+summary+' <button data-click="pdf">保存 PDF</button><button data-click="print">打印方案</button><button class="cta" data-click="csv">导出清单</button></div><span class="result"></span><p>需求讨论稿 · 供货范围、接口及验收标准需另行确认</p>'
 if(!rows.length)content+='<div class="empty">暂未选配。请在系统列表中勾选功能，或添加矿方定制需求。</div>'
 for(let j=0;j<9;j++){
  let sub=rows.filter(k=>s[k][0]===j)
  if(!sub.length)continue
  content+='<h3>'+num(j)+'　'+names[j]+' · '+sub.length+' 项</h3>'
  for(let k of sub){
   const r=s[k],[,g,t,,,m,f,n]=r
   content+=`<article class="reviewLine"><div class="row"><b>#${code(k)}　${esc(short(k,r))}</b><span>${options[m]} · ${f}</span><button data-click="jump:${k}">编辑需求</button></div>${short(k,r)===t?'':'<p>'+esc(t)+'</p>'}${n?'<p>沟通记录　'+esc(n)+'</p>':''}<small>${esc(r[4])}　${place(r)}</small></article>`
  }
 }
 modal(($('mine').value||'未命名项目')+' · 方案总览',content)
}
function csv(){
 if(!keys().length){if($('dlg').open)$('dlg').close();toast('请先选择需求，再导出清单');return}
 return download('\ufeff'+[['项目','系统','指标','需求','适配方式','阶段','沟通记录','查验参考','来源','图面位置','需求编号','功能简称'],...ordered().map(k=>{
  const r=s[k],[j,g,t,c,d,m,f,n]=r
  return [$('mine').value,names[j],getGroup(r),t,options[m],f,n,c,d,place(r),'#'+code(k),short(k,r)]
 })].map(row=>row.map(v=>'"'+String(v??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n'),'csv')
}
