'use strict'
const {contextBridge,ipcRenderer}=require('electron')
function call(channel) {
  return async (...args)=>{
    const res=await ipcRenderer.invoke('mine:'+channel,...args)
    if(!res.ok)throw Error(res.error)
    return res.value
  }
}
contextBridge.exposeInMainWorld('station',{
  info:call('info'),full:call('full'),recent:call('recent'),clearRecent:call('clearRecent'),
  open:call('open'),accept:call('accept'),detach:call('detach'),save:call('save'),
  exportFile:call('exportFile'),print:call('print'),confirmChange:call('confirmChange'),
  onScreen:fn=>ipcRenderer.on('mine:screen',(_e,full)=>fn(full)),
  onClose:fn=>ipcRenderer.on('mine:close',async()=>{
    let ok=false
    try{ok=await fn()}finally{await call('closeReady')(!!ok)}
  })
})
