views.mine='全矿剖面'
const points=[
 [44,21,'信息网络','up'],[16,43,'地质保障','up'],[21,65,'掘进系统','up'],
 [73,81,'综采工作面','up'],[86,54,'主运输','up'],[53,63,'辅助运输','up'],
 [17,21,'变配电','up'],[57,38,'井口安全','down'],[76,27,'生产经营','up']
]
let view='mine',localPic='',pending='',scale=1,showLabels=true,previous='',layout=null
function draw(){
 const items=['mine','d292','p20']
 $('tabs').innerHTML=items.map(v=>'<button class="'+(view===v?'on':'')+'" data-click="scene:' + v + '">'+views[v]+'</button>').join('')
 $('own').classList.toggle('on',view==='local')
 $('replace').hidden=view!=='local'
 $('mapCaption').textContent=views[view]+(view==='mine'?'  ·  点击标注选系统':'')
 $('sourceNote').textContent=view==='mine'?'AI 概念示意 · 非实测布置':view==='local'?'本矿导入图 · 按图面位置标记':(view[0]==='p'?'三一整体方案 PPT':'党新煤矿建设方案')+' · 示例图'
 if(previous!==view){
  previous=view
  const im=$('photo')
  im.className=view==='mine'?'overview':''
  im.style.background=['p22','p103','p104'].includes(view)?'white':''
  im.alt=views[view];im.onload=fit;im.src=view==='local'?localPic:pics[view];fit()
 }
 $('labels').classList.toggle('on',showLabels)
 $('labels').setAttribute('aria-pressed',String(showLabels))
 $('spots').innerHTML=view==='mine'&&showLabels?points.map(([x,y,t,dir],j)=>`<button class="hot ${dir} ${i===j?'active':''}" style="left:${x}%;top:${y}%" title="${names[j]}" data-click="spot:${j}"><span><b>${num(j)}</b>${t}</span></button>`).join(''):''
 $('marks').innerHTML=showLabels?markers():''
}
function fit(){
 const board=$('stage'),pic=$('photo')
 if(!pic.naturalWidth)return
 const w=board.clientWidth-14,h=Math.max(80,board.clientHeight-76),a=pic.naturalWidth/pic.naturalHeight
 const width=Math.min(w,h*a)
 $('diagram').style.width=width+'px';$('diagram').style.height=width/a+'px'
}
new ResizeObserver(fit).observe($('stage'))
$('diagram').onclick=e=>{if(!e.target.closest('button'))expand()}
function markers(){
 return ordered().map(k=>{
 const a=s[k][8]
 return a&&a[0]===view?`<button class="pin" style="left:${a[1]}%;top:${a[2]}%" title="${esc(s[k][2])}" data-click="jump:${k}">${code(k)}</button>`:''
 }).join('')
}
function toggleLabels(){showLabels=!showLabels;draw()}
function scene(v){view=v;draw();sync(false)}
function ownPlan(){if(localPic)scene('local');else $('upload').click()}
function gallery(){
 const arr=[...new Set([...groups[i].split(' '),...Object.keys(views).filter(v=>v!=='mine'&&(v!=='local'||localPic))])]
 modal('矿山资料图集','<p>当前系统的参考图排在前面。选择图片后，可放大或标记需求位置。</p><div class="gallery">'+arr.map(v=>`<button class="${view===v?'on':''}" data-click="galleryPic:${v}"><img alt="" loading="lazy" data-image="${v}" style="background:${['p22','p103','p104'].includes(v)?'white':''}"><span>${views[v]}<small>${v==='local'?'本矿图纸':v[0]==='p'?'三一方案':'党新方案'}</small></span></button>`).join('')+'</div>')
 document.querySelectorAll('[data-image]').forEach(img=>img.src=img.dataset.image==='local'?localPic:pics[img.dataset.image])
}
function expand(k=''){
 pending=k;scale=1
 $('caption').textContent=views[view]
 $('hint').textContent=k?'单击标记 #'+code(k)+' '+short(k,s[k]):'滚轮缩放 · 拖动平移 · 点击编号查看需求'
 $('scroll').classList.toggle('targeting',!!k)
 const im=$('fullpic')
 im.onload=()=>zoomBy(0)
 im.src=view==='local'?localPic:pics[view]
 im.style.background=$('photo').style.background
 $('pins').innerHTML=k?'':markers()
 $('large').showModal()
 zoomBy(0)
}
function zoomBy(delta,x,y){
 const box=$('scroll'),im=$('fullpic'),paper=$('paper')
 if(!im.naturalWidth||!box.clientHeight)return
 const b=paper.getBoundingClientRect(),q=box.getBoundingClientRect()
 x=x??q.left+box.clientWidth/2;y=y??q.top+box.clientHeight/2
 const u=(x-b.left)/b.width,v=(y-b.top)/b.height
 scale=delta?Math.min(6,Math.max(1,scale+delta)):1
 const ratio=im.naturalWidth/im.naturalHeight
 const w=Math.min(box.clientWidth,box.clientHeight*ratio)*scale
 paper.style.width=w+'px';paper.style.height=w/ratio+'px'
 paper.style.marginTop=Math.max(0,(box.clientHeight-w/ratio)/2)+'px'
 const fresh=paper.getBoundingClientRect()
 box.scrollLeft+=delta?fresh.left+u*fresh.width-x:-box.scrollLeft
 box.scrollTop+=delta?fresh.top+v*fresh.height-y:-box.scrollTop
 $('ratio').textContent=Math.round(scale*100)+'%'
}
$('scroll').addEventListener('wheel',e=>{e.preventDefault();zoomBy(e.deltaY<0?.25:-.25,e.clientX,e.clientY)},{passive:false})
let drag=null
$('paper').onpointerdown=e=>{
 if(e.target.closest('button')||e.button!==0)return
 $('paper').setPointerCapture(e.pointerId)
 drag=[e.clientX,e.clientY,$('scroll').scrollLeft,$('scroll').scrollTop,false]
}
$('paper').onpointermove=e=>{
 if(!drag)return
 const dx=drag[0]-e.clientX,dy=drag[1]-e.clientY
 if(Math.hypot(dx,dy)>4)drag[4]=true
 if(drag[4]){$('scroll').scrollLeft=drag[2]+dx;$('scroll').scrollTop=drag[3]+dy}
}
$('paper').onpointercancel=()=>drag=null
$('paper').onpointerup=e=>{
 const click=drag&&!drag[4];drag=null
 if(!click||!pending)return
 const b=$('fullpic').getBoundingClientRect(),x=(e.clientX-b.left)*100/b.width,y=(e.clientY-b.top)*100/b.height
 if(x<0||x>100||y<0||y>100)return
 s[pending][8]=[view,+x.toFixed(2),+y.toFixed(2)]
 showLabels=true;$('large').close();refresh();toast('已标记 #'+code(pending)+' · '+views[view])
}
function place(r){return r[8]?views[r[8][0]]+' ('+r[8][1]+'%, '+r[8][2]+'%)':''}
$('upload').onchange=async()=>{
 let f=$('upload').files[0];$('upload').value='';if(!f)return
 if(f.size>40*1024*1024)return toast('本矿图纸请选择不超过 40 MB 的图片')
 const reader=new FileReader()
 reader.onerror=()=>toast('无法读取图片')
 reader.onload=async()=>{
  try{await validImage(reader.result)}catch{return toast('请选择 PNG、JPEG 或 WebP 图片')}
  if(localPic&&!confirm('替换本矿图纸会清除旧图上的需求标记，继续吗？'))return
  for(let r of Object.values(s))if(r[8]?.[0]==='local')r.length=8
  previous='';localPic=reader.result;view='local';refresh()
 }
 reader.readAsDataURL(f)
}
