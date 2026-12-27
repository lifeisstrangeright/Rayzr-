import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ArrowLeft, ArrowRight, ArrowDown, Menu, X } from 'lucide-react'
import { siteConfig as site, buildWhatsAppUrl, type IndustryId, type PackageId } from './config/siteConfig'
import { PhoneStageScreen } from './components/PhoneStageScreen'
import './studio.css'
import './journey.css'

const names = ['Restaurant','Café','Gym','Salon','Software']
const stories = [
  'Let diners see the room, browse the seasonal menu and request a table while they’re deciding where to eat.',
  'A QR menu gives guests prices, sizes and seasonal specials without a wait at the counter.',
  'Help first-time visitors compare memberships, check the weekly timetable and request a trial.',
  'Put treatment times, prices and stylist profiles together so guests can plan a visit before requesting an appointment.',
  'A café team can ring up an order, record payment and update loyalty points without switching spreadsheets.'
]
const stepStories = [
  [
    'Lead with warm candlelit photography so diners feel the room the moment the page opens.',
    'Organise starters, wood-fired signatures and prices cleanly for effortless mobile browsing.',
    'Turn hungry visitors into confirmed bookings with a simple guest count, time slot and WhatsApp request.'
  ],
  [
    'Greet guests with calm café storytelling and clear paths to your menu and location.',
    'Put single-estate pour-overs, cold brews and bakehouse prices right in their pocket via QR.',
    'Highlight hours, weekend cuppings and loyalty perks so casual guests become regulars.'
  ],
  [
    'Showcase the strength floor and coaching energy with bold, high-contrast mobile design.',
    'Present month-to-month memberships side by side with zero hidden fees or clutter.',
    'Share the weekly class timetable and let newcomers request a free trial session in seconds.'
  ],
  [
    'Set a serene editorial tone with refined photography and understated champagne accents.',
    'Introduce your stylists and most-booked rituals with transparent durations and starting prices.',
    'Make scheduling effortless with service selection, preferred stylist and quick appointment slots.'
  ],
  [
    'Monitor orders, regulars and daily café flow from one calm counter-ready workspace.',
    'Ring up drinks and bakes, calculate totals and record UPI, card or cash payments in taps.',
    'Track visit stamps and reward repeat guests automatically without juggling spreadsheets.'
  ]
]
const directions = ['Candlelight and copper type','Forest green and hand-poured coffee','Industrial monochrome and acid lime','Champagne tones and sculpted arches','A working café counter']
const projects = [...site.portfolio.map(p=>({id:p.id,title:p.title})),{id:'brewcrm',title:'BrewCRM'}]
const link = (i:number)=>'#/demo/'+projects[i].id
function Logo(){
  return <a className="logo" href="#top"><img src="/mark.svg" width="38" height="32" alt=""/>Rayzr<span>Digital</span></a>
}
export function Navbar(){
  const [open,toggle]=useState(false)
  const trigger=useRef<HTMLButtonElement>(null)
  const [scrolled,update]=useState(false)
  useEffect(()=>{
    const check=()=>{
      update((document.querySelector('.sequence')?.getBoundingClientRect().bottom ?? 0)<75)
      document.querySelector('.mast')?.classList.toggle('away',scrollY>50)
    }
    check()
    window.addEventListener('scroll',check,{passive:true})
    return ()=>window.removeEventListener('scroll',check)
  },[])
  return <header className={scrolled?"mast":"mast opening"}  onKeyDown={e=>{if(e.key==='Escape'){toggle(false);trigger.current?.focus()}}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))toggle(false)}}>
    <div className="wrap bar" onClick={e=>{if((e.target as Element).closest('a'))toggle(false)}}>
      <Logo/>
      <button ref={trigger} className="hamb" aria-controls="navigation" aria-expanded={open} aria-label="Menu" onClick={()=>toggle(!open)}>{open?<X/>:<Menu/>}</button>
      <nav id="navigation" className={open?'expanded':''}>{site.navLinks.map(n=><a key={n.href} href={n.href}>{n.label}</a>)}</nav>
      <a className="talk" href={scrolled?buildWhatsAppUrl("Hi Rayzr Digital, I’d like to discuss a website.")!:"#contact"}>{scrolled?"WhatsApp":"Let’s talk"} <ArrowUpRight/></a>
    </div>
  </header>
}
function Shot({i,phone=false,urgent=false}:{i:number;phone?:boolean;urgent?:boolean}){
  const p=projects[i]
  return <img src={'/art/'+p.id+(phone?'-phone':'-desktop')+'.webp'} alt={p.title+(phone?' on mobile':' on desktop')} loading={urgent?'eager':'lazy'} width={phone?390:1440} height={phone?844:900}/>
}
function Devices({i,hero=false}:{i:number;hero?:boolean}){
  return <div className="devices" key={i}>
    <div className="laptop"><Shot i={i} urgent={hero}/></div>
    <div className="hand"><Shot i={i} phone urgent={hero}/></div>
  </div>
}
const colors=['#b6a3d3','#b9d6aa','#ff956c','#f5b7ca','#8ccfc3']
const benefits=[
  ['Set the scene','Show the menu','Fill a table'],
  ['Welcome guests','Explore roasts','Plan a visit'],
  ['Show the floor','Compare plans','Try a session'],
  ['Meet the studio','Find a stylist','Book a visit'],
  ['Take an order','Record payment','Reward a regular']
]
function Screen({i,step=0}:{i:number;step?:number}){
  return <span className="shell"><PhoneStageScreen projectIndex={i} stepIndex={step} alt={projects[i].title+' on mobile'}/></span>
}
export function Hero(){
  const [i,set]=useState(0)
  const [play,auto]=useState(false)
  const [step,change]=useState(0)
  const [frontStep,setFrontStep]=useState(0)
  const root=useRef<HTMLDivElement>(null)
  const swipe=useRef(0)
  const last=useRef(0)
  const prevEnter=useRef(0)
  const previous=useRef(i)
  useEffect(()=>{previous.current=i},[i])
  function select(n:number){
    auto(false)
    set((n+5)%5)
  }
  function toggleAuto(){
    if(play){
      auto(false)
    }else{
      set(n=>(n+1)%5)
      auto(true)
    }
  }
  useEffect(()=>{
    if(!play)return
    const timer=setInterval(()=>{if(!document.hidden)set(n=>(n+1)%5)},3600)
    return ()=>clearInterval(timer)
  },[play])
  useEffect(()=>{
    const node=root.current!
    const source=node.querySelector<HTMLElement>('.origin')!
    const landing=node.querySelector<HTMLElement>('.landing')!
    const mid=node.querySelector<HTMLElement>('.middle')!
    const fly=node.querySelector<HTMLElement>('.fly')!
    const reduce=matchMedia('(prefers-reduced-motion:reduce)')
    const clamp=(v:number)=>Math.max(0,Math.min(1,v))
    let frame=0
    function draw(){
      frame=0
      const a=source.getBoundingClientRect(), b=mid.getBoundingClientRect(), c=landing.getBoundingClientRect()
      const story=node.querySelector('.sequence')!.getBoundingClientRect()
      const height=Math.max(1,node.querySelector('.pinned')!.clientHeight)
      const p=clamp(-story.top/Math.max(1,story.height-height))
      const enter=clamp(1-story.top/height), exit=clamp((height-story.bottom)/height)
      if(prevEnter.current<=.2&&enter>.2)auto(false)
      prevEnter.current=enter
      const k=reduce.matches?0:Math.min(2,Math.floor(3*p))
      change(k)
      const nextFront=exit>=.5?0:p>=.407?2:0
      setFrontStep(nextFront)
      const active=!reduce.matches&&enter>0&&exit<1&&a.width>0&&b.width>0&&c.width>0
      node.style.setProperty('--out',String(active?1-clamp((enter-.02)*6):1))
      node.style.setProperty('--in',String(active?clamp((enter-.74)*5)*(1-clamp(exit*6)):1))
      node.style.setProperty('--titles',String(active?clamp((exit-.7)*6):1))
      node.classList.toggle('moving',active)
      node.classList.toggle('past-intro',active&&enter>.18)
      node.classList.toggle('between',active&&(enter<.74||exit>.17))
      if(!active){
        node.style.setProperty('--spread','0')
        return
      }
      const from=exit>0?b:a,to=exit>0?c:b,t=exit||enter
      const mix=(x:number,y:number)=>x+(y-x)*t
      const w=mix(from.width,to.width)
      const angle=180*(clamp((p-.24)*6)+clamp((p-.57)*6))+360*exit
      fly.style.width=w+'px'
      fly.style.transform='translate3d('+mix(from.left,to.left)+'px,'+mix(from.top,to.top)+'px,0) perspective(1100px) rotateY('+angle+'deg) rotateZ('+(-10*Math.sin(t*Math.PI))+'deg)'
      node.style.setProperty('--spread',String(Math.sin(Math.PI*exit)))
    }
    function request(){if(!frame)frame=requestAnimationFrame(draw)}
    draw()
    const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(request):null
    observer?.observe(node)
    const vv=window.visualViewport
    addEventListener('scroll',request,{passive:true})
    addEventListener('resize',request)
    vv?.addEventListener('resize',request)
    reduce.addEventListener('change',request)
    return ()=>{cancelAnimationFrame(frame);observer?.disconnect();removeEventListener('scroll',request);removeEventListener('resize',request);vv?.removeEventListener('resize',request);reduce.removeEventListener('change',request)}
  },[i])
  const p=projects[i]
  return <div className="journey" ref={root} style={{background:colors[i]}}>
    <section className="orbit" style={{background:colors[previous.current]}} aria-label="Featured projects" aria-roledescription="carousel" onKeyDown={e=>{
      if(e.key==='ArrowLeft')select(i-1)
      if(e.key==='ArrowRight')select(i+1)
    }}>
      <div className="wash" key={i} style={{background:colors[i]}}/>
      <div className="ripples"/>
      <p className="stamp">Your business. Beyond ordinary.</p>
      <div className="arc" onTouchStart={e=>swipe.current=e.touches[0].clientX} onTouchEnd={e=>{
        const delta=e.changedTouches[0].clientX-swipe.current
        if(Math.abs(delta)>40){last.current=Date.now();select(i-Math.sign(delta))}
      }}>
        {projects.map((item,j)=>{
          const k=(j-i+7)%5-2
          return <button type="button" key={item.id} className={'slot place'+(k+2)} aria-pressed={i===j} aria-label={(i===j?'Open ':'Select ')+item.title} onClick={()=>{
            if(Date.now()-last.current<350)return
            if(i===j)window.location.assign(link(i))
            else select(j)
          }}><Screen i={j}/></button>
        })}
        <div className="origin"/>
      </div>
      <div className="digits"><b>0{i+1}</b> / 05<button type="button" aria-pressed={play} onClick={toggleAuto}>{play?'Ⅱ Pause':'▷ Autoplay'}</button></div>
      <button type="button" className="round prev" aria-label="Previous project" onClick={()=>select(i-1)}><ArrowLeft/></button>
      <button type="button" className="round next" aria-label="Next project" onClick={()=>select(i+1)}><ArrowRight/></button>
      <div className="orbitText">
        <p>{names[i]} &nbsp; / &nbsp; {i===4?'Founder-built software':'Website concept'}</p>
        <h1 key={i} aria-live="polite">{p.title}</h1>
        <div className="heroActions"><a href="#contact">Start Your Project <ArrowUpRight/></a><a href="#work">Explore Our Work <ArrowDown/></a></div>
      </div>
      <p className="starting">Websites from <b>₹2,999</b></p>
    </section>
    <section className="sequence" id="inside">
      <div className="pinned">
        <div className="marks" aria-hidden="true"><span>✳</span><span>&lt;/&gt;</span><span>↗</span><span>✦</span></div>
        <div className="giant" aria-hidden="true">0{step+1}</div>
        <div className="hook"><p>Inside / {p.title}</p><h2 key={step}>{benefits[i][step]}</h2></div>
        <div className="middle"><Screen i={i} step={step}/></div>
        <div className="explain"><p key={step}>{stepStories[i][step]}</p><a href={link(i)}>Open {p.title} ↗</a></div>
      </div>
    </section>
    <div className="fly" aria-hidden="true"><Screen i={i} step={frontStep}/><span className="reverse"><PhoneStageScreen projectIndex={i} stepIndex={1} alt={p.title+' on mobile'}/></span></div>
    <section className="shelf" id="range">
      <h2>Pick a project.</h2><p>We design and develop premium websites for restaurants, cafés, gyms and salons. Explore our four concepts and founder-built software.</p>
      <div className="lineup">{projects.map((item,j)=><a key={item.id} href={link(j)} style={{background:colors[j]}}>
        <small>0{j+1} / {names[j]}</small><span className={i===j?'landing':''}><Screen i={j}/></span><strong>{item.title} ↗</strong>
      </a>)}</div>
    </section>
  </div>
}
function Sample({i}:{i:number}){
  const [tab,set]=useState(0)
  const tabs=site.industries[i].previewTabs
  return <details className="sample"><summary>Explore {names[i].toLowerCase()} features</summary>
    {tabs.map((t,n)=><button key={t.id} aria-pressed={n===tab} onClick={()=>set(n)}>{t.label}</button>)}
    <h4>{tabs[tab].heading}</h4>
    {tabs[tab].items.map(t=><p key={t.name}><strong>{t.name} · {t.meta}</strong><br/>{t.detail}</p>)}
  </details>
}
export function Work({choose}:{choose:(i:IndustryId)=>void}){
  const [filter,pick]=useState(-1)
  const [current,show]=useState(0)
  const [phone,mode]=useState(false)
  const dialog=useRef<HTMLDialogElement>(null)
  function similar(i:number){
    dialog.current?.close()
    choose(site.industries[i]?.id??'cafes')
  }
  useEffect(()=>{
    if(!('IntersectionObserver' in window)){
      document.querySelectorAll('.case').forEach(el=>el.classList.add('shown'))
      return
    }
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');observer.unobserve(e.target)}}),{rootMargin:'80px'})
    document.querySelectorAll('.case,.rise').forEach(el=>observer.observe(el))
    return ()=>observer.disconnect()
  },[filter])
  return <section id="work" tabIndex={-1}>
    <div className="wrap workTitle" id="industries"><div><p className="kicker">01 / Portfolio</p><h2 className="rise">Project <em>details.</em></h2></div>
      <div className="filters">{['All',...names].map((n,j)=><button key={n} aria-pressed={filter===j-1} onClick={()=>pick(j-1)}>{n}</button>)}</div>
    </div>
    {projects.map((p,i)=>filter!==-1&&filter!==i?null:<article key={p.id} className={'case case'+i}>
      <div className="wrap layout">
        <div className="story">
          <p className="kicker">0{i+1} &nbsp; / &nbsp; {names[i]} · {i===4?'Founder-built':'Fictional concept'}</p>
          <h3>{p.title}</h3>
          <h4>{directions[i]}</h4><p>{stories[i]}</p>
          {i<4?<Sample i={i}/>:<p>Created by {site.founder.name}. Explore the sample checkout on BrewCRM.</p>}
          <div className="actions"><a className="cta" href={link(i)}>Live demo <ArrowUpRight/></a>
          <button onClick={()=>similar(i)}>Get a Similar Website</button></div>
        </div>
        <button className="enlarge" aria-label={'View full preview of '+p.title} onClick={()=>{show(i);mode(innerWidth<600);dialog.current?.showModal()}}><Devices i={i}/><span>View full preview <i aria-hidden="true">↗</i></span></button>
      </div>
    </article>)}
    <dialog ref={dialog} aria-label="Project preview" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <div className="tools"><strong>{projects[current].title}</strong><button aria-pressed={!phone} onClick={()=>mode(false)}>Desktop</button><button aria-pressed={phone} onClick={()=>mode(true)}>Mobile</button><button aria-label="Close preview" onClick={()=>dialog.current?.close()}><X/></button></div>
      <div className={'zoom '+(phone?'narrow':'')}><Shot i={current} phone={phone}/></div>
      <div className="tools"><a href={link(current)} onClick={()=>dialog.current?.close()}>Live demo ↗</a><button onClick={()=>similar(current)}>Get a Similar Website</button></div>
    </dialog>
  </section>
}
export function Offer({choose}:{choose:(pkg:PackageId)=>void}){
  return <>
    <section id="services" className="wrap sectionSpace split"><div><p className="kicker">02 / Services</p><h2 className="rise">From first tap<br/>to <em>first visit.</em></h2></div>
    <div>{site.services.map(s=><details key={s.index}><summary>{s.title}</summary><p>{s.benefit}</p></details>)}</div></section>
    <section className="paper" id="pricing"><div className="wrap sectionSpace">
      <p className="kicker">03 / Website packages</p><h2 className="rise">One build. <em>One price.</em></h2>
      <div className="plans">{site.pricing.map(p=><div className="plan" key={p.id}>
        <h3>{p.name}</h3><p className="price">{p.priceFormatted} <small>one-time</small></p>
        <ul>{p.features.map(f=><li key={f}>{f}</li>)}</ul>
        <button className="cta" onClick={()=>choose(p.id)}>{p.ctaLabel} <ArrowUpRight/></button>
      </div>)}</div>
      <details><summary>Optional maintenance from ₹499/month</summary><p>{site.maintenance.features.join(' · ')}</p></details>
      <p className="fine">{site.pricingDisclaimer}</p><a className="under" href="#calculator">Estimate a custom project ↓</a>
    </div></section>
  </>
}
export function Studio(){
  return <section className="wrap sectionSpace split" id="faq">
    <div><p className="kicker">05 / The studio</p><h2>Direct by <em>design.</em></h2>
    <p className="bio">Work directly with {site.founder.name}, founder of Rayzr Digital and creator of BrewCRM, from the first conversation through launch.</p>
    <details><summary>How a project works</summary>{site.process.map(p=><p key={p.step}><strong>{p.step} / {p.title}</strong><br/>{p.description}</p>)}</details>
    <details><summary>Why Rayzr?</summary>{site.whyChoose.map(p=><p key={p.title}><strong>{p.title}</strong><br/>{p.description}</p>)}</details></div>
    <div><p className="kicker">Frequently asked questions</p>{site.faqs.map(f=><details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
  </section>
}
export function Footer(){
  return <footer className="bar wrap"><Logo/><span>Design Beyond Ordinary.</span><a href={buildWhatsAppUrl('Hi Rayzr Digital, I’d like to discuss a website.')!}>WhatsApp ↗</a><a href="#top">Back to top ↑</a></footer>
}
