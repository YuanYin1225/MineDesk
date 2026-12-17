let globalScope=false,filter=0,folded=new Set(),expanded=new Set(),focused=''
const phases=['一期','二期','待定']
const short=(k,r)=>titles[k]||r[2]
const label=(k)=>k.includes('x')?'Z'+k.slice(2):String(Object.keys(db).indexOf(k)+1).padStart(3,'0')
const code=k=>k.includes('x')?'Z'+Number(k.slice(2)).toString(36).toUpperCase():label(k)
const getGroup=r=>r[1].replace(/（\d+分）/g,'')||['网络安全','','','','立井智能提升系统','运输转运'][r[0]]||'其他'
const cleanText=t=>String(t||'').replace(/([\u4e00-\u9fa5])\s+(?=[\u4e00-\u9fa5])/g,'$1')
const ordered=()=>keys().sort((a,b)=>s[a][0]-s[b][0]||a.localeCompare(b,'en',{numeric:true}))
function toast(t){$('toast').hidden=false;$('toast').textContent=t;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').hidden=true,2700)}
function resetFilter(){globalScope=false;filter=0;folded.clear();focused='';$('search').value='';$('items').scrollTop=0}
function go(j,keep=false){
 i=j;resetFilter()
 if(!keep&&view!=='mine'&&view!=='local')view=groups[j].split(' ')[0]
 refresh(false);sync(false)
}
function stats(){
 let n=names.map((_,j)=>keys().filter(k=>s[k][0]===j).length)
 $('menu').innerHTML=names.map((name,j)=>'<button aria-pressed="'+(j===i)+'" class="'+(j===i?'on':'')+'" data-click="go:' + j + '"><small>'+num(j)+'</small>'+icon(sysIcons[j])+'<span>'+name+'</span>'+(n[j]?'<b>'+n[j]+'</b>':'')+'</button>').join('')
 $('head').textContent=names[i]
 $('coverage').textContent=n.filter(Boolean).length+' / 9'
 $('meter').innerHTML=n.map((v,j)=>'<i title="'+names[j]+'" class="'+(v?'lit':'')+'"></i>').join('')
 $('tip').textContent=tips[i]
 const a=groups[i].split(' ')[0]
 if($('example').dataset.id!==a){
  $('example').dataset.id=a
  $('example').innerHTML='<img alt="">'+views[a]+icon('next')
  $('example').firstChild.src=pics[a]
 }
 let metrics=[['已选需求',keys().length],['一期',keys().filter(k=>s[k][6]==='一期').length],['已定位',keys().filter(k=>s[k][8]).length],['待调研',keys().filter(k=>s[k][5]===4).length]]
 $('total').innerHTML=metrics.map(([t,v])=>'<span>'+t+'<b>'+v+'</b></span>').join('')
 draw()
}
function refresh(write=true){stats();list();if(write)sync()}
function changeScope(){globalScope=!globalScope;folded.clear();list();$('items').scrollTop=0;$('search').focus()}
function setFilter(n){filter=n;folded.clear();focused='';list();$('items').scrollTop=0}
const searchText=t=>t.toLowerCase().replace(/\s/g,'').replace(/带式输送机|胶带机|皮带机/g,'皮带').replace(/电液控制/g,'电液控').replace(/刮板输送机|刮板运输机/g,'刮板机')
function list(){
 const term=searchText($('search').value)
 $('scope').innerHTML=(globalScope?'全矿':'本系统')+icon('down')
 $('search').placeholder=globalScope?'搜索九大系统':'搜索当前系统需求'
 const all=Object.entries({...db,...s}).filter(([k,r])=>{
  if(!globalScope&&r[0]!==i)return false
  if(!term)return true
  const full=[names[r[0]],getGroup(r),short(k,r),r[2],r[7],'#'+code(k)].join(' ').toLowerCase().replace(/\s/g,'')
  return full.includes(term)||searchText(full).includes(term)
 })
 const sets=[all,all.filter(([k])=>s[k]),all.filter(([k])=>s[k]?.[5]===4)]
 $('filters').innerHTML=['全部','已选','待调研'].map((t,m)=>'<button class="'+(filter===m?'on':'')+'" data-click="filter:' + m + '">'+t+'<b>'+sets[m].length+'</b></button>').join('')
 const buckets=new Map()
 for(const [k,r] of sets[filter]){
  const g=(globalScope?names[r[0]]+' · ':'')+getGroup(r)
  if(!buckets.has(g))buckets.set(g,[])
  buckets.get(g).push([k,r])
 }
 let html=''
 for(const [g,rows] of buckets){
  const groupId=rows[0][0],closed=folded.has(groupId)
  html+='<button class="group" aria-expanded="'+!closed+'" data-click="fold:' + groupId + '">'+icon(closed?'next':'down')+esc(g)+'<small>'+rows.filter(([k])=>s[k]).length+' / '+rows.length+'</small></button>'
  if(!closed)html+=rows.map(([k,r])=>entry(k,r)).join('')
 }
 $('items').innerHTML=html||'<div class="empty">'+(term?'没有找到匹配需求':filter===1?'暂无已选需求':'暂无待调研需求')+'<button data-click="all">查看当前系统全部需求</button></div>'
}
function fold(k){folded.has(k)?folded.delete(k):folded.add(k);list()}
function details(k){expanded.has(k)?expanded.delete(k):expanded.add(k);list()}
function entry(k,r){
 const active=!!s[k],open=expanded.has(k),t=short(k,r)
 return `<article id="r${k}" class="${active?'active':''} ${focused===k?'focused':''}">
  <div class="entry"><label class="check"><input type="checkbox" ${active?'checked':''} data-change="check:${k}"><span class="copy"><b>${esc(t)}</b>${open||t===r[2]?'':'<small>'+esc(cleanText(r[2]))+'</small>'}</span></label><button title="查看原文和查验参考" aria-expanded="${open}" data-click="details:${k}">${icon(open?'down':'info')}</button></div>
  ${open?`<div class="details"><small>#${code(k)} · ${esc(r[4])}</small>${esc(r[2])}<small>查验参考</small>${esc(r[3]||'待矿方确认')}</div>`:''}
  ${active?`<div class="config"><div class="row">
    <select aria-label="适配方式" data-change="type:${k}">${options.map((o,m)=>'<option value="'+m+'" '+(r[5]===m?'selected':'')+'>'+o+'</option>').join('')}</select>
    <select aria-label="建设分期" data-change="phase:${k}">${phases.map(o=>'<option '+(o===r[6]?'selected':'')+'>'+o+'</option>').join('')}</select>
    <button data-click="place:${k}">${icon('pin')}${r[8]?'重新定位':'图上定位'}</button></div>
    ${r[8]?`<div class="row at"><button data-click="show:${k}">#${code(k)} · ${views[r[8][0]]}</button><button data-click="unpin:${k}">移除标记</button></div>`:''}
    <textarea rows="2" aria-label="沟通记录" placeholder="现场现状、厂家接口、验收口径、责任人…" data-input="note:${k}">${esc(r[7])}</textarea>
  </div>`:''}</article>`
}
function update(k,n,v){s[k][n]=v;refresh()}
function toggleItem(k,on){
 if(on)s[k]=[...db[k],4,'待定','']
 else if((!db[k]||s[k][7]||s[k][8]||s[k][5]!==4||s[k][6]!=='待定')&&!confirm('取消选配会移除此需求及其记录，继续吗？'))return list()
 else delete s[k]
 focused=''
 refresh()
}
function jump(k){
 if($('large').open)$('large').close()
 if($('dlg').open)$('dlg').close()
 i=s[k][0];resetFilter();focused=k;expanded.add(k);refresh(false);sync(false)
 $('r'+k).scrollIntoView({block:'nearest'})
}
function modal(title,body){
 $('dlg').innerHTML='<div class="row title"><h2>'+esc(title)+'</h2><button aria-label="关闭" data-click="close">'+icon('x')+'</button></div>'+body
 $('dlg').showModal();$('dlg').scrollTop=0
}
function custom(){
 modal(names[i]+' · 定制需求','<form id="add"><textarea rows="4" id="request" required placeholder="请描述矿方需要的功能或改造内容"></textarea><button class="cta">添加到方案</button></form>')
 $('request').focus()
 $('add').onsubmit=e=>{e.preventDefault();const t=$('request').value.trim();if(!t)return
 const k=i+'x'+Date.now();s[k]=[i,'矿方定制',t,'','现场沟通',4,'待定',''];jump(k);sync()}
}
