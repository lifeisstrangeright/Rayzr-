import {useEffect,useRef,useState} from 'react'
import {catalog} from './catalog'
import {money} from './Demo'
const goods=catalog['earth-theory']
const photo=(i:number)=>'/art/item'+i+'-0.webp?v=studio'
export default function Shop({panel,open,index,select,hide,count}:{panel:string,open:(s:string)=>void,index:number,select:(i:number)=>void,hide:number[],count:(n:number)=>void}){
 const [filter,F]=useState('All'),[search,Q]=useState(''),[wish,W]=useState<number[]>([]),[cart,C]=useState<Record<string,number>>({}),[discount,D]=useState(false),[note,N]=useState(''),[variant,V]=useState('Standard'),[angle,A]=useState(0),[news,U]=useState(false)
 const ref=useRef<HTMLDialogElement>(null)
 const product=goods[index],keys=Object.keys(cart),total=keys.reduce((v,k)=>v+cart[k]*goods[Number(k[0])][1],0)
 const list=goods.filter(([n,,c],i)=>!hide.includes(i)&&(filter==='All'||filter===c)&&n.toLowerCase().includes(search.toLowerCase()))
 function change(key:string,n:number){let next={...cart,[key]:n};if(!n)delete next[key];C(next);count(Object.values(next).reduce((a,b)=>a+b,0));if(!Object.keys(next).length)D(false)}
 function view(i:number){location.hash='/demo/earth-theory?product='+i}
 useEffect(()=>{
  function sync(){const id=new URLSearchParams(location.hash.split('?')[1]).get('product')
   if(id&&/^[0-5]$/.test(id)){select(Number(id));A(0);V('Standard');open('Details');document.title=goods[Number(id)][0]+' · Earth Theory demo'}
   else if(location.hash.startsWith('#/demo/earth-theory')){open('');document.title='Earth Theory · Rayzr Studio demo'}}
  sync();addEventListener('hashchange',sync);return()=>removeEventListener('hashchange',sync)
 },[])
 function close(){if(location.hash.includes('?product='))history.replaceState(null,'','#/demo/earth-theory');document.title='Earth Theory · Rayzr Studio demo';open('')}
 useEffect(()=>{N('');if(['Details','Bag','Wishlist','Checkout','Order preview','Reminder preview'].includes(panel)){ref.current?.showModal();ref.current!.scrollTop=0}else ref.current?.close()},[panel,index])
 const save=(i:number)=><button aria-pressed={wish.includes(i)} onClick={()=>W(wish.includes(i)?wish.filter(x=>x!==i):wish.concat(i))}>{wish.includes(i)?'♥ Saved':'♡ Save'}</button>
 return <>
 <div className="tabs"><input type="search" aria-label="Search products" placeholder="Search products" value={search} onChange={e=>Q(e.target.value)}/>{['All',...new Set(goods.map(p=>p[2]))].map(c=><button key={c} aria-pressed={c===filter} onClick={()=>F(c)}>{c}</button>)}<button onClick={()=>open('Wishlist')}>Wishlist ({wish.length})</button></div>
 <div className="goods">{list.map(p=>{let i=goods.indexOf(p);return <article key={i} itemScope itemType="https://schema.org/Product"><button onClick={()=>view(i)}><img itemProp="image" src={photo(i)} loading="lazy" alt={p[0]}/><strong itemProp="name">{p[0]}</strong> · {money(p[1])}</button><p itemProp="description">{p[3]}</p>{save(i)}</article>})}</div>
 {!list.length&&<p>No matches. Try another product or category.</p>}
 <details><summary>Compare kits</summary>{goods.slice(4).map(([n,p,,d])=><p key={n}>{n} · {money(p)} · {d}</p>)}</details>
 <details><summary>Launch list · Winter collection</summary><button onClick={()=>U(!news)}>{news?'Subscribed in preview · Undo':'Join with shopper@example.invalid'}</button></details>
 <dialog ref={ref} aria-label={'Shop '+panel} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}><div className="sheet">
 <button className="close" onClick={close} aria-label="Close">×</button><small>Earth Theory · Demo only</small><h3>{panel==='Details'?product[0]:panel}</h3>
 {panel==='Details'&&<>
 <button style={{overflow:'hidden',cursor:angle?'zoom-out':'zoom-in'}} aria-label={angle?'Zoom out':'Zoom in'} aria-pressed={!!angle} onClick={()=>A(1-angle)}><img className="detail" style={{transform:angle?'scale(1.65)':'none'}} src={photo(index)} alt={product[0]}/></button>
 <p>{product[3]} · {money(product[1])}</p>
 <label>Packaging<select value={variant} onChange={e=>V(e.target.value)}><option>Standard</option><option>Gift wrap</option></select></label>
 <button className="solid" onClick={()=>{let k=index+' '+variant;change(k,(cart[k]||0)+1);open('Bag')}}>Add to bag</button>{save(index)}
 <button onClick={()=>view((index+1)%6)}>Also explore · {goods[(index+1)%6][0]} ↗</button>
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
 <p role="status">{note}</p></div></dialog></>
}
