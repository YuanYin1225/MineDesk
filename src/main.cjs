'use strict'
const {app, BrowserWindow, Menu, ipcMain, dialog, session, screen} = require('electron')
const path = require('node:path')
const {pathToFileURL}=require('node:url')
const {createStore, safeName, atomicWrite, limit} = require('./documents.cjs')

const entry=pathToFileURL(path.join(__dirname,'ui','index.html')).href
let main, docs, closing=false, handling=false
const version=app.getVersion()
app.setAppUserModelId('cn.minejing.minedesk')
if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance',()=>{ if (main) { if(main.isMinimized())main.restore(); main.focus() } })
  app.whenReady().then(start).catch(error=>{
    dialog.showErrorBox('矿境启动失败',error.message)
    app.quit()
  })
}
app.on('window-all-closed',()=>app.quit())

async function selectPath(ext,title,name) {
  const filters={json:'矿境项目',pdf:'PDF 方案',csv:'CSV 需求清单'}
  const choice=await dialog.showSaveDialog(main,{
    title,defaultPath:path.join(app.getPath('documents'),safeName(name)+'.'+ext),
    filters:[{name:filters[ext],extensions:[ext]}],properties:['showOverwriteConfirmation']
  })
  if (choice.canceled) return null
  const file=choice.filePath
  if(path.extname(file).toLowerCase()!=='.'+ext)throw Error('请使用 .'+ext+' 文件扩展名')
  return file
}

const actions={
  info:()=>({version,full:main.isFullScreen()}),
  full:()=>{main.setFullScreen(!main.isFullScreen())},
  recent:()=>docs.list(),
  clearRecent:()=>docs.clear(),
  detach:()=>docs.detach(),
  async open(slot){
    if(Number.isInteger(slot))return docs.read(null,slot)
    const response=await dialog.showOpenDialog(main,{title:'打开矿境方案',properties:['openFile'],
      filters:[{name:'矿境方案（兼容网页版）',extensions:['json']}]})
    return response.canceled?null:docs.read(response.filePaths[0])
  },
  accept:id=>docs.accept(id),
  async save(data,name,as){
    const file=(!as && docs.current())||await selectPath('json','保存项目方案',name)
    return file?docs.write(file,data):null
  },
  async exportFile(ext,name,content){
    if(ext!=='csv' && ext!=='pdf')throw Error('导出类型无效')
    if(ext==='csv' && (typeof content!=='string'||Buffer.byteLength(content)>limit))throw Error('清单数据无效')
    const file=await selectPath(ext,ext==='pdf'?'保存方案 PDF':'导出需求清单',name)
    if (!file)return null
    const data=ext==='pdf'?await main.webContents.printToPDF({
      pageSize:'A4',printBackground:true,preferCSSPageSize:true
    }):content
    await atomicWrite(file,data)
    return path.basename(file)
  },
  async print(){
    return new Promise((resolve,reject)=>main.webContents.print({silent:false,printBackground:true},(ok,reason)=>{
      if(ok||/cancel/i.test(reason||''))resolve(ok)
      else reject(Error('请检查打印机或改用导出 PDF'))
    }))
  },
  async confirmChange(reason){
    const q=await dialog.showMessageBox(main,{
      type:'question',title:'矿境 · 项目管理',
      message:'当前方案尚未保存到项目文件',
      detail:reason==='close'?'退出前是否保存？本地草稿仅供临时恢复。':'切换项目会替换当前草稿，是否先保存？',
      buttons:['保存方案','不保存','取消'],defaultId:0,cancelId:2,noLink:true
    })
    return q.response
  },
  closeReady(ok){
    if(!closing)return
    if(ok)main.destroy()
    else closing=false
  }
}
function installHandlers(){
  for(const [channel,fn] of Object.entries(actions)){
    ipcMain.handle('mine:'+channel,async(event,...args)=>{
      if(event.sender!==main.webContents||event.senderFrame!==main.webContents.mainFrame||event.senderFrame.url!==entry)throw Error('请求来源无效')
      try{return {ok:true,value:await fn(...args)}}catch(err){
        const msg={ENOENT:'文件不存在或已移动，请重新打开。',EACCES:'没有写入权限，请选择其他位置。',EPERM:'文件正在使用或不可写，请关闭后重试。',EBUSY:'文件正在使用，请关闭后重试。',ENOSPC:'磁盘可用空间不足。'}
        return {ok:false,error:msg[err.code]||(err instanceof SyntaxError?'方案文件格式无法识别':err.message)}
      }
    })
  }
}

async function start(){
  docs=createStore(app.getPath('userData'))
  await docs.init()
  Menu.setApplicationMenu(null)
  const ses=session.defaultSession
  ses.setPermissionRequestHandler((_wc,_perm,callback)=>callback(false))
  ses.setPermissionCheckHandler(()=>false)
  ses.on('will-download',e=>e.preventDefault())
  const {width,height}=screen.getPrimaryDisplay().workAreaSize
  main=new BrowserWindow({
    title:'矿境 · 智慧矿山选配平台',width:Math.min(width,1600),height:Math.min(height,980),
    minWidth:1020,minHeight:660,show:false,backgroundColor:'#061728',
    icon:path.join(__dirname,'mine.ico'),
    titleBarStyle:'hidden',titleBarOverlay:{color:'#071829',symbolColor:'#dcefff',height:34},
    webPreferences:{
      preload:path.join(__dirname,'preload.cjs'),nodeIntegration:false,contextIsolation:true,
      sandbox:true,webSecurity:true,webviewTag:false,devTools:!app.isPackaged
    }
  })
  main.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  main.webContents.on('will-navigate',e=>e.preventDefault())
  main.webContents.on('will-attach-webview',e=>e.preventDefault())
  for(const name of ['enter-full-screen','leave-full-screen']){
    main.on(name,()=>main.webContents.send('mine:screen',name==='enter-full-screen'))
  }
  main.on('close',event=>{
    if(!handling||main.webContents.isCrashed())return
    event.preventDefault()
    if(!closing){
      closing=true
      main.webContents.send('mine:close')
    }
  })
  main.on('closed',()=>{main=null})
  installHandlers()
  await main.loadURL(entry)
  handling=true
  if(width<=1600||height<=980)main.maximize()
  main.show()
}
