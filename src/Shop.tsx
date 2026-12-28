import {useEffect,useRef,useState} from 'react'
import {catalog} from './catalog'
import {money} from './Demo'
const goods=catalog['earth-theory']
import './rail.css'
function Piece({i}:{i:number}){
 return <span className="thread-photo" role="img" aria-label={goods[i]?.[0]||'Styled outfit'} style={{backgroundPosition:(i%3)*50+'% '+(i>=3?100:0)+'%'}}/>
}
export default function Shop({panel,open,index,select,hide,count,name,line,accent,logo,category,back,quote}:{name:string,line:string,accent:string,logo:string,category:string,back:()=>void,quote:()=>void,panel:string,open:(s:string)=>void,index:number,select:(i:number)=>void,hide:number[],count:(n:number)=>void}){
 const [filter,F]=useState('All'),[search,Q]=useState(''),[wish,W]=useState<number[]>([]),[cart,C]=useState<Record<string,number>>({}),[discount,D]=useState(false),[note,N]=useState(''),[variant,V]=useState('M'),[angle,A]=useState(0),[news,U]=useState(false)
 const [look,styleLook]=useState(0),[adding,add]=useState<number|null>(null)
 const available=goods.map((_,i)=>i).filter(i=>!hide.includes(i))
 const qty=Object.values(cart).reduce((a,b)=>a+b,0)
 const scroll=(id:string)=>document.getElementById(id)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 const ref=useRef<HTMLDialogElement>(null)
 const product=goods[index],keys=Object.keys(cart),total=keys.reduce((v,k)=>v+cart[k]*goods[Number(k[0])][1],0)
 const list=goods.filter(([n,,c],i)=>!hide.includes(i)&&(filter==='All'||filter===c)&&n.toLowerCase().includes(search.toLowerCase()))
 function change(key:string,n:number){let next={...cart,[key]:n};if(!n)delete next[key];C(next);count(Object.values(next).reduce((a,b)=>a+b,0));if(!Object.keys(next).length)D(false)}
 function view(i:number){location.hash='/demo/earth-theory?product='+i}
 useEffect(()=>{
  function sync(){const id=new URLSearchParams(location.hash.split('?')[1]).get('product')
   if(id&&/^[0-3]$/.test(id)&&!hide.includes(+id)){select(Number(id));A(0);V('M');open('Details');document.title=goods[Number(id)][0]+' · Earth Theory demo'}
   else if(location.hash.startsWith('#/demo/earth-theory')){open('');document.title='Earth Theory · Rayzr Studio demo'}}
  sync();addEventListener('hashchange',sync);return()=>removeEventListener('hashchange',sync)
 },[])
 function close(){if(location.hash.includes('?product='))history.replaceState(null,'','#/demo/earth-theory');document.title='Earth Theory · Rayzr Studio demo';open('')}
 useEffect(()=>{N('');if(['Details','Bag','Wishlist','Checkout','Order preview','Reminder preview'].includes(panel)){ref.current?.showModal();ref.current!.scrollTop=0}else ref.current?.close()},[panel,index])
 const save=(i:number)=><button aria-pressed={wish.includes(i)} onClick={()=>W(wish.includes(i)?wish.filter(x=>x!==i):wish.concat(i))}>{wish.includes(i)?'♥ Saved':'♡ Save'}</button>
 return <div className="concept earth-theory thread" style={{'--accent':accent} as React.CSSProperties}>
 <header><button onClick={back}>← Rayzr</button><button className="thread-logo" onClick={()=>scroll('rack')}>{logo?<img src={logo} alt={name}/>:name}</button>
 <nav><button onClick={()=>scroll('selection')}>Shop</button><button onClick={()=>scroll('looks')}>Looks</button><button className="tote" onClick={()=>open('Bag')}>Bag ({qty})</button></nav></header>
 <section id="rack"><small>New Delhi &nbsp; / &nbsp; {category}</small><h1>{line}</h1>
 <div className="rack">{available.map(i=><button key={i} onClick={()=>view(i)}><Piece i={i}/><b>{goods[i][0]}</b><small>{money(goods[i][1])}</small></button>)}</div>
 <button onClick={()=>scroll('looks')}>Shop the looks ↓</button></section>
 <section id="looks">
 <div><small>02 / The lookbook</small><h2>{look?'After hours':'Studio days'}</h2>
 <div className="switch-look"><button onClick={()=>styleLook(1-look)} aria-label="Previous look">←</button> 0{look+1} / 02 <button onClick={()=>styleLook(1-look)} aria-label="Next look">→</button></div></div>
 <div key={look} className="thread-look"><Piece i={4+look}/></div>
 <div className="look-items">{[look*2,look*2+1].filter(i=>available.includes(i)).map(i=><button key={i} onClick={()=>view(i)}><Piece i={i}/>{goods[i][0]} ↗</button>)}</div></section>
 <section id="selection" tabIndex={-1}><h2>All pieces</h2>
 <div className="tabs"><input type="search" aria-label="Search products" placeholder="Search products" value={search} onChange={e=>Q(e.target.value)}/>{['All',...new Set(goods.map(p=>p[2]))].map(c=><button key={c} aria-pressed={c===filter} onClick={()=>F(c)}>{c}</button>)}<button onClick={()=>open('Wishlist')}>Wishlist ({wish.length})</button></div>
 <div className="goods">{list.map(p=>{let i=goods.indexOf(p);return <article key={i} itemScope itemType="https://schema.org/Product"><button onClick={()=>view(i)}><Piece i={i}/><strong itemProp="name">{p[0]}</strong> · {money(p[1])}</button><p itemProp="description">{p[3]}</p>{save(i)}</article>})}</div>
 {!list.length&&<p>No matches. Try another product or category.</p>}
 <details><summary>Compare kits</summary>{goods.slice(4).map(([n,p,,d])=><p key={n}>{n} · {money(p)} · {d}</p>)}</details>
 <details><summary>Launch list · Next collection</summary><button onClick={()=>U(!news)}>{news?'Subscribed in preview · Undo':'Join with shopper@example.invalid'}</button></details>
 </section><footer><button onClick={()=>open('Personalise')}>Personalise demo</button><button onClick={quote}>Get a similar site ↗</button><button onClick={()=>scroll('rack')}>Back to top ↑</button></footer>
 {adding!==null&&<div className="bag-flight" aria-hidden="true" onAnimationEnd={e=>{if(e.target===e.currentTarget){add(null);open('Bag')}}}><Piece i={adding}/><span>{name}</span></div>}
 <dialog ref={ref} aria-label={'Shop '+panel} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}><div className="sheet">
 <button className="close" onClick={close} aria-label="Close">×</button><small>{name} · Demo only</small><h3>{panel==='Details'?product[0]:panel}</h3>
 {panel==='Details'&&<>
 <button style={{overflow:'hidden',cursor:angle?'zoom-out':'zoom-in'}} aria-label={angle?'Zoom out':'Zoom in'} aria-pressed={!!angle} onClick={()=>A(1-angle)}><span className="rack-detail" style={{transform:angle?'scale(1.55)':'none'}}><Piece i={index}/></span></button>
 <p>{product[3]} · {money(product[1])}</p>
 <fieldset><legend>Size</legend>{['XS','S','M','L','XL','XXL'].map(size=><button type="button" key={size} aria-pressed={variant===size} onClick={()=>V(size)}>{size}</button>)}</fieldset>
 <button className="solid" onClick={()=>{let k=index+' '+variant;change(k,(cart[k]||0)+1);close();if(matchMedia('(prefers-reduced-motion: reduce)').matches)open('Bag');else add(index)}}>Add to bag</button>{save(index)}
 {available.length>1&&<button onClick={()=>view(available[(available.indexOf(index)+1)%available.length])}>Next piece →</button>}
 <button onClick={()=>{close();open('WhatsApp preview')}}>WhatsApp preview</button></>}
 {panel==='Wishlist'&&(wish.length?wish.map(i=><div key={i}><button onClick={()=>view(i)}>{goods[i][0]}</button>{save(i)}</div>):'Your wishlist is empty.')}
 {panel==='Bag'&&(keys.length?<>{keys.map(k=><div key={k}>{goods[+k[0]][0]} · {k.slice(2)} <button aria-label="Decrease" onClick={()=>change(k,cart[k]-1)}>−</button>{cart[k]}<button aria-label="Increase" onClick={()=>change(k,cart[k]+1)}>+</button> {money(cart[k]*goods[+k[0]][1])}</div>)}
 <form onSubmit={e=>{e.preventDefault();const ok=new FormData(e.currentTarget).get('code')?.toString().trim().toUpperCase()==='ROOT10';D(ok);N(ok?'10% applied':'Try ROOT10')}}><input name="code" placeholder="Coupon" aria-label="Coupon" required/><button>Apply</button></form>
 <p>Standard shipping included · 4–7 working days</p>
 <form onSubmit={e=>{e.preventDefault();N('Sample delivery available in 4–7 working days. No address saved.')}}><input aria-label="PIN code" name="pin" inputMode="numeric" required pattern="[1-9][0-9]{5}" placeholder="Sample PIN 700001"/><button>Check PIN</button></form>
 <button className="solid" onClick={()=>open('Checkout')}>Checkout · {money(Math.round(total*(discount?.9:1)))}</button><button onClick={()=>open('Reminder preview')}>Preview bag reminder</button></>:'Your bag is empty.')}
 {panel==='Reminder preview'&&<><p>Still deciding? Your {goods[+keys[0][0]][0]} is in your bag. No reminder sent.</p><button onClick={()=>open('Bag')}>Review bag</button></>}
 {panel==='Checkout'&&<form onSubmit={e=>{e.preventDefault();C({});count(0);D(false);open('Order preview')}}><p>Sample shopper · Kolkata 700001 · {money(Math.round(total*(discount?.9:1)))}</p><label>Simulated payment<select><option>UPI</option><option>Cash on Delivery</option></select></label><button className="solid">Simulate order</button></form>}
 {panel==='Order preview'&&<p>Demo complete. No order placed or money collected.</p>}
 <p role="status">{note}</p></div></dialog></div>
}
