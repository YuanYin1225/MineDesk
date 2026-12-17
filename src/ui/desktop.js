const desktop=window.station
let filename='',modified=false,locked=false,fullscreen=false,ready=false

function markChanged(value){
  modified=value
  $('filename').classList.toggle('pending',modified)
  $('filename').textContent=(filename||$('mine').value||'未命名项目')+(modified?'  ·  未保存':'')
}
function report(message){
  if($('dlg').open && $('dlg').querySelector('.result')){
    $('dlg').querySelector('.result').textContent=message
  } else if($('dlg').open)alert(message)
  else toast(message)
}
function screenMode(full){
  fullscreen=full;document.body.classList.toggle('full',full)
  $('screenLabel').textContent=full?'退出全屏':'全屏演示'
}
async function save(as=false){
  const name=await desktop.save(JSON.stringify(pack()),$('mine').value||'智慧矿山方案',as)
  if(!name)return false
  filename=name;markChanged(false)
  await sync(false)
  statusMsg('已保存项目文件');report('已保存 '+name)
  return true
}
async function canSwitch(why){
  if(!modified&&!dirty)return true
  const answer=await desktop.confirmChange(why)
  if(answer===0)return save()
  return answer===1
}
async function openProject(slot){
  if(!await canSwitch('open'))return
  const proposal=await desktop.open(slot)
  if(!proposal)return
  try{await restore(proposal.text,true)}
  catch{throw Error('无法打开此方案，请检查 JSON 格式与内嵌图纸。当前项目未替换。')}
  filename=await desktop.accept(proposal.id)
  markChanged(false);await sync(false)
  $('dlg').close()
  toast('已打开 '+filename)
}
async function newProject(){
  if(!await canSwitch('new'))return
  await desktop.detach()
  localPic='';savedPic='';s={};$('mine').value='';view='mine';showLabels=true
  filename='';markChanged(false);expanded.clear();go(3);$('mine').focus()
}
async function recentList(){
  const recent=await desktop.recent()
  const html=recent.map((item,idx)=>'<button class="recentRow" data-click="load:'+idx+'"><span><b>'+esc(item.title)+'</b><small>'+esc(item.path)+'</small></span><time>'+new Date(item.when).toLocaleDateString('zh-CN')+'</time>'+icon('next')+'</button>').join('')
  modal('最近项目', (html||'<div class="empty">保存或打开过的项目将显示在这里。</div>')+
    '<div class="row"><button data-click="open">从文件打开</button>'+(recent.length?'<button data-click="clear">清空记录</button>':'')+'</div>')
}
async function download(content,ext){
  const file=await desktop.exportFile(ext,($('mine').value||'智慧矿山')+(ext==='pdf'?'-方案总览':'-需求清单'),content)
  if(file)report('已导出 '+file)
}
async function exportPDF(){
  if(!keys().length)return report('请先选择需求')
  if(!$('dlg').open)review()
  await document.fonts.ready
  await download(null,'pdf')
}
function help(){
  const shortcuts=[['新建项目','Ctrl + N'],['打开 JSON','Ctrl + O'],['保存当前项目','Ctrl + S'],['另存为','Ctrl + Shift + S'],
    ['最近项目','Ctrl + R'],['需求检索','Ctrl + F'],['导出清单','Ctrl + E'],['方案总览与打印','Ctrl + P'],['全屏演示','F11'],['使用帮助','F1']]
  modal('矿境 · 上位机使用帮助','<p>点击剖面标注，切换九大系统。勾选需求后设置适配方式、分期和沟通记录。可导入本矿图纸，在「图上定位」中用滚轮缩放、拖动平移，单击标记。</p><div class="helpgrid">'+
    shortcuts.map(([what,key])=>'<div><kbd>'+key+'</kbd>'+what+'</div>').join('')+'</div><h3>本机草稿与项目文件</h3><p>关闭后保留上次草稿。要在其他电脑继续编辑，请保存并传递 JSON 文件。该文件会包含本矿图纸和备注，请核对内容再分享。重新启动后恢复的草稿需要另行选择保存位置。</p><p>示意图不代表实测位置。当前工作站用于需求交流，未接入现场设备。</p>')
}
const actions={
  new:newProject,open:()=>openProject(),save:()=>save(),as:()=>save(true),recent:recentList,
  load:id=>openProject(+id),full:()=>desktop.full(),help,
  clear:async()=>{if(confirm('只清空最近项目列表，保留磁盘上的项目文件。继续吗？')){await desktop.clearRecent();$('dlg').close()}},
  review,csv,pdf:exportPDF,print:()=>desktop.print(),search:()=>$('search').focus(),
  gallery,own:ownPlan,labels:toggleLabels,zoom:()=>expand(),upload:()=>$('upload').click(),
  example:()=>scene(groups[i].split(' ')[0]),custom,scope:changeScope,minus:()=>zoomBy(-.5),resetZoom:()=>zoomBy(0),plus:()=>zoomBy(.5),
  closeLarge:()=>$('large').close(),close:()=>$('dlg').close(),go:id=>go(+id),filter:id=>setFilter(+id),
  fold,all:()=>{resetFilter();list()},check:(k,el)=>toggleItem(k,el.checked),details,
  type:(k,el)=>update(k,5,+el.value),phase:(k,el)=>update(k,6,el.value),place:k=>expand(k),
  show:k=>{scene(s[k][8][0]);expand()},unpin:k=>{s[k].length=8;refresh()},
  note:(k,el)=>{s[k][7]=el.value;sync()},scene,spot:id=>go(+id,true),jump,
  galleryPic:id=>{$('dlg').close();scene(id)}
}
async function run(command,el){
  if(!ready||locked)return
  const [name,id]=command.split(':')
  if(!Object.hasOwn(actions,name))return
  locked=true
  try{await actions[name](id,el)}catch(err){report(err.message||'操作失败，请重试')}
  finally{locked=false}
}
for(const type of ['click','change','input']){
  document.addEventListener(type,e=>{
    const el=e.target.closest('[data-'+type+']')
    if(el)run(el.dataset[type],el)
  })
}
window.addEventListener('keydown',e=>{
  const modalOpen=$('dlg').open||$('large').open
  let action=''
  if(e.key==='F11'||(e.key==='Escape'&&fullscreen&&!modalOpen))action='full'
  if(!modalOpen){
    if(e.key==='F1')action='help'
    if(e.ctrlKey&&!e.altKey)action=({s:e.shiftKey?'as':'save',o:'open',n:'new',r:'recent',f:'search',e:'csv',p:'review'})[e.key.toLowerCase()]
  }
  if(action){e.preventDefault();if(!e.repeat)run(action)}
})
$('mine').oninput=()=>sync()
$('search').oninput=()=>{folded.clear();list();$('items').scrollTop=0}
$('dlg').onclose=()=>{if(!$('dlg').open)$('dlg').replaceChildren()}
desktop.onScreen(screenMode)
desktop.onClose(async()=>{
  if(!ready)return true
  if(locked)return false
  try{
    locked=true
    if(!await canSwitch('close'))return false
    if(saving)await saving.catch(()=>{})
    return true
  }catch(err){report(err.message);return false}
  finally{locked=false}
})
async function boot(){
  document.body.inert=true
  const info=await desktop.info()
  screenMode(info.full)
  $('version').textContent='MINE DESK  /  V'+info.version
  refresh(false)
  try{
    const saved=localStorage.getItem(key)
    if(saved){
      await restore(saved)
      if(keys().length||$('mine').value||localPic){filename='恢复的草稿';markChanged(true)}
    }else statusMsg('本机自动保存')
  }catch{statusMsg('草稿恢复失败，请打开项目',true)}
  document.body.inert=false;ready=true
}
boot().catch(err=>alert('启动失败：'+err.message))
