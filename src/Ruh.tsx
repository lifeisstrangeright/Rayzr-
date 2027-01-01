import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowLeft, Rotate3D, Menu, Minus, Plus, ShoppingBag, Sun, Moon, X, SprayCan } from 'lucide-react'
import { startRuh } from './ruhMotion'
import './ruh.css'

const chapters=['Bottle','Notes','Ritual','Twilight']
const notes=[
  ['01','Bergamot','Opening','A twist of bitter rind, bright with the green scent of crushed leaves.'],
  ['02','Mogra','Heart','Indian jasmine, picked just as the buds unfold in the evening air.'],
  ['03','Sandalwood','Base','Creamy, softly spiced wood settles close to the skin.'],
  ['04','Ambrette','Trail','A delicate seed musk leaves a warm trace on the collar.']
]
const price=(n:number)=>'₹'+(n*3800).toLocaleString('en-IN')

function Rosette(){
  return <svg viewBox="-80 -80 160 160" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="4">
    {Array.from({length:12},(_,i)=><ellipse key={i} rx="16" ry="39" cy="-36" transform={'rotate('+30*i+')'}/>)}
  </svg>
}

export default function Ruh({back,quote}:{back:()=>void;quote:()=>void}){
  const root=useRef<HTMLElement>(null)
  const stage=useRef<ReturnType<typeof startRuh>>(null)
  const bag=useRef<HTMLDialogElement>(null)
  const menu=useRef<HTMLDialogElement>(null)
  const [page,show]=useState(0)
  const [note,open]=useState(1)
  const [night,update]=useState(false)
  const [qty,setQty]=useState(0)
  const [preview,setPreview]=useState(false)

  useLayoutEffect(()=>{
    const controller=startRuh(root.current,show,update)
    stage.current=controller
    return ()=>{ controller.dispose();stage.current=null }
  },[])

  function go(n:number){
    menu.current?.close()
    stage.current?.go(n)
  }
  function viewBag(add=false){
    if(add)setQty(q=>q+1)
    setPreview(false)
    bag.current?.showModal()
  }
  const addButton=<button className="r-action" onClick={()=>viewBag(true)}>Add to bag <i/>{price(1)}</button>
  const nav=chapters.map((name,i)=><button key={name} onClick={()=>go(i)} aria-current={page===i?'step':undefined}>{name}</button>)

  return <main ref={root} className="ruh" aria-label="Raat by Rūh, perfume collection" data-scene={page}>
    <div className="r-sky" aria-hidden="true"/>
    <div className="r-shadow" aria-hidden="true"/>
    <div className="r-luna" aria-hidden="true"><div/><i/><b/></div>
    <div className="r-flora" aria-hidden="true">
      {['bloom','sprig','curl','petal','petal','curl','bloom','petal','curl'].map((v,i)=><i key={i} className={v}/>)}
    </div>
    <section className="r-scene r-intro" aria-label="The bottle">
      <h1 aria-label="Raat"><span aria-hidden="true">Ra</span><span aria-hidden="true">at</span></h1>
      <div className="r-sub"><strong>Indian jasmine</strong><em>after dark</em></div>
      <div className="r-buy"><p className="r-label">Eau de parfum &nbsp; · &nbsp; 50 ml</p>{addButton}</div>
    </section>
    <section className="r-scene r-notes" aria-label="Fragrance notes">
      <div className="r-copy">
        <p className="r-label">02 &nbsp; / &nbsp; Composition</p>
        <h2>The <em>notes.</em></h2>
        <div className="r-list">
          {notes.map(([num,name,part,description],i)=><div key={name}>
            <button aria-expanded={note===i} aria-controls={'r-note-'+i} onClick={()=>open(note===i?-1:i)}>
              <small>{num}</small>{name}<small>{part}</small>{note===i?<Minus size={16}/>:<Plus size={16}/>}
            </button>
            <p id={'r-note-'+i} hidden={note!==i}>{description}</p>
          </div>)}
        </div>
      </div>
    </section>
    <section className="r-scene r-ritual" aria-label="How to wear">
      <div className="r-copy">
        <p className="r-label">03 &nbsp; / &nbsp; The ritual</p>
        <h2>A veil of<br/><em>jasmine.</em></h2>
        <p className="r-body">Mist once at the wrists and once at the neck. Let the fragrance settle without rubbing.</p>
        <button className="r-action" onClick={()=>stage.current?.spray()}><SprayCan size={17}/>Spray Raat</button>
      </div>
    </section>
    <section className="r-scene r-dusk" aria-label="Raat in two lights">
      <div className="r-copy">
        <p className="r-label">04 &nbsp; / &nbsp; Twilight</p>
        <h2>{night?'Under the':'In the'}<br/><em>{night?'moon.':'sun.'}</em></h2>
        <p className="r-body">{night?'Mogra opens in the cool air. Sandalwood lingers long after the petals close.':'In the morning light, bright bergamot lifts the softer notes of jasmine.'}</p>
        <div className="r-switch" role="group" aria-label="Lighting">
          <button aria-pressed={!night} onClick={()=>stage.current?.light(false)}><Sun size={16}/>Day</button>
          <button aria-pressed={night} onClick={()=>stage.current?.light(true)}><Moon size={16}/>Night</button>
        </div>
        {addButton}
      </div>
    </section>
    <img className="r-vessel r-still" alt="" src="/art/ruh-start.webp" fetchPriority="high"/>
    <canvas className="r-vessel r-glass" aria-hidden="true"/>
    <canvas className="r-mist" aria-hidden="true"/>
    <div className="r-hit" aria-hidden="true"/>
    <header className="r-head">
      <div><button className="r-menu" aria-label="Open navigation" onClick={()=>menu.current?.showModal()}><Menu size={23}/></button>
      <button className="r-back" onClick={back} aria-label="Back to Rayzr Digital" title="Back to Rayzr Digital"><ArrowLeft size={19}/></button>
      <nav aria-label="Fragrance chapters">{nav}</nav></div>
      <button className="r-brand" aria-label="Rūh home" onClick={()=>go(0)}><Rosette/>RŪH</button>
      <div className="r-tools">
        <button className="r-light" aria-label={night?'Switch to daylight':'Switch to moonlight'} onClick={()=>stage.current?.light(!night)}>{night?<Sun size={19}/>:<Moon size={19}/>}<span>{night?'Daylight':'Moonlight'}</span></button>
        <button onClick={()=>viewBag()} aria-label={'Open bag, '+qty+' items'}><ShoppingBag size={18}/><span>Bag</span> ({qty})</button>
      </div>
    </header>
    <footer className="r-foot">
      <button className="r-next" onClick={()=>go((page+1)%4)}><i>{page===3?<ArrowUp/>:<ArrowDown/>}</i><span>{['Scroll to discover','The ritual','Twilight','Start again'][page]}</span></button>
      <div className="r-track" aria-live="polite"><span className="sr-only">{chapters[page]}, chapter </span>0{page+1}<i/>04</div>
      <button className="r-spin" aria-label="Rotate bottle" onClick={()=>stage.current?.spin()}><Rotate3D size={22}/><span>Rotate</span> 360°</button>
    </footer>
    <dialog ref={menu} className="r-dialog" aria-label="Navigation">
      <button className="r-close" aria-label="Close navigation" onClick={()=>menu.current?.close()}><X/></button>
      <p className="r-label">Rūh &nbsp; / &nbsp; Raat</p><nav>{nav}</nav>
      <button className="r-link" onClick={back}>Back to Rayzr Digital</button>
    </dialog>
    <dialog ref={bag} className="r-dialog" aria-labelledby="r-bag-title">
      <button className="r-close" aria-label="Close bag" onClick={()=>bag.current?.close()}><X/></button>
      <h2 id="r-bag-title">{preview&&qty?'Order preview':'Your bag'}</h2>
      {qty>0?<><div className="r-item"><img alt="" src="/art/ruh-face.webp" loading="lazy"/><div><strong>Raat</strong><p>Eau de parfum · 50 ml</p>
      <div className="r-count"><button aria-label="Decrease quantity" onClick={()=>setQty(q=>q-1)}><Minus size={16}/></button>{qty}
        <button aria-label="Increase quantity" onClick={()=>setQty(q=>q+1)}><Plus size={16}/></button>
        <button className="r-link" onClick={()=>setQty(0)}>Remove</button></div></div></div>
        <p className="r-total" aria-live="polite">Subtotal <strong>{price(qty)}</strong></p>
        {!preview&&<button className="r-action" onClick={()=>setPreview(true)}>Preview checkout</button>}
        <p>Demo store. No order or payment will be processed.</p>
        {preview&&<button className="r-link" onClick={quote}>Get a site like this from Rayzr</button>}
      </>:<p>Your bag is empty.</p>}
      <button className="r-link" onClick={()=>bag.current?.close()}>Return to Raat</button>
    </dialog>
  </main>
}
