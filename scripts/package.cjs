'use strict'
const fs=require('node:fs'),path=require('node:path')
const crypto=require('node:crypto')
const {prepare,dist}=require('./runtime.cjs')
const manifest=require('../package.json')
const root=path.resolve(__dirname,'..')
process.chdir(root)

function useCachedTools(){
  // Keep the LZMA dictionary small enough for ordinary engineering laptops.
  process.env.ELECTRON_BUILDER_COMPRESSION_LEVEL ||= '3'
  const cache=process.env.ELECTRON_BUILDER_CACHE||path.join(process.env.LOCALAPPDATA,'electron-builder','Cache')
  const rc=path.join(cache,'winCodeSign','winCodeSign-2.6.0')
  const nsis=path.join(cache,'nsis','nsis-3.0.4.1')
  const resources=path.join(cache,'nsis','nsis-resources-3.4.1')
  if(fs.existsSync(path.join(rc,'rcedit-x64.exe')))process.env.ELECTRON_BUILDER_RCEDIT_PATH ||= rc
  if(fs.existsSync(path.join(nsis,'Bin','makensis.exe')))process.env.ELECTRON_BUILDER_NSIS_DIR ||= nsis
  if(fs.existsSync(path.join(resources,'plugins')))process.env.ELECTRON_BUILDER_NSIS_RESOURCES_DIR ||= resources
  process.env.ELECTRON_BUILDER_7ZIP_PATH ||= require('7zip-bin').path7za
}

async function packageApp(){
  await prepare()
  useCachedTools()
  const {build,Platform,Arch}=require('electron-builder')
  // On Windows a newly renamed EXE can briefly be unavailable to the resource
  // writer. Retry this step only. Do not skip the ASAR integrity resource.
  const win=require('app-builder-lib/out/electron/electronWin.js')
  const writeIntegrity=win.addWinAsarIntegrity
  win.addWinAsarIntegrity=async(file,data)=>{
    for(let attempt=0;;attempt++){
      try{return await writeIntegrity(file,data)}
      catch(err){
        if(attempt===5||err.syscall!=='open'||!['UNKNOWN','EBUSY','EPERM'].includes(err.code))throw err
        console.log('Retrying Windows resource write',attempt+1)
        await new Promise(resolve=>setTimeout(resolve,1500*(attempt+1)))
      }
    }
  }
  const prefix='MineDesk-'+manifest.version+'-win-x64'
  const names=[prefix+'-Portable.exe',prefix+'-Setup.exe']
  const artifacts=await build({
    targets:Platform.WINDOWS.createTarget(['portable','nsis'],Arch.x64),
    projectDir:root,publish:'never',
    config:{
      appId:'cn.minejing.minedesk',
      productName:manifest.productName,
      electronVersion:manifest.devDependencies.electron,electronDist:dist,
      directories:{output:'release',buildResources:'build'},
      files:['out/main.cjs','out/preload.cjs','out/documents.cjs','out/mine.ico',
        'out/ui/index.html','out/ui/app.css','out/ui/app.js','out/ui/assets/*.png','out/ui/assets/*.jpeg'],
      asar:true,npmRebuild:false,compression:'normal',electronLanguages:['zh-CN','en-US'],
      afterPack:async({appOutDir})=>{
        if(path.resolve(appOutDir)!==path.resolve('release','win-unpacked'))throw Error('Unexpected build destination')
        for(const name of ['resources/default_app.asar','version']){
          const extra=path.join(appOutDir,name)
          if(fs.existsSync(extra))fs.unlinkSync(extra)
        }
      },
      win:{icon:'out/mine.ico',executableName:'MineDesk',requestedExecutionLevel:'asInvoker'},
      portable:{artifactName:names[0],requestExecutionLevel:'user'},
      nsis:{artifactName:names[1],oneClick:false,perMachine:false,allowToChangeInstallationDirectory:true,
        createDesktopShortcut:true,createStartMenuShortcut:true,deleteAppDataOnUninstall:false,installerLanguages:['zh_CN','en_US']}
    }
  })
  const sums=[]
  for(const name of names){
    const file=path.resolve('release',name)
    if(!artifacts.some(artifact=>path.resolve(artifact)===file))throw Error('没有生成 '+name)
    const data=fs.readFileSync(file)
    if(data.readUInt16LE(0)!==0x5a4d||data.length<1e7)throw Error('产物异常 '+name)
    sums.push(crypto.createHash('sha256').update(data).digest('hex')+'  '+name)
    console.log('OK',name,(data.length/1048576).toFixed(1)+' MiB')
  }
  fs.writeFileSync('release/SHA256SUMS.txt',sums.join('\r\n')+'\r\n')
}
packageApp().catch(err=>{console.error(err);process.exit(1)})
