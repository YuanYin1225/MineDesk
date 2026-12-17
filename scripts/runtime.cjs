'use strict'
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const {spawnSync} = require('node:child_process')
const root=path.resolve(__dirname,'..')
const folder=path.join(root,'node_modules','electron')
const version=require('../package.json').devDependencies.electron
const zipName='electron-v'+version+'-win32-x64.zip'
const zip=path.join(root,'build',zipName)
const dist=path.join(folder,'dist')
const binary=path.join(dist,'electron.exe')

async function prepare(){
  if(process.platform!=='win32'||process.arch!=='x64')throw Error('本项目需要 Windows x64 和 x64 Node.js')
  if(require(path.join(folder,'package.json')).version!==version)throw Error('Electron 版本不匹配，请先运行 npm ci')
  if(fs.existsSync(binary)&&fs.existsSync(path.join(dist,'version'))&&
    fs.readFileSync(path.join(dist,'version'),'utf8').trim().replace(/^v/,'')===version) {
    fs.writeFileSync(path.join(folder,'path.txt'),'electron.exe')
    return
  }
  if(fs.existsSync(zip)){
    const expected=require(path.join(folder,'checksums.json'))[zipName]
    if(crypto.createHash('sha256').update(fs.readFileSync(zip)).digest('hex')!==expected)throw Error('本地 Electron ZIP 校验失败，请更换运行时文件')
    console.log('[runtime] SHA-256 verified:',zipName)
    const {extract}=require(require.resolve('@electron-internal/extract-zip',{paths:[folder]}))
    await extract(zip,{dir:dist})
    if(!fs.existsSync(binary))throw Error('运行时解压失败')
    fs.writeFileSync(path.join(folder,'path.txt'),'electron.exe')
  }else{
    const r=spawnSync(process.execPath,[path.join(folder,'install.js')],{stdio:'inherit'})
    if(r.error)throw r.error
    if(r.status!==0||!fs.existsSync(binary))throw Error('Electron 运行时下载失败，请参阅 README 的镜像和本地 ZIP 说明。')
  }
}
if(require.main===module)prepare().catch(e=>{console.error(e);process.exitCode=1})
module.exports={prepare,binary,dist}
