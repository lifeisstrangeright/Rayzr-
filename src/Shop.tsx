import {useEffect,useRef} from 'react'
import {goods,looks} from './loamData'
import {crops} from './loamCrops'
import './rail.css'

export default function Shop(props:{back:()=>void,quote:()=>void,[name:string]:unknown}){
 const root=useRef<HTMLDivElement>(null)
 useEffect(()=>mount(root.current!,props.back,props.quote),[])
 return <div ref={root} className="loamy"/>
}
function mount(root:HTMLElement,back:()=>void,quote:()=>void){
 const abort=new AbortController(),signal=abort.signal
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const compact=matchMedia('(max-width:820px),(orientation:portrait),(max-height:520px)')
 const $=(s:string)=>root.querySelector<HTMLElement>(s)!
 const all=(s:string)=>Array.from(root.querySelectorAll<HTMLElement>(s))
 const clamp=(n:number,l:number,h:number)=>Math.max(l,Math.min(h,n))
 const wait=(ms:number)=>new Promise<void>(done=>setTimeout(done,reduce.matches?0:ms))
 const ease='cubic-bezier(.36,0,.1,1)'
 function motion(node:HTMLElement,frames:Keyframe[],ms:number,delay=0,curve=ease){
  if(!reduce.matches&&!signal.aborted)return node.animate(frames,{duration:ms,delay,easing:curve,fill:'backwards'}).finished.catch(()=>{})
 }
 const art=(id:string)=>'<canvas aria-hidden="true" data-art="'+id+'"></canvas>'
 const sizes=goods.map(g=>g.size)
 const items=goods.map((g,i)=>'<button class="piece" data-i="'+i+'" aria-label="View '+g.name+'" data-tip="View" style="--height:'+g.height+';--width:'+g.height*(g.front[2]-g.front[0])/(g.front[3]-g.front[1])+'">'+art('g'+i)+'</button>').join('')
 root.innerHTML=`
 <header><button class="word narrow" data-jump=".shed">LOAMY</button><button class="cap tote">Tote <b aria-live="polite">4</b></button>
 <button class="burger" aria-label="Menu" aria-expanded="false"><i></i><i></i></button>
 <nav><button data-jump=".shed">The Shed</button><button data-jump=".looks">The Looks</button><button class="agency">Rayzr Studio ↗</button><button class="quote">Get a similar site ↗</button></nav></header>
 <section class="shed" aria-label="The Shed">
 <div class="line"></div><div class="rail" data-tip="Drag">${items}</div>
 <div class="bottom"><h1 class="narrow">The Shed</h1><p class="cap">Planting out, 2027<br><span>Nine Orchard Row, Thornby</span></p><p class="cap">Pick a piece to lift it clear.<br>Turn it to see the seams.<br>Pull the rail to see what else.</p></div>
 <span class="hint cap">← Drag to see the full rail →</span>
 <button class="hang cap" hidden>Hang it back</button><div class="detail"></div>
 </section>
 <section class="looks" aria-label="The Looks">
 <div class="stage" data-tip="Drag">${looks.map((l,i)=>'<button aria-label="'+l.alt+'" data-model="'+i+'">'+art('f'+i)+art('k'+i)+'</button>').join('')}</div>
 <div class="kit"></div></section>
 <dialog aria-label="Your tote"><div class="contents"></div></dialog>
 <div class="pointer cap" aria-hidden="true"></div>`
 const meta=document.querySelector('meta[name="description"]'),prev=meta?.getAttribute('content')||''
 meta?.setAttribute('content','Garden workwear you take down from the rail, turn over and drop into the tote.')
 const icon=document.createElement('link');icon.rel='icon';icon.href='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><path fill="#b3121d" d="M0 0H32V32H0Z"/><path fill="none" stroke="white" stroke-width="5" d="M11 7v18h11"/></svg>');document.head.append(icon)
 const rail=$('.rail'),stage=$('.stage'),pieces=all('.piece'),kit=$('.kit'),shed=$('.shed'),detail=$('.detail'),hang=$('.hang'),tip=$('.pointer')
 let opened=-1,turn=false,index=0,reverse=false,busy=false,changing=false,queued=0,closeLater=false
 let unit=1,x=0,target=0,speed=0,limit=0,drag=false,frame=0,prevTime=0,started=false
 const artCache=new Map<string,{img:ImageBitmap,offset:number}>()
 function paint(canvas:HTMLCanvasElement){
  const data=artCache.get(canvas.dataset.art!)
  if(!data)return
  const {img,offset}=data
  canvas.width=img.width;canvas.height=img.height
  canvas.getContext('2d')!.drawImage(img,0,0)
  canvas.style.setProperty('--anchor',-offset*100+'%')
 }
 function refresh(){root.querySelectorAll<HTMLCanvasElement>('canvas[data-art]').forEach(paint)}
 const springs=new Map<HTMLElement,{a:number,v:number}>()
 function kick(node:HTMLElement,v:number){
  if(reduce.matches)return
  const s=springs.get(node)||{a:0,v:0};s.v+=v;springs.set(node,s);schedule()
 }
 function enter(){
  if(started||signal.aborted)return
  started=true;root.classList.add('ready')
  pieces.forEach((node,i)=>{
   motion(node,[{translate:'0 -110vh'},{translate:'0 0'}],900,100+i*75,'cubic-bezier(.34,.08,.22,1)')
   setTimeout(()=>{if(!signal.aborted)kick(node,i%2?23:-24)},780+i*75)
  })
  motion($('.bottom'),[{opacity:0},{opacity:1}],600,750)
 }
 const deadline=setTimeout(enter,6000)
 function receive(key:string,img:ImageBitmap,offset:number){
  if(signal.aborted){img.close();return}
  artCache.get(key)?.img.close();artCache.set(key,{img,offset})
  root.querySelectorAll<HTMLCanvasElement>('canvas[data-art="'+key+'"]').forEach(paint)
  if(key==='g11')enter()
 }
 const dpr=Math.min(devicePixelRatio,2)
 let worker:Worker|undefined
 function direct(){worker?.terminate();void crops(receive,signal,dpr,compact.matches).catch(()=>{})}
 try{
  if(!('OffscreenCanvas' in window))throw Error()
  worker=new Worker(new URL('./loamWorker.ts',import.meta.url),{type:'module'})
  worker.onmessage=({data})=>data.error?direct():receive(data.key,data.img,data.offset)
  worker.onerror=direct;worker.postMessage({dpr,compact:compact.matches})
 }catch{direct()}
 function layout(){
  const mobile=compact.matches
  unit=mobile?Math.max(.86,Math.min(root.clientWidth/390,innerHeight/780)):Math.min(root.clientWidth/1440,innerHeight/900)
  root.style.setProperty('--u',unit+'px')
  const title=$('.bottom h1')
  const side=Math.max(...all('.bottom p').map(p=>p.offsetWidth))
  const space=root.clientWidth-(mobile?36*unit:2*(45*unit+side+16))
  title.style.scale=Math.min(1,space/title.offsetWidth)+' 1'
  const sum=pieces.slice(0,8).reduce((n,p)=>n+p.offsetWidth,0)
  rail.style.gap=(mobile?12*unit:Math.max(6*unit,(root.clientWidth-93*unit-sum)/8))+'px'
  limit=Math.max(0,rail.offsetWidth+2*rail.offsetLeft-root.clientWidth)
  target=clamp(target,0,limit);schedule()
 }
 let mx=0,my=0,px=0,py=0
 function schedule(){if(!frame&&!signal.aborted)frame=requestAnimationFrame(tick)}
 function tick(now:number){
  frame=0
  const dt=clamp((now-prevTime)/1000,.001,.034);prevTime=now
  if(!drag&&Math.abs(speed)>2){
   target=clamp(target+speed*dt,0,limit);speed*=Math.exp(-3.4*dt)
   if(target===0||target===limit)speed=0
  }
  const last=x
  x=reduce.matches||Math.abs(target-x)<.12?target:x+(target-x)*(1-Math.exp(-(drag?26:14)*dt))
  rail.style.transform='translateX('+(-x)+'px)'
  const force=clamp((x-last)/dt/unit*.62,-520,520)
  if(force)pieces.forEach(n=>kick(n,0))
  for(const [el,s] of springs){
   s.v+=(-68*s.a-7.2*s.v+(el.parentElement===rail?force:0))*dt
   s.a=clamp(s.a+s.v*dt,-11,11)
   if(!el.isConnected||reduce.matches||(!force&&Math.abs(s.a)<.03&&Math.abs(s.v)<.12)){springs.delete(el);s.a=0}
   el.style.rotate=s.a+'deg'
  }
  const q=reduce.matches?1:1-Math.exp(-13*dt)
  px+=(mx-px)*q;py+=(my-py)*q;tip.style.transform='translate3d('+px+'px,'+py+'px,0)'
  if(springs.size||target!==x||(!drag&&Math.abs(speed)>2)||Math.abs(mx-px)+Math.abs(my-py)>.4)schedule()
 }
 layout();document.fonts.ready.then(()=>{if(!signal.aborted)layout()});window.addEventListener('resize',layout,{signal})
 const sizeButtons=(i:number)=>'<div class="sizes">'+goods[i].sizes.map(s=>'<button data-size="'+s+'" data-id="'+i+'" aria-pressed="'+(sizes[i]===s)+'">'+s+'</button>').join('')+'</div>'
 function flip(node:HTMLElement,back:boolean){
  node.classList.toggle('turned',back)
  motion(node,[{filter:'blur(0)'},{filter:'blur(5px)'},{filter:'blur(0)'}],240)
 }
 function lift(i:number){
  if(opened>=0||busy)return
  opened=i;turn=false;speed=0;target=x
  const source=pieces[i],g=goods[i],box=source.getBoundingClientRect()
  const shirt=document.createElement('button')
  shirt.className='lifted'+(g.height>300?' tall':'');shirt.dataset.tip='Turn';shirt.setAttribute('aria-label','Turn '+g.name)
  shirt.innerHTML=art('g'+i)+art('b'+i)
  shirt.style.aspectRatio=String((g.front[2]-g.front[0])/(g.front[3]-g.front[1]))
  shed.append(shirt)
  detail.innerHTML=`<div class="cap">${g.cat}</div><h2 class="narrow">${g.name}</h2><p class="cap">${g.line.replace(' / ','<br>')}</p><strong>€${g.price}</strong><p>${g.text.replace(' / ','<br>')}</p><p class="cap fabric">${g.material}</p><div class="cap">Size</div>${sizeButtons(i)}<div class="actions"><button class="solid" data-add="${i}">Add to tote</button><button class="solid outlineBtn" data-flip>See the back</button></div><div class="cap help">Drag sideways to flip the garment.<br>Esc puts it on rail.</div>`
  refresh();hang.hidden=false;shed.classList.add('taking');rail.inert=true
  source.style.visibility='hidden'
  pieces.forEach(p=>p.classList.toggle('behind',p.getBoundingClientRect().right>detail.getBoundingClientRect().left))
  const dest=shirt.getBoundingClientRect()
  const pose='translate('+(box.left+box.width/2-dest.left-dest.width/2)+'px,'+(box.top-dest.top)+'px) scale('+box.height/dest.height+')'
  shirt.dataset.pose=pose
  motion(shirt,[{transform:pose},{transform:'rotate(5deg)',offset:.79},{transform:'none'}],720,300)
  motion(detail,[{opacity:0},{opacity:1}],320,100)
  shirt.focus({preventScroll:true})
 }
 function turnPiece(){
  if(opened<0||busy)return
  turn=!turn;flip($('.lifted'),turn);$('[data-flip]').textContent=turn?'See the front':'See the back'
 }
 async function closePiece(){
  if(opened<0)return
  if(busy){closeLater=true;return}
  const shirt=$('.lifted'),source=pieces[opened]
  if(shirt.inert)return
  shirt.inert=true;shirt.classList.remove('turned');hang.hidden=true
  detail.inert=true;detail.style.opacity='0';shed.classList.add('putting')
  await motion(shirt,[{transform:'none'},{transform:shirt.dataset.pose!}],600,340)
  if(signal.aborted)return
  shirt.remove();detail.innerHTML='';detail.inert=false;detail.style.opacity=''
  source.style.visibility='';rail.inert=false;shed.classList.remove('taking','putting')
  opened=-1;source.focus({preventScroll:true});kick(source,37)
 }
 let timer=0,visible=false,manualUntil=0,hover=false
 function auto(manual=false){
  clearTimeout(timer)
  if(manual)manualUntil=performance.now()+2500
  if(!visible||busy||hover||reverse||changing||reduce.matches||signal.aborted||$('dialog').hasAttribute('open'))return
  timer=window.setTimeout(()=>move(1,false),Math.max(1000,manualUntil-performance.now()))
 }
 function position(){
  all('[data-model]').forEach((node,i)=>{
   const distance=(i-index+9)%6-3
   node.dataset.pos=String(clamp(distance,-1,1))
   node.dataset.tip=distance?'View':'Turn'
   node.inert=Math.abs(distance)>1
   node.classList.toggle('off',node.inert)
   node.setAttribute('aria-label',(distance?'View ':'Turn ')+looks[i].alt)
  })
 }
 function panel(animate=false){
  const ids=looks[index].ids,total=ids.reduce((v,i)=>v+goods[i].price,0)
  kit.innerHTML=`<div class="legend cap">On this plot<br>${ids.length===3?'Three':'Two'} pieces · Seen on ${index%2?'him':'her'}</div>
  <div class="columns">${ids.map(i=>'<div class="col" data-for="'+i+'"><h3 class="narrow">'+goods[i].name+'</h3><p>'+goods[i].short+'</p><b>€'+goods[i].price+'</b>'+sizeButtons(i)+'<button class="solid" data-add="'+i+'">Add</button></div>').join('')}</div>
  <div class="mini">${ids.map(i=>'<button class="piece" data-tip="Add" data-add="'+i+'" aria-label="Add '+goods[i].name+'" style="--height:'+goods[i].height+'">'+art('g'+i)+'</button>').join('')}</div>
  <button class="solid whole" data-add="kit">Add the whole kit <span><s>€${total}</s> €${Math.round(total*.93/5)*5}</span></button>`
  refresh()
  if(animate){
   motion($('.columns'),[{opacity:0},{opacity:1}],180)
   all('.mini button').forEach((e,i)=>{
    motion(e,[{translate:'0 -120%'},{translate:'0 0'}],500,40+90*i,'cubic-bezier(.34,.08,.22,1)')
    kick(e,45)
   })
  }
 }
 async function move(dir:number,manual=true){
  if(manual)auto(true)
  if(busy||changing){queued=dir;return}
  changing=true;clearTimeout(timer)
  const old=$('[data-pos="0"]')
  if(reverse){flip(old,false);reverse=false}
  if(!dir){reverse=true;flip(old,true);changing=false;return}
  index=(index+dir+6)%6;position()
  motion(old,[{filter:'blur(0)'},{filter:'blur(2.4px)'},{filter:'blur(0)'}],800)
  motion($('[data-pos="0"]'),[{filter:'blur(0)'},{filter:'blur(7px)'},{filter:'blur(0)'}],800)
  kit.inert=true
  const oldRail=$('.mini')
  motion($('.columns'),[{opacity:1},{opacity:0}],180)
  oldRail.style.pointerEvents='none'
  all('.mini button').forEach(n=>motion(n,[{translate:'0 0'},{translate:'0 410px'}],360))
  await wait(180);if(signal.aborted)return
  const oldBox=oldRail.getBoundingClientRect()
  panel(true)
  oldRail.classList.add('leaving');oldRail.style.cssText='position:absolute;inset:0;height:'+oldBox.height+'px;pointer-events:none'
  $('.mini').append(oldRail)
  await wait(180);oldRail.remove()
  await wait(440);if(signal.aborted)return
  changing=false;kit.inert=false
  if(queued){const q=queued;queued=0;move(q)}else auto()
 }
 position();panel()
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;auto()},{threshold:.15})
 observer.observe(stage)
 kit.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=true;auto()}}
 kit.onpointerleave=()=>{hover=false;auto(true)}
 kit.addEventListener('focusin',()=>{hover=true;auto()},{signal});kit.addEventListener('focusout',()=>{hover=false;auto(true)},{signal})
 const cart=[0,4,8,1].map(i=>({label:goods[i].name+' · '+sizes[i],price:goods[i].price,n:1}))
 const pending=new Set<number>()
 const queue:{ids:number[],btn:HTMLElement,kit:boolean,variants:string[]}[]=[]
 const count=()=>$('.tote b').textContent=String(cart.reduce((n,item)=>n+item.n,0))
 function showBag(){
  const dialog=$('dialog') as HTMLDialogElement
  $('.contents').innerHTML='<button class="cap" data-close>Close ×</button><h2 class="narrow">Your tote</h2>'+cart.map((line,i)=>'<div><span>'+line.label+'</span>€'+line.price+' <button aria-label="Remove '+line.label+'" data-remove="'+i+'">×</button></div>').join('')+'<strong>Total €'+cart.reduce((s,r)=>s+r.price,0)+'</strong>'
  if(!dialog.open)dialog.showModal();auto()
  dialog.onclose=()=>auto(true)
 }
 function add(btn:HTMLElement){
  const group=btn.dataset.add==='kit',ids=group?looks[index].ids:[Number(btn.dataset.add)]
  if(ids.some(i=>pending.has(i)))return
  ids.forEach(i=>pending.add(i));queue.push({ids,btn,kit:group,variants:ids.map(i=>sizes[i])})
  if(!busy)void pack()
 }
 function clip(i:number){
  const [a,b,c,d]=goods[i].clip,ratio=(goods[i].front[3]-goods[i].front[1])/(goods[i].front[2]-goods[i].front[0])
  const pt=(x:number,y:number)=>x/4.6+'% '+y/(4.6*ratio)+'%'
  if(!b)return 'inset('+a/(4.6*ratio)+'% 0 0)'
  const polygon=goods[i].clip
  return 'polygon('+(polygon.length>4?polygon.flatMap((x,j)=>j%2?[]:[pt(x,polygon[j+1])]):[pt(0,c),pt(a,c),pt(230,d),pt(b,c),pt(460,c),'100% 100%','0 100%']).join(',')+')'
 }
 async function pack(){
  const job=queue.shift()
  if(!job)return
  busy=true;auto()
  const {ids,btn,variants}=job,fromPanel=kit.contains(btn)
  function record(){
   const sum=ids.reduce((s,i)=>s+goods[i].price,0)
   cart.push({label:ids.map((i,j)=>goods[i].name+' · '+variants[j]).join(' + '),price:job!.kit?Math.round(sum*.93/5)*5:sum,n:ids.length})
   count();if($('dialog').hasAttribute('open'))showBag()
  }
  if(reduce.matches){
   record();ids.forEach(i=>pending.delete(i));busy=false
   if(queue.length)void pack()
   return
  }
  const action=btn.matches('.piece')?$('.columns [data-add="'+ids[0]+'"]'):btn
  const oldLabel=action.innerHTML
  action.textContent='Adding';action.classList.add('adding')
  const tote=document.createElement('div'),stageBox=stage.getBoundingClientRect()
  tote.className='canvas-bag'
  const height=Math.min((fromPanel?300:348)*unit,innerHeight*.46,innerWidth*.85)
  const center=compact.matches?innerWidth*.5:fromPanel?stageBox.width*.775:innerWidth*.545
  tote.style.height=height+'px';tote.style.left=center+'px'
  tote.style.bottom=(fromPanel&&!compact.matches?clamp(innerHeight-stageBox.bottom+54*unit,25,innerHeight-height-25):46*unit)+'px'
  const bag=artCache.has('tote')?art('tote'):'<i></i>'
  tote.innerHTML='<div class="bag-back">'+bag+'</div><div class="bag-front">'+bag+'<strong class="narrow">LOAMY</strong></div>'
  root.append(tote);refresh()
  const box=tote.getBoundingClientRect()
  motion(tote,[{transform:'translateY(110vh) rotate(-13deg)'},{transform:'none'}],620,120,'cubic-bezier(.32,.06,.3,1.09)')
  const gone:HTMLElement[]=[]
  async function drop(i:number,n:number){
   await wait(380+n*500);if(signal.aborted)return
   const source=fromPanel?$('.mini [data-add="'+i+'"]'):$('.lifted')
   if(!source)return
   const r=source.getBoundingClientRect(),key=[5,8,11].includes(i)?'clip':'hook'
   source.classList.add('empty')
   if(artCache.has(key)){source.insertAdjacentHTML('beforeend',art(key));paint(source.lastElementChild as HTMLCanvasElement)}
   gone.push(source)
   const cloth=document.createElement('div')
   cloth.innerHTML=art('g'+i);cloth.className='cloth';tote.append(cloth)
   paint(cloth.firstElementChild as HTMLCanvasElement)
   cloth.style.clipPath=clip(i)
   const k=r.width/(box.width*.84),dx=r.left+r.width/2-center,dy=r.top-box.top
   const pose=(x:number,y:number,scale:number,a:number)=>'translate('+x+'px,'+y+'px) rotate('+a+'deg) scale('+scale+')'
   const above=-cloth.offsetHeight+box.height*.39,base=pose(0,above,1,0)
   cloth.style.transform=base
   await motion(cloth,[{transform:pose(dx,dy,k,0)},{transform:pose(dx*.48,(dy+above)*.5-70*unit,(k+1)/2,-15)},{transform:base}],560)
   await wait(260)
   const falling=motion(cloth,[{transform:base},{transform:'translateY('+box.height*.47+'px) scaleY(.16)'}],400)
   await wait(277);if(signal.aborted)return
   tote.querySelector('.fold')?.remove()
   const fold=document.createElement('div');fold.className='fold'
   fold.innerHTML=art(artCache.has('fold'+i)?'fold'+i:'g'+i)
   tote.append(fold);paint(fold.firstElementChild as HTMLCanvasElement)
   await falling;cloth.remove();motion(tote,[{scale:'1'},{scale:'.988'},{scale:'1'}],150)
  }
  await Promise.all(ids.map(drop));if(signal.aborted)return
  action.textContent='Added';await wait(1100)
  const dest=$('.tote b').getBoundingClientRect()
  await motion(tote,[{transform:'none',opacity:1},{transform:poseBag(),opacity:0}],420)
  function poseBag(){return 'translate('+(dest.left+dest.width/2-center)+'px,'+(dest.top+dest.height/2-box.top-box.height/2)+'px) scale(.12)'}
  tote.remove();if(signal.aborted)return
  record()
  motion($('.tote b'),[{scale:'1.35'},{scale:'1'}],350)
  for(const source of gone){
   source.classList.remove('empty');source.querySelector('[data-art="hook"],[data-art="clip"]')?.remove()
   motion(source,[{translate:'0 -70px',opacity:0},{translate:'0 0',opacity:1}],450)
   kick(source,30)
  }
  action.innerHTML=oldLabel;action.classList.remove('adding');ids.forEach(i=>pending.delete(i))
  busy=false
  if(queue.length)void pack()
  else{if(closeLater){closeLater=false;void closePiece()}if(queued){const q=queued;queued=0;move(q)}else auto(true)}
 }
 const nav=$('nav'),burger=$('.burger')
 function menu(show=false){nav.classList.toggle('shown',show);nav.inert=!show;burger.setAttribute('aria-expanded',String(show))}
 menu()
 let startX=0,startY=0,origin=0,lastX=0,stamp=0,ignore=false,kind='',wheel=0
 root.onpointerdown=e=>{
  ignore=false
  const el=e.target as HTMLElement
  kind=el.closest('.lifted')?'flip':el.closest('.stage')?'look':el.closest('.rail')&&opened<0?'rail':''
  if(!kind||e.button!==0)return
  startX=lastX=e.clientX;startY=e.clientY;origin=x;speed=0;stamp=performance.now()
  if(kind==='look')clearTimeout(timer)
 }
 root.onpointermove=e=>{
  const el=e.target as HTMLElement
  if(e.pointerType==='mouse'&&!reduce.matches){
   const hot=el.closest<HTMLElement>('[data-tip]')
   tip.textContent=hot?.dataset.tip||'';tip.classList.toggle('on',!!hot)
   tip.classList.toggle('hot',['Add','View'].includes(tip.textContent))
   mx=e.clientX-34;my=e.clientY-34;schedule()
   const cloth=el.closest<HTMLElement>('.piece')
   if(cloth&&!drag)kick(cloth,clamp(-e.movementX,-26,26)*1.5)
  }
  if(!kind||!e.buttons)return
  const dx=e.clientX-startX
  if(!drag){
   if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(e.clientY-startY))return
   drag=ignore=true;root.setPointerCapture(e.pointerId)
  }
  const now=performance.now()
  if(kind==='rail'){
   target=clamp(origin-dx*1.15,0,limit);speed=(lastX-e.clientX)*1150/Math.max(8,now-stamp);$('.hint').hidden=true;schedule()
  }else if(kind==='look')stage.style.transform='translateX('+dx*.8+'px)'
  stamp=now;lastX=e.clientX
 }
 function release(e:PointerEvent){
  const dx=e.clientX-startX
  if(kind==='look'){
   stage.style.transform=''
   if(drag)motion(stage,[{transform:'translateX('+dx*.8+'px)'},{transform:'none'}],550)
   if(drag&&Math.abs(dx)>stage.clientWidth*.16&&e.type!=='pointercancel')move(-Math.sign(dx))
   else auto(true)
  }
  if(drag&&kind==='flip'&&e.type!=='pointercancel')turnPiece()
  if(reduce.matches||performance.now()-stamp>90)speed=0
  drag=false;kind='';schedule()
 }
 root.onpointerup=release;root.onpointercancel=release;root.onpointerleave=()=>tip.classList.remove('on')
 root.addEventListener('wheel',e=>{
  const dx=e.shiftKey?e.deltaY:e.deltaX
  if(!dx||(!e.shiftKey&&Math.abs(e.deltaY)>Math.abs(dx)))return
  const targetEl=e.target as HTMLElement
  if(targetEl.closest('.stage')){
   e.preventDefault()
   if(performance.now()-wheel>420){wheel=performance.now();move(Math.sign(dx))}
  }else if(targetEl.closest('.rail')&&opened<0){
   e.preventDefault();target=clamp(target+dx,0,limit);speed=0;$('.hint').hidden=true;schedule()
  }
 },{passive:false,signal})
 root.addEventListener('focusin',e=>{
  const node=e.target as HTMLElement
  if(node.matches('.rail button:focus-visible')){
   const r=node.getBoundingClientRect()
   target=clamp(x+Math.min(0,r.left-16)+Math.max(0,r.right-innerWidth+16),0,limit);speed=0;schedule()
  }
 },{signal})
 window.addEventListener('keydown',e=>{
  if($('dialog').hasAttribute('open'))return
  if(e.key==='Escape'){if(nav.inert)void closePiece();else{menu();burger.focus()}}
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();const dir=e.key==='ArrowRight'?1:-1
  if(stage.getBoundingClientRect().top<innerHeight*.55)move(dir)
  else if(opened>=0)turnPiece()
  else{target=clamp(target+dir*260*unit,0,limit);speed=0;schedule()}
 },{signal})
 root.onclick=e=>{
  tip.classList.remove('on')
  if(ignore&&e.detail){ignore=false;return}
  const node=e.target as HTMLElement,btn=node.closest('button')
  if(btn===burger){menu(nav.inert);return}
  if(!nav.inert){menu();if(!btn?.closest('nav'))return}
  if(!btn){if(node.closest('.shed')&&!node.closest('.detail'))void closePiece();return}
  const d=btn.dataset
  if(btn.matches('.agency'))back()
  else if(btn.matches('.quote'))quote()
  else if(btn.matches('.tote'))showBag()
  else if(d.remove!==undefined){cart.splice(+d.remove,1);count();showBag()}
  else if(d.close!==undefined)($('dialog') as HTMLDialogElement).close()
  else if(d.jump){if(opened>=0)void closePiece();$(d.jump).scrollIntoView({behavior:reduce.matches?'instant':'smooth'})}
  else if(d.i!==undefined)lift(+d.i)
  else if(btn===hang)void closePiece()
  else if(btn.matches('.lifted,[data-flip]'))turnPiece()
  else if(d.model!==undefined){
   if(changing){queued=Number(d.pos)||1;return}
   if(d.pos==='0'&&reverse){reverse=false;flip(btn,false);auto(true)}
   else move(Number(d.pos))
  }
  else if(d.size){
   sizes[Number(d.id)]=d.size
   all('[data-id="'+d.id+'"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.size===d.size)))
  }else if(d.add!==undefined)add(btn)
 }
 return ()=>{abort.abort();observer.disconnect();worker?.terminate();clearTimeout(deadline);clearTimeout(timer);cancelAnimationFrame(frame);icon.remove()
  meta?.setAttribute('content',prev);artCache.forEach(a=>a.img.close());root.replaceChildren()}
}
