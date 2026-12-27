import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ArrowLeft, ArrowRight, ArrowDown, Menu, X } from 'lucide-react'
import { siteConfig as site, buildWhatsAppUrl, type IndustryId, type PackageId } from './config/siteConfig'
import './studio.css'

const names = ['Restaurant','Café','Gym','Salon','Software']
const stories = [
  'Let diners see the room, browse the seasonal menu and request a table while they’re deciding where to eat.',
  'A QR menu gives guests prices, sizes and seasonal specials without a wait at the counter.',
  'Help first-time visitors compare memberships, check the weekly timetable and request a trial.',
  'Put treatment times, prices and stylist profiles together so guests can plan a visit before requesting an appointment.',
  'A café team can ring up an order, record payment and update loyalty points without switching spreadsheets.'
]
const directions = ['Candlelight and copper type','Forest green and hand-poured coffee','Industrial monochrome and acid lime','Champagne tones and sculpted arches','A working café counter']
const projects = [...site.portfolio.map(p=>({id:p.id,title:p.title})),{id:'brewcrm',title:'BrewCRM'}]
const link = (i:number)=>i===4?'https://brewcrm.online/':'#/demo/'+projects[i].id
function Logo(){
  return <a className="logo" href="#top"><img src="/mark.svg" width="38" height="32" alt=""/>Rayzr<span>Digital</span></a>
}
export function Navbar(){
  const [open,toggle]=useState(false)
  const trigger=useRef<HTMLButtonElement>(null)
  const [scrolled,update]=useState(false)
  useEffect(()=>{
    const check=()=>update(window.scrollY>innerHeight*.85)
    window.addEventListener('scroll',check,{passive:true})
    return ()=>window.removeEventListener('scroll',check)
  },[])
  return <header className="mast"  onKeyDown={e=>{if(e.key==='Escape'){toggle(false);trigger.current?.focus()}}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))toggle(false)}}>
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
export function Hero(){
  const [i,set]=useState(0)
  return <section className="cover" onPointerMove={e=>{
    if(e.pointerType!=='mouse')return
    e.currentTarget.style.setProperty('--turn',((e.clientX/innerWidth-.5)*6)+'deg')
    e.currentTarget.style.setProperty('--drift',((e.clientY/innerHeight-.5)*12)+'px')
  }}>
    <div className="wrap splash">
      <div className="lead">
        <p className="kicker"><b/>Independent web studio &nbsp; / &nbsp; India</p>
        <h1><span>YOUR BUSINESS.</span> <em>BEYOND</em> ORDINARY<span className="dot">.</span></h1>
        <p className="intro">We design and develop premium websites for restaurants, cafés, gyms and salons.</p>
        <div className="actions"><a className="cta magnet" href="#contact" onPointerMove={e=>{
          if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
          const rect=e.currentTarget.getBoundingClientRect()
          e.currentTarget.style.transform='translate('+((e.clientX-rect.left-rect.width/2)*.07)+'px,'+((e.clientY-rect.top-rect.height/2)*.12)+'px)'
        }} onPointerLeave={e=>{e.currentTarget.style.transform=''}}>Start Your Project <ArrowUpRight/></a><a href="#work">Explore Our Work <ArrowDown/></a></div>
        <p className="rate">Websites from <strong>₹2,999</strong> <span> / </span> One-time</p>
      </div>
      <div className="stage">
        <a href={link(i)} aria-label={'Open '+projects[i].title+' demo'}><Devices i={i} hero/></a>
        <div className="pager"><span aria-live="polite">0{i+1} &nbsp; / &nbsp; {projects[i].title}</span>
        <button aria-label="Previous project" onClick={()=>set((i+3)%4)}><ArrowLeft/></button><button aria-label="Next project" onClick={()=>set((i+1)%4)}><ArrowRight/></button></div>
      </div>
    </div>
  </section>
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
    <div className="wrap workTitle" id="industries"><div><p className="kicker">01 / Portfolio</p><h2 className="rise">Selected <em>work.</em></h2></div>
      <div className="filters">{['All',...names].map((n,j)=><button key={n} aria-pressed={filter===j-1} onClick={()=>pick(j-1)}>{n}</button>)}</div>
    </div>
    {projects.map((p,i)=>filter!==-1&&filter!==i?null:<article key={p.id} className={'case case'+i}>
      <div className="wrap layout">
        <div className="story">
          <p className="kicker">0{i+1} &nbsp; / &nbsp; {names[i]} · {i===4?'Founder-built':'Fictional concept'}</p>
          <h3>{p.title}</h3>
          <h4>{directions[i]}</h4><p>{stories[i]}</p>
          {i<4?<Sample i={i}/>:<p>Created by {site.founder.name}. Explore the sample checkout on BrewCRM.</p>}
          <div className="actions"><a className="cta" href={link(i)} {...(i===4?{target:'_blank',rel:'noopener noreferrer'}:{})}>{i===4?'Visit BrewCRM':'Live demo'} <ArrowUpRight/></a>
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
