import CafePour from './CafePour'
import Dessert from './Dessert'
import {editions} from './editions'
import {brands,type Slug} from './catalog'
import {Leaf,Scissors,Dumbbell,Flame} from 'lucide-react'
import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {Bean,ArrowUpRight,ArrowRight,ArrowDown} from 'lucide-react'
import {catalog} from './catalog'
import './velluto.css'
import './cafePour.css'

const menuImages: Record<string, string> = {
  "Espresso": "v0",
  "Cappuccino": "v1",
  "Latte": "v2",
  "Mocha": "v3",
  "Americano": "v4",
  "Macchiato": "v5",
  "Paneer tikka": "food0",
  "Tandoori chicken": "food1",
  "Butter chicken": "food2",
  "Kolkata dum biryani": "food3",
  "Dal makhani": "food4",
  "Butter naan": "food5",
  "Cold coffee": "cold-coffee",
  "Iced latte": "iced-latte",
  "Masala chai": "masala-chai",
  "Chocolate shake": "chocolate-shake",
  "Grilled paneer sandwich": "paneer-sandwich",
  "Veg momos": "veg-momos",
  "Pesto pasta": "pesto-pasta",
  "Fudge brownie": "fudge-brownie",
  "Mango cold foam": "mango-cold-foam",
  "Gulab jamun": "gulab-jamun",
  "Gondhoraj cooler": "gondhoraj-cooler",
  "Shorshe bhetki": "shorshe-bhetki"
}

const coffeeSteps=[
 ['Origin','On the shaded slopes of Chikkamagaluru, arabica grows beneath silver oak and pepper vines.','Karnataka  ·  1,350 m'],
 ['Harvest','Pickers return to the same branches several times, taking only the cherries that have turned a deep red.','Hand picked  ·  December to February'],
 ['Roast','We roast in small batches, listening for the first crack and looking for the colour of dark honey.','Medium roast  ·  Cocoa and caramel'],
 ['Grind','We grind each dose just before brewing. A small turn of the dial changes how quickly water passes through.','18 g  ·  Fine grind'],
 ['Brew','A double shot meets a thin ribbon of steamed milk. The last turn of the wrist draws a leaf in the foam.','36 g  ·  28 seconds  ·  93 °C']
]
const coffeeLinks=[['selection','Menu'],['journey','The journey'],['story','Our story'],['pours','Signature pours'],['visit','Visit']]

const cafePhoto=(i:number)=>'/art/v'+i+'.webp'
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
function jump(id:string){
 const node=document.getElementById(id)
 node?.focus({preventScroll:true})
 node?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function Field({count=38}:{count?:number}){
 return <div className="v-field" aria-hidden>{Array.from({length:count},(_,i)=>{
 const rand=(n:number)=>Math.abs(Math.sin(i*146.31+n*18.31)*5529)%1
 const x=rand(1),y=rand(2)
 return <i key={i} style={{left:(count>50?x*100:50+Math.cos(i*2.4)*(14+18*x))+'%',top:(count>50?y*120-10:50+Math.sin(i*2.4)*(16+13*y))+'%',width:(count>50?4+rand(4)*9:1+rand(4)*2.6)+'%',backgroundPosition:(i%2)*100+'% '+(i%4>1?100:0)+'%', '--turn':rand(5)*360+'deg','--depth':(rand(6)-.5)*45+'vh','--spin':(rand(7)-.5)*540+'deg'} as CSSProperties}/>
 })}</div>
}
function HandiLid(){
 return <>
 <div className="handi-steam" aria-hidden="true"><i/><i/><i/></div>
 <svg className="handi-lid" viewBox="0 0 400 400" aria-hidden="true">
  <defs>
   <linearGradient id="rim">
    {['#642604','#ffcc81','#b45824','#f89d54','#4d180b','#bd6536','#451304'].map((color,i)=><stop key={i} offset={i/6} stopColor={color}/>)}
   </linearGradient>
   <radialGradient id="copper" cx=".28" cy=".24" r=".8">
    <stop stopColor="#fff0b9"/><stop offset=".19" stopColor="#ffbf64"/><stop offset=".4" stopColor="#d5732e"/><stop offset=".72" stopColor="#8d3513"/><stop offset=".9" stopColor="#461404"/><stop offset="1" stopColor="#a64e20"/>
   </radialGradient>
   <filter id="brushed"><feTurbulence baseFrequency=".49" numOctaves="3" seed="6"/><feColorMatrix type="saturate" values="0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
  </defs>
  <ellipse cx="200" cy="141" rx="167" ry="109" fill="#2c0d03"/>
  <ellipse cx="200" cy="135" rx="168" ry="110" fill="url(#rim)"/>
  <ellipse cx="200" cy="129" rx="167" ry="109" stroke="#ffcc84" strokeWidth="2" fill="url(#copper)"/>
  <ellipse cx="200" cy="122" rx="154" ry="102" stroke="url(#rim)" strokeWidth="5" fill="#6d2b0e"/>
  <ellipse cx="200" cy="114" rx="150" ry="106" fill="url(#copper)"/>
  <ellipse cx="200" cy="114" rx="150" ry="106" filter="url(#brushed)" opacity=".14"/>
  {[136,131,65,60].map(r=><ellipse key={r} cx="200" cy={83+r*.19} rx={r} ry={r*.69} stroke="url(#rim)" strokeWidth="2" fill="none"/>)}
  <ellipse cx="212" cy="104" rx="47" ry="22" fill="#471200" opacity=".45"/>
  <ellipse cx="200" cy="91" rx="41" ry="24" fill="url(#copper)" stroke="url(#rim)" strokeWidth="4"/>
  <path d="M176 54 Q191 81 173 90 Q201 112 227 90 Q210 81 224 54Z" fill="url(#rim)"/>
  <ellipse cx="200" cy="52" rx="37" ry="26" fill="url(#copper)" stroke="url(#rim)" strokeWidth="3"/>
 </svg></>
}
function Cup({hero,subject}:{hero?:string,subject?:string}){return <div className="v-cup"><img src={hero?"/art/"+hero+".webp":"/art/cup.webp"} alt={subject||"Ivory cup with a gold rim, leaf latte art and matching saucer"}/></div>}
type Props={tour?:React.ReactNode,slug:Slug,children:React.ReactNode,count:number,tab:string,diet:string,setTab:(s:string)=>void,setDiet:(s:string)=>void,name:string,line:string,logo:string,category:string,accent:string,hide:number[],open:(p:string)=>void,choose:(i:number)=>void,back:()=>void,quote:()=>void}
export default function Velluto({tour,slug,children,count,tab,diet,setTab,setDiet,name,line,logo,category,accent,hide,open,choose,back,quote}:Props){
 const d=slug==='brew-bloom'?null:editions[slug]
 const menu=catalog[slug],store=slug==='earth-theory',gym=slug==='iron-district',food=slug==='copper-table',salon=slug==='aura'
 const chapters=d?.chapters||coffeeSteps
 const links=coffeeLinks.map(([id,n],i)=>[id,d?.nav[i]||n])
 const photo=(i:number)=>!d?cafePhoto(i):store?'/art/item'+(i%6)+'-0.webp':'/art/'+d.skin+i+'.webp'
 const product=(i:number,k:number)=>store?photo(i):salon?photo([0,2,8][k]):d?'/art/'+d.skin+'hero'+(k+1)+'.webp':'/art/pour'+i+'.webp'
 const Icon=food?Flame:gym?Dumbbell:salon?Scissors:store?Leaf:Bean
 const place=brands[slug][2],cup=<Cup hero={d?.hero} subject={d?.subject}/>
 const root=useRef<HTMLDivElement>(null)
 const [step,setStep]=useState(0)
 const [expanded,toggle]=useState(false)
 useEffect(()=>{
 const page=root.current!,hero=page.querySelector<HTMLElement>('.v-hero')!,journey=page.querySelector<HTMLElement>('.v-journey')!,rail=page.querySelector<HTMLElement>('.v-rail')!
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2')
 gl?.getExtension('WEBGL_lose_context')?.loseContext()
 let frame=0,closed=false
 let serving:ReturnType<typeof import('./Serve').serve>|undefined
 const host=hero.querySelector<HTMLElement>('.serve-scene')
 function stopServing(){
   serving?.destroy();serving=undefined
   hero.classList.remove('serving')
 }
 async function prepare(){
   if(!host||!gl||reduced.matches||serving)return
   const photo=hero.querySelector<HTMLImageElement>('.handi img')!
   try{
    const atlas=new Image()
    atlas.src='/art/serve.webp'
    const [mod]=await Promise.all([import('./Serve'),photo.decode(),atlas.decode()])
    if(closed||reduced.matches||serving)return
    serving=mod.serve(host,photo,atlas)
    hero.classList.add('serving');update()
   }catch{stopServing()}
 }
 function motion(){if(reduced.matches)stopServing();else prepare();update()}
 function lost(){stopServing();update()}
 host?.addEventListener('webglcontextlost',lost,true)
 prepare()
 function paint(){
 frame=0
 const still=reduced.matches||(!gl&&!!d&&!gym)
 page.classList.toggle('v-still',still)
 const h=hero.getBoundingClientRect(),j=journey.getBoundingClientRect(),r=rail.getBoundingClientRect()
 const track=hero.parentElement!.getBoundingClientRect()
 const duration=Math.max(0,track.height-h.height)
 const phase=still||duration<1?0:clamp(-track.top/duration)
 const focus=phase*phase*(3-2*phase)
 const beat=Math.sin(focus*Math.PI)
 const a=still?0:clamp(-h.top/h.height)
 const p=still?0:clamp(-j.top/(j.height-journey.firstElementChild!.clientHeight))*4.65
 const t=still||innerWidth<=720?0:clamp(-r.top/(r.height-rail.firstElementChild!.clientHeight))
 // Ease the hero independently from the longer journey below.
 const exit=clamp(a/.65)
 const drift=exit*exit*(3-2*exit)
 hero.style.setProperty('--focus',String(focus))
 hero.style.setProperty('--beat',String(beat))
 hero.style.setProperty('--p',String(focus*.42+drift*.24))
 hero.style.setProperty('--drift',String(drift))
 if(food){
   const progress=still||duration<1?1:clamp(phase/(serving ? .145 : .82))
   if(serving&&track.bottom>=0&&track.top<=innerHeight)serving.draw(phase)
   const lift=progress*progress*(3-2*progress)
   hero.style.setProperty('--lift',String(lift))
   hero.style.setProperty('--lid-opacity',String(clamp((1-lift)*3)))
   hero.style.setProperty('--steam',String(Math.sin(lift*Math.PI)*.8+lift*.2))
 }
 journey.style.setProperty('--p',String(p))
 journey.style.setProperty('--size',String(.48+.57*clamp(p/2)))
 journey.style.setProperty('--fade',String(clamp((3.95-p)*1.6)))
 journey.style.setProperty('--brew',String(clamp((p-3.45)*1.8)))
 journey.style.setProperty('--green',String(1-clamp((p-1.3)*1.1)))
 rail.style.setProperty('--slide',-200*t+'%')
 setStep(Math.min(4,Math.floor(p)))
 }
 function pointer(e:PointerEvent){
 if(e.pointerType==='mouse'&&!reduced.matches&&gl)hero.style.setProperty('--pointer',(e.clientX/innerWidth-.5)*20+'px')
 }
 hero.addEventListener('pointermove',pointer)
 function update(){if(!frame)frame=requestAnimationFrame(paint)}
 paint()
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);reduced.addEventListener('change',motion)
 return ()=>{hero.removeEventListener("pointermove",pointer);cancelAnimationFrame(frame);removeEventListener('scroll',update);removeEventListener('resize',update);reduced.removeEventListener('change',motion);closed=true;host?.removeEventListener('webglcontextlost',lost,true);stopServing()}
 },[])
 function chapter(i:number){
 const j=document.getElementById('v-track')!
 if(root.current?.classList.contains('v-still'))return jump('v-step'+i)
 window.scrollTo({top:scrollY+j.getBoundingClientRect().top+(j.offsetHeight-j.firstElementChild!.clientHeight)*(i+.22)/4.65,behavior:'smooth'})
 }
 const mark=<div className="v-mark">{logo?<img src={logo} alt=""/>:<Icon/>}<div>{name}<small>{category}</small></div></div>
 const nav=links.map(([id,title])=><button key={id} onClick={()=>{toggle(false);jump(id)}}>{title}</button>)
 const [first,...tail]=line.split('. ')
 return <div ref={root} className={'velluto '+(d?.skin||'cafe')} style={{'--gold':accent} as CSSProperties}>
 <div id="v-top" tabIndex={-1} className={food?'v-opening handi-track':'v-opening'}>
 <section className="v-hero">
 {d&&<header>{mark}<nav>{nav}</nav><button className="v-back" onClick={back}>← Rayzr Studio</button><button className="v-toggle" aria-expanded={expanded} aria-label={expanded?"Close navigation":"Open navigation"} onClick={()=>toggle(!expanded)}>{expanded?'Close':'Menu'}</button><button className="v-btn" onClick={()=>store?open("Bag"):jump("hours")}>{store?"Bag ("+count+")":d?"Hours":"Visit us"} <ArrowUpRight/></button></header>}
 {expanded&&<div className="v-dropdown">{nav}<button onClick={back}>← Rayzr Studio</button></div>}
 {tour?tour:!d?<CafePour name={name} category={category} logo={logo} back={back} open={open} line={line} menu={menu} hide={hide} images={menuImages} choose={choose} jump={jump}/>:<>
 <h1 className={line.length>42?'v-long':''}><span>{first}{tail.length?'.':''}</span><span>{tail.join('. ').startsWith('It’s an ')?<>It’s an <em>experience.</em></>:<em>{tail.join('. ')}</em>}</span></h1>
 <Field/>{food?<div className="serve-wrap"><div className="v-cup handi"><img src="/art/foodhero0.webp" alt="Kolkata dum biryani in a copper handi"/><HandiLid/></div><div className="serve-scene" aria-hidden="true"/></div>:cup}
 <div className="v-actions"><p>{d?brands[slug][8]:'Single-estate coffee from the hills of Karnataka, roasted in Bengaluru.'}</p><button className="v-btn" onClick={()=>jump('selection')}>{d?d.action:'Explore our coffee'} <ArrowRight/></button><button className="v-btn ghost" disabled={!!d&&!store&&hide.length===menu.length} onClick={()=>d?(store?open('Bag'):choose(Math.max(0,menu.findIndex((_,i)=>!hide.includes(i))))):jump('story')}>{d?d.cta:"Discover our story"} <ArrowRight/></button></div>
 <div className="v-origin">{d?<><small>— {d.feature[0]}</small><h3>{d.feature[1]}</h3>{d.feature[2]}<hr/><i>{d.feature[3]}</i><p>{d.feature[4]}</p></>:<><small>— On the bar today</small><h3>Chikkamagaluru</h3>Washed arabica · 1,350 m<hr/><i>Cocoa, jaggery, red cherry</i><p>18 g &nbsp; → &nbsp; 36 g &nbsp; · &nbsp; 93 °C</p></>}</div>
 <div className="v-edge"><button onClick={()=>jump("selection")}><ArrowDown/> {food?<><span className="handi-prompt">Scroll to serve</span><span className="handi-static">Explore menu</span></>:"Scroll to explore"}</button><small>{d?d.edge:'Roasted in-house every Tuesday'}</small></div>
 <svg className="v-wave" viewBox="0 0 1000 50" preserveAspectRatio="none" aria-hidden><path fill="#f2e9d8" d="M0 32Q240 -20 520 20T1000 12V51H0Z"/></svg>
 </>}
 </section>
 </div>
 <section className="v-menu" id="selection" tabIndex={-1}>
 <div className="v-head"><h2>{d?.menu[0]||'Pulled.'}<br/>{d?.menu[1]||'Poured.'}<br/><em>{d?.menu[2]||'Perfected.'}</em></h2><div><p>{d?d.intro:'Explore our coffees, kitchen favourites and fresh bakes.'}</p>{!d&&<button onClick={()=>open('QR menu')}>QR menu ↗</button>}</div></div>
  {store?<div className="concept earth-theory v-shop">{children}</div>:<>
 <div className="v-filters">{['All',...new Set(menu.map(m=>m[2]))].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t}</button>)}{food&&<select aria-label="Diet" value={diet} onChange={e=>setDiet(e.target.value)}><option>All</option><option>Veg</option><option>Non-veg</option></select>}</div>
 <div className="v-grid">{menu.map(([drink,price,group,desc],i)=>hide.includes(i)||(tab==='All'&&diet==='All'?(!food&&!!d&&i>=6):(tab!=='All'&&group!==tab)||(diet!=='All'&&desc.includes('Non-veg')!==(diet==='Non-veg')))?null:<button key={drink} onClick={()=>choose(i)}><img loading="lazy" src={food || !d ? `/art/${menuImages[drink]}.webp` : photo(salon&&i===6?8:salon&&i===1?2:salon&&i===2?1:i>5?i%6:i)} alt={drink}/><strong>{drink}<b>₹{price}</b></strong><p>{desc}</p></button>)}</div>
 {!gym&&<details><summary>{salon?'All services':'Full menu & kitchen'}</summary>{menu.map(([n,p],i)=>hide.includes(i)?null:<button key={n} onClick={()=>choose(i)}>{n}<span>₹{p} ↗</span></button>)}</details>}</>}
 </section>
 <section id="journey" tabIndex={-1} className="v-intro"><img loading="lazy" src={photo(6)} alt=""/><h2>{d?.journey[0]||'From the'}<br/>{d?.journey[1]||'bean to the'}<br/><em>{d?.journey[2]||'perfect cup.'}</em></h2></section>
 <section className="v-journey" id="v-track"><div className="v-stage">
 <Field count={96}/>{cup}
 <nav aria-label="Journey">{chapters.map(([n],i)=><button key={n} aria-current={step===i?'step':undefined} onClick={()=>chapter(i)}>0{i+1} &nbsp; {n}</button>)}</nav>
 <div className="v-copy">{chapters.map(([name,desc,note],i)=><article id={'v-step'+i} tabIndex={-1} key={name} className={step===i?'current':''}><small>0{i+1} &nbsp; / &nbsp; 05</small><h2>{name}</h2><p>{desc}</p><code>{note}</code>{i===2&&<figure><img loading="lazy" src={photo(6)} alt=""/><i>{d?d.detail:'Still warm, with the first trace of oil on the surface.'}</i></figure>}</article>)}</div>
 </div></section>
 <section className="v-story" id="story" tabIndex={-1}><h2>{d?.story[0]||'Every cup has'}<br/><em>{d?.story[1]||'a story.'}</em></h2>
 <div><figure><img loading="lazy" src={photo(d?7:4)} alt=""/><img loading="lazy" src={photo(0)} alt=""/></figure><div><small>{place}</small>{d?<><p>{d.body[0]}</p><p>{d.body[1]}</p><blockquote>{d.quote}</blockquote></>:<><p>We started with a hand grinder and a shelf just wide enough for two cups. The first people to pull up a chair were our neighbours.</p><p>Today we roast a little more coffee. We still taste the first shot together before we open the doors.</p><blockquote>“We know the second cup is right when the first one disappears before it cools.”</blockquote></>}<button onClick={()=>open('WhatsApp preview')}>WhatsApp enquiry ↗</button></div></div>
 <div className="v-dates">{(d?.dates||['2014|Our first counter','2017|A room for roasting','2021|Our first estate partnership','2026|A longer table in Indiranagar']).map(d=><div key={d}><h3>{d.split('|')[0]}</h3>{d.split('|')[1]}</div>)}</div></section>
 <section id="pours" tabIndex={-1}><div className="v-head"><h2><small>— Specialty</small>{d?.signature[0]||'Signature'}<br/><em>{d?.signature[1]||'pours.'}</em></h2><p>{d?d.caption:'Three favourites from the bar, each finished by hand.'}</p></div>
 <div className="v-rail"><div><div className="v-strip">{(d?.ids||[1,2,3]).map((i,k)=><article key={i}><div><small>0{k+1} &nbsp; / &nbsp; 03 &nbsp; — &nbsp; {d?'Selection':'Signature pour'}</small><h2>{menu[i][0]}</h2><p>{menu[i][3]}</p><code>{d?.units[k]||['180 ml','250 ml','240 ml'][k]} &nbsp; / &nbsp; ₹{menu[i][1]}</code><button onClick={()=>jump('hours')}>View opening hours ↘</button></div><figure><img loading="lazy" src={product(i,k)} alt={menu[i][0]}/></figure></article>)}</div></div></div></section>
 {food&&menu.map(([name],i)=>name==='Gulab jamun'&&!hide.includes(i)?<Dessert key={name} book={()=>choose(i)}/>:null)}
 <section className="v-visit" id="visit" tabIndex={-1}><Field/><h2>{d?.visit[0]||'Your cup is'} <em>{d?.visit[1]||'waiting.'}</em></h2>{cup}<div><button className="v-btn" onClick={()=>jump('hours')}>Opening hours ↓</button>{hide.length<menu.length&&<button className="v-btn ghost" onClick={()=>choose(menu.findIndex((_,i)=>!hide.includes(i)))}>{d?.cta||'Book a table'} ↗</button>}</div></section>
 <footer id="hours" tabIndex={-1}><div className="v-cols"><div>{mark}<p>{d?d.footer:'Small batches, careful hands and a seat at the bar in Bengaluru.'}</p><button onClick={()=>open('Personalise')}>Personalise demo ↗</button></div><div><small>Explore</small>{nav}</div><div><small>Find us</small><p>{place}<br/>India</p><button onClick={()=>open('WhatsApp preview')}>WhatsApp preview ↗</button></div><div><small>Opening hours · IST</small>{['Mon – Fri','Saturday','Sunday'].map((day,i)=><p key={day}>{day}<span>{d?.hours[0]||['07:00–19:00','08:00–20:00','08:00–17:00'][i]}</span></p>)}</div></div>
 <div className="v-word" aria-hidden>{d?.word||name}</div><div className="v-base"><button onClick={back}>← Rayzr Studio</button><span>© 2026 · Fictional demo</span><button onClick={quote}>Get a similar site ↗</button><button onClick={()=>jump('v-top')}>Back to top ↑</button></div></footer>
 </div>
}
