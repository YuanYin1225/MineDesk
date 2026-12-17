'use strict'
const fs=require('node:fs'),path=require('node:path')
const {devDependencies}=require('../package.json')
const root=path.resolve(__dirname,'..')
const lock=require('../package-lock.json').packages
for(const [pkg,version] of Object.entries(devDependencies)){
  if(lock['node_modules/'+pkg]?.version!==version){
    console.error('Please update package-lock.json for',pkg)
    process.exit(1)
  }
}
for(const [name,item] of Object.entries(lock)){
  if(!name||item.optional||item.os&&!item.os.includes('win32')||item.cpu&&!item.cpu.includes('x64'))continue
  try {
    const found=JSON.parse(fs.readFileSync(path.join(root,name,'package.json'),'utf8'))
    if(found.version!==item.version)throw Error('version')
  }catch{
    console.log('[deps] Missing or changed:',name)
    process.exit(1)
  }
}
console.log('[deps] Local dependencies match package-lock.json')
