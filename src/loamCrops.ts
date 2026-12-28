import {goods,looks,bunches,sheets} from './loamData'
type Send=(key:string,img:ImageBitmap,offset:number)=>void
export async function crops(send:Send,signal:AbortSignal,dpr:number,compact:boolean){
 async function load(url:string){
  const timer=new AbortController(),timeout=setTimeout(()=>timer.abort(),6500)
  try{
   const r=await fetch(url,{signal:AbortSignal.any([signal,timer.signal]),mode:'cors',credentials:'omit'})
   if(!r.ok)throw Error()
   return await createImageBitmap(await r.blob())
  }finally{clearTimeout(timeout)}
 }
 async function sheet(id:string,half=false){
  const local=id.startsWith('local'),index=+id.slice(-1)
  const src=await load(local?'/art/loamy'+index+'.webp':sheets[id].replace('3504',half?'1752':'3504')).catch(()=>null)
  if(!src)return
  async function cut(key:string,b:number[],max:number,center?:number){
   if(!src||signal.aborted)return
   const [x,y,r,bottom]=b,h=bottom-y,w=r-x
   const scale=Math.min(1,max*dpr/h)
   const out=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(Math.round(w*scale),Math.round(h*scale)):Object.assign(document.createElement('canvas'),{width:Math.round(w*scale),height:Math.round(h*scale)})
   const c=out.getContext('2d') as CanvasRenderingContext2D
   const k=local?1:src.width/('gb'.includes(id[0])?3504:2048)
   c.drawImage(src,x*k,y*k,w*k,h*k,0,0,out.width,out.height)
   const bitmap=await createImageBitmap(out)
   send(key,bitmap,center?(center-x)/w:.5)
  }
  if(local&&index%2===0){
   const boxes=[[3,5,334,403],[335,4,632,402],[694,4,879,417],[963,3,1236,417],[10,423,324,819],[341,419,611,832],[649,422,922,823],[943,422,1250,816],[21,837,302,1253],[305,835,630,1249],[632,837,946,1242],[975,835,1223,1252]]
   for(let i=0;i<12;i++)await cut((index?'b':'g')+i,boxes[i],716)
  }else if(local){
   for(let i=0;i<6;i++){
    const x=i%3*512,y=i>=3?512:0
    await cut((index===1?'f':'k')+i,[x+85,y+3,x+431,y+506],742,x+[261,765-512,1271-1024,265,760-512,1254-1024][i])
   }
  }else if(id==='to'){
   await cut('tote',[72,16,976,1324],348);await cut('hook',[1092,128,1976,660],200);await cut('clip',[1124,820,1944,1240],180)
  }else if(id==='bu'){
   for(let i=0;i<12;i++)await cut('fold'+i,bunches[i],144)
  }else if('gb'.includes(id[0])){
   for(const [i,g] of goods.entries())if((i<6)===(id[1]==='a'))await cut(id[0]+i,id[0]==='g'?g.front:g.back,half?compact?332:g.height:716)
  }else{
   for(const [i,l] of looks.entries())if(l.key[1]===id[1])await cut(id[0]+i,id[0]==='f'?l.front:l.back,742,id[0]==='f'?l.x:l.bx)
  }
  src.close()
 }
 await sheet('local0')
 await Promise.all(['local1','local2','local3'].map(n=>sheet(n)))
 for(const group of [['ga','gb'],['fa','fb'],['to','bu'],['ga','gb','ba','bb'],['ka','kb']]){
  if(signal.aborted)return
  await Promise.all(group.map(id=>sheet(id,group.length===2||compact)))
 }
}
