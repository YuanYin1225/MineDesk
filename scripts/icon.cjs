'use strict'
// Rasterize the same geometric mountain mark as the title bar into a Windows ICO.
function inside(poly,x,y){
  let yes=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j]
    if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)yes=!yes
  }
  return yes
}
const hex=[[22,0],[42,11],[42,33],[22,44],[2,33],[2,11]]
const inner=[[22,2.8],[39.5,12.5],[39.5,31.5],[22,41.2],[4.5,31.5],[4.5,12.5]]
const peaks=[[3,28],[16,9],[22,18],[27,11],[41,30],[28,21],[22,28],[16,19],[8,31]]
const seam=[[11,30],[17,24],[22,31],[27,25],[35,31],[22,38]]
function image(n){
  const bitmap=Buffer.alloc(40+4*n*n+Math.ceil(n/32)*4*n)
  bitmap.writeUInt32LE(40);bitmap.writeUInt32LE(n,4);bitmap.writeUInt32LE(n*2,8)
  bitmap.writeUInt16LE(1,12);bitmap.writeUInt16LE(32,14)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let r=0,g=0,b=0,a=0
    for(let v=0;v<3;v++)for(let u=0;u<3;u++){
      const px=44*(x+(u+.5)/3)/n,py=44*(y+(v+.5)/3)/n
      if(!inside(hex,px,py))continue
      const rgb=(!inside(inner,px,py)||inside(peaks,px,py))?[64,221,255]:inside(seam,px,py)?[34,141,255]:[4,26,47]
      r+=rgb[0];g+=rgb[1];b+=rgb[2];a++
    }
    const offset=40+4*((n-1-y)*n+x)
    if(a){bitmap[offset]=b/a;bitmap[offset+1]=g/a;bitmap[offset+2]=r/a;bitmap[offset+3]=Math.round(255*a/9)}
    else bitmap[40+4*n*n+(n-1-y)*Math.ceil(n/32)*4+(x>>3)]|=128>>(x%8)
  }
  return bitmap
}
module.exports=function(){
  const sizes=[16,24,32,48,64,128,256],header=Buffer.alloc(6+16*sizes.length)
  header.writeUInt16LE(1,2);header.writeUInt16LE(sizes.length,4)
  let offset=header.length
  const parts=sizes.map((n,i)=>{
    const data=image(n),p=6+i*16
    header[p]=header[p+1]=n%256;header.writeUInt16LE(1,p+4);header.writeUInt16LE(32,p+6)
    header.writeUInt32LE(data.length,p+8);header.writeUInt32LE(offset,p+12);offset+=data.length
    return data
  })
  return Buffer.concat([header,...parts])
}
