import {useLayoutEffect,useRef,useState,type CSSProperties} from 'react'
import {ArrowDown,ArrowRight,ArrowUpRight,RotateCcw,Plus,Minus,MoveHorizontal,Menu,X,Download,Link2,FlipHorizontal2,Check,Scan} from 'lucide-react'
import {defaults,palettes,fields,pose,ease} from './yantraDial'
import {flat} from './yantraFlat'
import './yantra.css'

const beats=[0,.347,.695,1]
const chapters=['Assembly','Movement','Details','Design']
const codeFor=(o:number[])=>o.join('')
function readCode(){
 const str=new URLSearchParams(location.hash.split('?')[1]).get('build')||''
 if(!/^\d{5}$/.test(str))return
 const values=str.split('').map(Number)
 if(values.every((v,i)=>palettes[i][v]))return values
}
function Mark(){return <svg aria-hidden width="33" height="25" viewBox="0 0 34 24" fill="currentColor"><path d="M0 2h6l10 15-1.4 2L0 2Zm9 0h5l4 6-2 3L9 2Zm20 0h5L17 23l-1.3-2L29 2Zm-9 0h5l-8 11-1-1.3L20 2Z"/></svg>}
type Config={w:number,h:number,p:number,turn:number,tilt:number,zoom:number,tick:number,opts:number[],photo?:boolean,light?:number}
type Api={draw:(s:Config)=>void,dispose:()=>void}
const info=[
 ['Case','40 mm','A stepped bezel frames the minute track.'],
 ['Movement','Automatic','Turn the watch over to see the gear train.'],
 ['Crown','Fluted','Fine ridges give the crown its grip.'],
 ['Strap','20 mm','A tapered band with two rows of stitching.']
]
export default function Yantra({back,quote}:{back:()=>void,quote:()=>void}){
 const root=useRef<HTMLElement>(null),dialog=useRef<HTMLDialogElement>(null)
 const [options,select]=useState<number[]>(()=>readCode()||defaults)
 const [tab,setTab]=useState(0),[chapter,setChapter]=useState(0),[detail,showDetail]=useState(-1)
 const [menu,open]=useState(false),[mode,setMode]=useState('loading'),[link,setLink]=useState('')
 const [zoom,scale]=useState(1),[rear,flip]=useState(false)
 const api=useRef<{request:()=>void,go:(i:number)=>void,save:()=>void}|null>(null)
 const view=useRef<Config>({p:0,w:0,h:0,turn:0,tilt:0,zoom:1,tick:0,opts:options})
 const pointer=useRef<{id:number,x:number,y:number}|null>(null)
 const go=(i:number)=>{open(false);showDetail(-1);api.current?.go(i)}
 function rotate(dx:number,dy:number){
  const v=view.current
  v.turn+=dx;v.tilt=Math.max(-1.13,Math.min(1.13,v.tilt+dy))
  flip(Math.cos(v.turn)<0);api.current?.request()
 }
 function reverse(){
  const v=view.current
  v.turn=(rear?0:Math.PI)+.22;v.tilt=.1;flip(!rear);api.current?.request()
 }
 function magnify(n:number){n=Math.round(n*10)/10;view.current.zoom=n;scale(n);api.current?.request()}
 function reset(){
  view.current.turn=0;view.current.tilt=0;flip(false);magnify(1)
 }
 function configure(next:number[]){
  view.current.opts=next;select(next);setLink('')
  if(readCode())history.replaceState(null,'',location.hash.split('?')[0]+'?build='+codeFor(next))
  api.current?.request()
 }
 function share(){
  const url=location.href.split('#')[0]+'#/demo/vayu?build='+codeFor(options)
  if(navigator.clipboard)navigator.clipboard.writeText(url).then(()=>setLink('Copied'),()=>setLink(url))
  else setLink(url)
 }
 useLayoutEffect(()=>{
  const el=root.current!,stage=el.querySelector<HTMLElement>('.vy-stage')!
  const poster=el.querySelector<HTMLCanvasElement>('.vy-poster')!,web=el.querySelector<HTMLCanvasElement>('.vy-web')!
  const plain=flat(poster),s=view.current
  const sections=[...el.querySelectorAll<HTMLElement>('.vy-page')],panels=[...el.querySelectorAll<HTMLElement>('.vy-panel')]
  const still=matchMedia('(prefers-reduced-motion:reduce)')
  const previous=history.scrollRestoration;history.scrollRestoration='manual'
  let model:Api|undefined,destroyed=false,frame=0,timer=0,last=0,at=-1,target=0,total=0,velocity=0
  const request=()=>{if(!destroyed&&!frame)frame=requestAnimationFrame(draw)}
  // Use studio renders of this watch for the initial frame and for browsers
  // without WebGL. Other chapters are fetched only if they are needed.
  const plates=new Map<string,HTMLImageElement>()
  function plate(name:string){
   let img=plates.get(name)
   if(!img){
    img=new Image()
    img.onload=img.onerror=request
    img.src='/art/yantra-'+name+'.webp'
    plates.set(name,img)
   }
   return img
  }
  if(!readCode())plate('open')
  function drawPreview(){
   const {x,y,r}=pose(s.p,s.w,s.h)
   const name=['open','calibre','face',Math.cos(s.turn)<0?'reverse':'design'][at]
   if(codeFor(s.opts)!==codeFor(defaults)||!name){plain.draw(s);return}
   const image=plate(name)
   if(!image.naturalWidth){
    if(image.complete)plain.draw(s)
    return
   }
   const dpr=Math.min(Math.max(devicePixelRatio,1.25),2,2048/Math.max(s.w,s.h))
   const width=Math.round(s.w*dpr),height=Math.round(s.h*dpr)
   if(poster.width!==width||poster.height!==height){poster.width=width;poster.height=height}
   const c=poster.getContext('2d')!
   c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,s.w,s.h)
   const w=r*(at===0?4.1:3)*(at===3?s.zoom:1)
   const h=w*image.naturalHeight/image.naturalWidth
   c.imageSmoothingQuality='high'
   c.drawImage(image,x-w/2,y-h/2,w,h)
  }
  // A pointer moves the studio key across the piece without changing its pose.
  let light=0,clock=0,clockAt=0
  function moveKey(e:PointerEvent){
   if(still.matches||e.pointerType!=='mouse'||!model||dialog.current?.open)return
   const {x,r}=pose(view.current.p,s.w,s.h)
   light=Math.max(-1,Math.min(1,(e.clientX-x)/(2*r)))
   request()
  }
  function settleKey(){light=0;request()}
  function resize(){
   s.w=stage.clientWidth;s.h=stage.clientHeight
   total=Math.max(1,el.offsetHeight-stage.offsetHeight)
   scroll()
  }
  function scroll(){
   light=0
   target=Math.min(1,Math.max(0,-el.getBoundingClientRect().top/total))
   request()
  }
  function jump(i:number,instant=false){
   window.scrollTo({top:beats[i]*total,behavior:instant||still.matches?'instant':'smooth'})
   if(instant){s.p=target=beats[i];velocity=0}
   request()
  }
  function lost(e?:Event){
   e?.preventDefault()
   web.style.visibility='hidden';poster.style.visibility='visible'
   model?.dispose();model=undefined
   setMode('flat');request()
  }
  function draw(now:number){
   frame=0
   const dt=Math.min(.07,(now-last)*.001);last=now
   if(still.matches||Math.abs(target-s.p)<.00009&&Math.abs(velocity)<.001){s.p=target;velocity=0}
   else{
    const x=s.p-target,rate=16,v=velocity+rate*x
    s.p=target+(x+v*dt)*Math.exp(-rate*dt)
    velocity=(velocity-v*rate*dt)*Math.exp(-rate*dt)
    request()
   }
   const p=s.p,part=p<.22?0:p<.52?1:p<.849?2:3
   if(at!==part){
    at=part;setChapter(part);showDetail(-1);open(false)
    sections.forEach((n,i)=>{n.inert=i!==part})
   }
   const edges=[0,ease(p,.125,.285),ease(p,.444,.582),ease(p,.779,.91)]
   panels.forEach((node,i)=>{node.style.transform='translate3d(0,'+(1-edges[i+1])*100+'%,0)'})
   const visibility=[1-ease(p,.052,.18),ease(p,.237,.315)*(1-ease(p,.41,.492)),ease(p,.61,.686)*(1-ease(p,.738,.813)),ease(p,.865,.947)]
   sections.forEach((node,i)=>{
    node.style.opacity=String(visibility[i]);node.style.visibility=visibility[i]>.001?'visible':'hidden'
    node.style.transform='translate3d(0,'+(i===part?(1-visibility[i])*(p>beats[i]?-34:34):0)+'px,0)'
   })
   stage.style.setProperty('--inkword',String(1-ease(p,.03,.205)))
   stage.style.setProperty('--wordshift',String(-p*70)+'vh')

   const {r,x,y,compact}=pose(p,s.w,s.h)
   stage.style.setProperty('--r',r+'px');stage.style.setProperty('--cx',x+'px');stage.style.setProperty('--cy',y+'px')
   stage.style.setProperty('--shadow',String((1-edges[1])*.37+edges[3]*.19))

   stage.classList.toggle('vy-dark',part===2)
   stage.classList.toggle('vy-split',part===1)
   stage.classList.toggle('vy-build',part===3)
   stage.classList.toggle('vy-portrait',compact)
   clearTimeout(timer)
   if(still.matches){s.tick=0;s.light=0;clockAt=0}
   else if(!document.hidden&&(model||codeFor(s.opts)!==codeFor(defaults))){
    const from=s.light||0
    s.light=from+(light-from)*(1-Math.exp(-15*dt))
    if(Math.abs(light-s.light)>.002)request()
    else s.light=light
    // Only accumulate elapsed time with the mechanism assembled. This keeps
    // the hands from spinning through the page's entire lifetime on replay.
    if(p>.32){
     if(clockAt)clock+=(now-clockAt)*.001
     clockAt=now
     const reverseView=p>.84&&Math.cos(s.turn)<0
     const running=model&&((p>.32&&p<.52)||reverseView)
     const rate=running?20:6
     s.tick=Math.floor(clock*rate)/rate
     if(!frame&&!dialog.current?.open)timer=window.setTimeout(request,1000/rate+2-clock*1000%(1000/rate))
    }else{
     clockAt=0;s.tick=0
     if(p<.13)clock=0
    }
   }else clockAt=0
   if(model){
    try{model.draw(s);web.style.visibility='visible';poster.style.visibility='hidden'}
    catch{lost()}
   }else drawPreview()
  }
  function save(){
   if(!model)drawPreview()
   const out=document.createElement('canvas');out.width=1500;out.height=1800
   const c=out.getContext('2d')!,img=model?web:poster
   const {x,y,r}=pose(s.p,s.w,s.h),z=r*s.zoom
   const k=440/z
   c.fillStyle='#eae7dd';c.fillRect(0,0,out.width,out.height)
   c.save();c.beginPath();c.rect(0,210,1500,1260);c.clip()
   // Render a fresh plate at export resolution, independent of the phone screen.
   if(model){
    try{
     model.draw({...s,w:1500,h:1260,p:1,photo:true,light:0})
     c.drawImage(web,0,210,1500,1260)
    }finally{model.draw(s)}
   }else c.drawImage(img,750-k*x,840-k*y,k*s.w,k*s.h)
   c.restore()
   c.textAlign='center';c.fillStyle='#132f29';c.font='60px Georgia';c.fillText('V Ā Y U',750,119)
   c.font='30px Arial';c.fillText('YANTRA    /    Nº 01     ·     '+codeFor(s.opts),750,175)
   c.font='34px Georgia';c.fillText(s.opts.map((n,i)=>palettes[i][n][0]).join('    ·    '),750,1595)
   c.font='24px Arial';c.fillText('BENGALURU      /      A RAYZR DIGITAL CONCEPT',750,1705)
   const a=document.createElement('a');a.href=out.toDataURL();a.download='Vayu-Yantra-'+codeFor(s.opts)+'.png';a.click()
  }
  function sync(){
   const saved=readCode()
   if(saved){s.opts=saved;select(saved);jump(3,true)}
   else jump(0,true)
  }
  api.current={request,go:jump,save}
  const ro=new ResizeObserver(resize);ro.observe(stage);ro.observe(el)
  resize();sync()
  function init(){
   if(destroyed)return
   const context=web.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})
   if(!context){lost();return}
   import('./yantraModel').then(({build})=>{
    if(destroyed)return
    model=build(web,context);setMode('3d');request()
   }).catch(()=>{if(!destroyed)lost()})
  }
  const startup=requestAnimationFrame(()=>{if(!destroyed)init()})
  stage.addEventListener('pointermove',moveKey)
  stage.addEventListener('pointerleave',settleKey)
  web.addEventListener('webglcontextlost',lost)
  window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('hashchange',sync)
  document.addEventListener('visibilitychange',request);still.addEventListener('change',request)
  return ()=>{
   destroyed=true;plates.forEach(img=>{img.onload=img.onerror=null});api.current=null;history.scrollRestoration=previous
   cancelAnimationFrame(startup);clearTimeout(timer);cancelAnimationFrame(frame);ro.disconnect()
   window.removeEventListener('scroll',scroll);window.removeEventListener('hashchange',sync)
   document.removeEventListener('visibilitychange',request);still.removeEventListener('change',request)
   stage.removeEventListener('pointermove',moveKey)
   stage.removeEventListener('pointerleave',settleKey)
   web.removeEventListener('webglcontextlost',lost);model?.dispose()
  }
 },[])
 return <main className="vayu" ref={root} onKeyDown={e=>{if(e.key==='Escape'){open(false);showDetail(-1)}}}>
 <div className="vy-stage">
 <div className="vy-word" aria-hidden="true">VĀYU</div>
 <div className="vy-panel vy-jade"/><div className="vy-panel vy-night"/><div className="vy-panel vy-mist"/>
 <div className="vy-shadow"/><canvas aria-hidden className="vy-poster"/><canvas aria-hidden className="vy-web"/>
 <header>
  <button className="vy-brand" aria-label="Vāyu home" onClick={()=>go(0)}><Mark/>VĀYU</button>
  <nav aria-label="Watch chapters">{chapters.slice(0,3).map((c,i)=><button key={c} aria-current={chapter===i?'step':undefined} onClick={()=>go(i)}>{c}</button>)}</nav>
  <button className="vy-shortcut" onClick={()=>chapter===3?go(0):go(3)}>{chapter===3?'Replay':'Customise'} {chapter===3?<RotateCcw/>:<ArrowUpRight/>}</button>
  <button className="vy-burger" aria-label={menu?'Close menu':'Open menu'} aria-expanded={menu} onClick={()=>open(!menu)}>{menu?<X/>:<Menu/>}</button>
  {menu&&<><button className="vy-cover" aria-label="Dismiss" onClick={()=>open(false)}/><div className="vy-menu">
    {chapters.map((c,i)=><button key={c} onClick={()=>go(i)}>0{i+1} &nbsp; {c}</button>)}
    <button onClick={back}>Rayzr Studio <ArrowUpRight/></button><button onClick={quote}>Get a similar site <ArrowUpRight/></button>
  </div></>}
 </header>
 <section className="vy-page vy-one">
  <div><small><i/> Bengaluru &nbsp; / &nbsp; Series 01</small>
   <h1>Yantra<span>.</span></h1>
   <p>One watch, piece by piece.</p>
   <button className="vy-solid" onClick={()=>go(1)}>See the movement <ArrowDown/></button></div>
  <span className="vy-index">Automatic &nbsp; / &nbsp; 40 mm</span>
 </section>
 <section className="vy-page vy-two">
  <div><small>02 &nbsp; / &nbsp; The movement</small><h2>Behind<br/><em>the dial.</em></h2></div>
  <div><small>Exhibition back</small><p>Follow the brass wheels as they settle between the bridges.</p><button className="vy-link" onClick={()=>go(2)}>See the details <ArrowRight/></button></div>
 </section>
 <section className="vy-page vy-three" aria-label="Explore the watch">
  <h2 className="sr-only">Watch details</h2>
  <div className="vy-pins">{info.map(([name,value,desc],i)=><button key={name} className={'vy-pin vy-pin'+i} onClick={()=>showDetail(i===detail?-1:i)} aria-expanded={detail===i}>
    <span>{name} <b>{value}</b>{detail===i?<Minus/>:<Plus/>}</span>{detail===i&&<p>{desc}</p>}
  </button>)}</div>
  <button className="vy-solid" onClick={()=>go(3)}>Design yours <ArrowRight/></button>
 </section>
 <section className="vy-page vy-four" aria-label="Design your watch">
  <div className="vy-spin" tabIndex={mode==='3d'?0:-1} role="group" aria-label="Drag or use arrow keys to rotate the watch"
   onPointerDown={e=>{if(mode!=='3d')return;pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}}
   onPointerMove={e=>{const p=pointer.current;if(!p||p.id!==e.pointerId)return
    rotate((e.clientX-p.x)*.013,(e.clientY-p.y)*.009);p.x=e.clientX;p.y=e.clientY}}
   onLostPointerCapture={()=>{pointer.current=null}}
   onKeyDown={e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();rotate(e.key==='ArrowLeft'?-.22:e.key==='ArrowRight'?.22:0,e.key==='ArrowUp'?-.18:e.key==='ArrowDown'?.18:0)}}/>
  <div className="vy-tools">
   <button aria-label="Zoom out" disabled={zoom<=(mode==='3d'?.4:.8)} onClick={()=>magnify(Math.max(mode==='3d'?.4:.8,zoom-.2))}><Minus/></button>
   <button aria-label="Zoom in" disabled={zoom>=2.2} onClick={()=>magnify(Math.min(2.2,zoom+.2))}><Plus/></button>
   {mode==='3d'&&<button aria-label="Show whole watch" title="Show whole watch" aria-pressed={zoom<=.4} onClick={()=>magnify(zoom<=.4?1:.4)}><Scan/></button>}
   <button onClick={reverse}><FlipHorizontal2/>{rear?'Front':'Back'}</button>
   <button aria-label="Reset view" onClick={reset}><RotateCcw/></button>
  </div>
  <div className="vy-controls">
   <small>{mode==='3d'?<><MoveHorizontal/>Drag to rotate</>:mode==='loading'?'Loading 3D':'2D preview'}</small>
   <h2>Make it <em>yours.</em></h2>
   <div className="vy-tabs">{fields.map((name,i)=><button aria-pressed={i===tab} key={name} onClick={()=>setTab(i)}>{name}</button>)}</div>
   {fields.map((name,i)=><div className={'vy-row '+(i===tab?'vy-on':'')} key={name} role="group" aria-label={name}>
    <div>{name}<span>{palettes[i][options[i]][0]}</span></div>
    <div>{palettes[i].map(([title,color],j)=><button key={title} aria-label={name+' '+title} title={title||''} aria-pressed={j===options[i]}
     onClick={()=>{const o=[...options];o[i]=j;configure(o);if(rear)reset()}}>
     {i===4?title:<i style={{'--shade':color||palettes[0][options[0]][1]} as CSSProperties}/>}
    </button>)}</div>
   </div>)}
   <div className="vy-actions"><button className="vy-solid" onClick={()=>{setLink('');dialog.current?.showModal()}}>Save design <ArrowUpRight/></button>
    <button className="vy-link" onClick={()=>{configure(defaults);reset();setTab(0)}}>Reset all</button></div>
  </div>
 </section>
 <footer><button className="vy-exit" onClick={back}>← Rayzr Studio</button>
 <nav aria-label="Progress">{chapters.map((name,i)=><button key={name} aria-current={i===chapter?'step':undefined} aria-label={'View '+name} onClick={()=>go(i)}><span/></button>)}</nav>
 <button className="vy-next" onClick={()=>chapter===3?quote():go(chapter+1)}>{chapter===3?'Get a similar site':chapter===0?'Scroll to assemble':'Next chapter'} {chapter===3?<ArrowUpRight/>:<ArrowDown/>}</button>
 </footer>
 <dialog ref={dialog} aria-label="Save your design" onClose={()=>api.current?.request()} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
  <div><button className="vy-close" aria-label="Close" onClick={()=>dialog.current?.close()}><X/></button>
   <small>Vāyu / Yantra &nbsp; · &nbsp; {codeFor(options)}</small><h2>Your edition.</h2>
   {fields.map((field,i)=><p key={field}>{field}<b>{palettes[i][options[i]][0]}</b></p>)}
   <button className="vy-solid" onClick={()=>api.current?.save()}>Download image <Download/></button>
   <button className="vy-link" onClick={share}>{link==='Copied'?<>Link copied <Check/></>:<>Copy design link <Link2/></>}</button>
   {link&&link!=='Copied'&&<input aria-label="Design link" readOnly value={link} onFocus={e=>e.target.select()}/>}
  </div>
 </dialog>
 </div></main>
}
