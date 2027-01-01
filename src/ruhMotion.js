const clamp=n=>Math.max(0,Math.min(1,n))
const smooth=n=>clamp(n)**2*(3-2*clamp(n))
const mix=(a,b,t)=>a+(b-a)*t
const tau=Math.PI*2
const stills=['start','face','ritual','eve'].map(v=>'/art/ruh-'+v+'.webp')

// Normalized stage coordinates and widths. A petal travels on a different arc
// from its neighbours, but returning to the same scroll position restores it.
const garden=[
 [[4,71,24,-25],[102,67,31,18],[24,116,27,95],[107,76,30,15]],
 [[96,35,25,9],[62,-10,20,66],[97,43,31,25],[63,108,28,115]],
 [[25,20,5,22],[54,22,6,95],[48,45,4,145],[43,76,5,209]],
 [[65,83,6,-16],[91,32,6,47],[75,96,8,66],[79,19,5,118]],
 [[14,35,2,-54],[49,71,3,64],[35,16,4,171],[54,44,2,280]],
 [[84,72,7,129],[57,82,6,15],[58,83,7,-72],[90,60,6,-167]],
 [[93,116,21,140],[83,117,23,145],[101,94,16,181],[93,100,25,139]],
 [[37,15,3,14],[80,14,4,110],[53,36,2,201],[62,15,3,250]],
 [[24,103,12,15],[26,117,14,60],[4,69,8,100],[5,22,6,265]]
]
const mobileGarden=[
 [[3,69,38,-20],[-8,81,46,22],[2,26,32,-50],[-2,44,39,-27]],
 [[98,25,35,7],[100,64,40,15],[99,41,39,28],[100,15,34,78]],
 [[17,29,8,13],[76,59,9,46],[24,46,7,144],[80,46,8,210]],
 [[76,66,11,25],[25,63,8,98],[72,13,10,164],[29,19,7,250]],
 [[8,37,4,-64],[8,62,5,75],[14,36,5,165],[81,36,6,246]],
 [[91,72,13,132],[81,80,14,22],[86,54,9,-89],[93,77,10,-204]],
 [[110,110,45,-8],[117,120,56,30],[110,101,40,67],[113,93,53,28]],
 [[41,28,5,-25],[54,90,5,30],[27,17,6,100],[8,48,7,144]],
 [[25,104,19,21],[47,108,16,46],[5,73,10,102],[4,72,11,190]]
]

function mistEmitter(canvas){
  const ctx=canvas.getContext('2d')
  const particles=Array.from({length:1150},()=>[Math.random(),Math.random()-.5,Math.random(),Math.random()])
  return (t,s,push)=>{
    if(t<0){if(canvas.width)canvas.width=0;return}
    const scale=Math.min(2,devicePixelRatio)
    const w=3.1*s,h=2.4*s
    if(canvas.width!==Math.round(w*scale)){
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
    }
    ctx.setTransform(scale,0,0,scale,0,0)
    ctx.clearRect(0,0,w,h)
    // The fine suspended droplets catch violet shadows in the morning light.
    const expansion=1-(1-t)**4
    ctx.save()
    ctx.translate(w-1.38*s*expansion,h*.5-.3*s*expansion)
    ctx.rotate(.24)
    ctx.scale(1,.41)
    ctx.globalAlpha=smooth(t*7)*(1-smooth(t))
    const haze=ctx.createRadialGradient(0,0,0,0,0,Math.max(1,1.53*s*expansion))
    haze.addColorStop(0,'#c084d877')
    haze.addColorStop(.56,'#c8a3f24a')
    haze.addColorStop(1,'#e6c3ff00')
    ctx.fillStyle=haze
    ctx.fillRect(-w,-w,w*2,w*2)
    ctx.restore()
    for(const [delay,angle,speed,r] of particles){
      const a=clamp((t-.23*delay)*1.32)
      if(!a||a>=1)continue
      const d=(1-(1-a)**3)*(.45+.55*speed)*s*2.6
      const x=w-d,y=h/2+(angle*.67-.22)*d+s*(.05*push+.25*a*a)+.025*s*Math.sin(15*a+8*delay)
      ctx.globalAlpha=(1-a)**1.5*(.46+r*.49)
      ctx.fillStyle=r<.22?'#a97137':r<.42?'#996caa':'#fffdf5'
      ctx.beginPath();ctx.arc(x,y,Math.max(.58,s*.011*r),0,tau);ctx.fill()
    }
  }
}

export function startRuh(root,onScene,onNight){
  const started=performance.now()
  const one=name=>root.querySelector('.r-'+name)
  const panels=Array.from(root.querySelectorAll('.r-scene'))
  const flowers=Array.from(one('flora').children)
  const canvas=one('glass'),img=one('still'),hit=one('hit'),mist=mistEmitter(one('mist'))
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const compact=matchMedia('(max-aspect-ratio: 11/10) and (min-height: 520px)')
  const events=new AbortController()
  const bind=(el,k,fn,opts={})=>el.addEventListener(k,fn,{signal:events.signal,...opts})
  let live,disposed=false,raf,clock=performance.now(),width,height
  let scene=0,target=0,progress=0,travel,evening,spin,drag,swipe
  let angle=0,night=0,dark=false,userLight=false,auto,sprayTime=null,unit,first=null
  let pressing=false,quality=.78
  const request=()=>{if(!raf&&!disposed)raf=requestAnimationFrame(frame)}
  const dialog=()=>root.querySelector('dialog[open]')
  const resize=()=>{width=root.clientWidth;height=root.clientHeight;request()}
  function light(value,manual=true){
    userLight=manual
    clearTimeout(auto);dark=value;onNight(value)
    evening={start:performance.now(),from:night,to:Number(value)}
    request()
  }
  function go(to){
    if(to<0||to>3||dialog())return
    if(target===to&&(to!==0||!angle))return
    clearTimeout(auto)
    first=drag=spin=sprayTime=null
    if(target===3&&to!==3&&dark)light(false,false)
    userLight=false
    target=to
    travel={from:progress,start:performance.now(),duration:Math.min(1880,900+Math.abs(progress-to)*540),angle:angle%tau}
    if(Math.abs(travel.angle)>Math.PI)travel.angle-=Math.sign(travel.angle)*tau
    request()
  }
  function rotate(distance=tau,ms=1360){
    if(!live||travel||drag)return
    first=sprayTime=null
    spin={start:performance.now(),from:angle,by:motion.matches&&distance===tau?tau/4:distance,ms}
    request()
  }
  function spray(){
    if(target!==2)return
    if(travel){travel.start=-4000}
    angle=0;spin=drag=null
    sprayTime=performance.now()
    request()
  }

  function frame(time){
    raf=0
    const reduced=motion.matches,small=compact.matches
    const dt=time-clock
    clock=time
    const tick=(start,duration)=>reduced?1:clamp((time-start)/duration)
    const intro=first===null?0:(1-tick(first,1150))**3
    if(!intro)first=null
    if(travel){
      const t=tick(travel.start,travel.duration)
      progress=mix(travel.from,target,smooth(t))
      angle=travel.angle*(1-smooth(t))
      if(t===1){
        travel=null
        if(target===3&&!userLight&&!dark){
          if(reduced)light(true,false)
          else auto=setTimeout(()=>light(true,false),900)
        }
      }
    }
    if(spin){
      const t=tick(spin.start,spin.ms)
      angle=spin.from+spin.by*(spin.ms<=350?1-(1-t)**3:smooth(t))
      if(t===1)spin=null
    }
    if(evening){
      const t=tick(evening.start,1200)
      night=mix(evening.from,evening.to,smooth(t))
      if(t===1)evening=null
    }
    const spraying=sprayTime!=null?clamp((time-sprayTime)/(reduced?350:1580)):1
    if(spraying===1)sprayTime=null
    const push=smooth(spraying*16)*(1-smooth((spraying-.17)*8))
    const p=progress,i=Math.min(2,Math.floor(p)),q=p-i
    const between=arr=>mix(arr[i],arr[i+1],q)
    const arch=Math.sin(Math.PI*q)
    const w=width,h=height
    const x=w*between(small?[.5,.5,.51,.5]:[.5,.704,.674,.699])
    const y=h*between(small?[.46,h<650?.744:.712,.367,.316]:[.475,.498,.58,.506])-arch*h*.032
    unit=(1-.06*intro+.074*arch)*(small?
      Math.min(w*.218,h*between([.133,h<650?.086:.1,.103,.106])):
      Math.min(w*.143,h*between([h<650?.181:.19,.217,h<520?.158:.172,.211])))
    const n=Math.round(p)
    if(n!==scene){scene=n;onScene(n)}
    const vars=root.style
    vars.setProperty('--rx',x+'px');vars.setProperty('--ry',y+'px')
    vars.setProperty('--rs',unit+'px');vars.setProperty('--rn',night)
    vars.setProperty('--rp',p/3);vars.setProperty('--rm',smooth((p-2.25)*1.4))
    root.classList.toggle('is-midnight',night>.47)
    panels.forEach((panel,j)=>{
      const diff=j-p
      panel.inert=j!==n
      panel.style.opacity=1-smooth(Math.abs(diff)*2.5)
      panel.style.transform='translateY('+Math.sign(diff)*Math.min(1,Math.abs(diff)*2.6)*h*.073+'px)'
    })
    flowers.forEach((el,j)=>{
      const route=(small?mobileGarden:garden)[j]
      const at=k=>mix(route[i][k],route[i+1][k],q)
      const depth=1+.23*arch*Math.sin(j*18)-.19*intro
      const span=(small?Math.min(w,h*.59):Math.min(w,h*1.68))*.01*at(2)*depth
      const dx=w*.01*at(0)+unit*arch*Math.sin(j*2.5)*.76
      const dy=h*.01*at(1)+unit*(arch*Math.cos(j*2.5)*.85+intro*.6)
      el.style.width=span+'px'
      el.style.transform='translate3d('+dx+'px,'+dy+'px,0) translate(-50%,-50%) rotate('+(at(3)+intro*25+arch*(j<2?17:98))+'deg) rotateY('+(arch*(j<2?22:159))+'deg)'
    })
    const moving=!!(first||travel||spin||evening||sprayTime)
    if(moving&&dt>58&&dt<240)quality=Math.max(.48,quality-.035)
    if(live&&(!sprayTime||spraying<.32||pressing||evening)){
      pressing=!!sprayTime&&spraying<.32
      live.draw({s:unit,turn:between([.32,0,-.52,-.32])+tau*p+angle-.94*intro,
        roll:between([-.11,0,0,.14])+.21*Math.sin(Math.PI*p)+.14*intro,
        tilt:.115+arch*.2,lift:smooth((p-1.52)/.48)*(1-smooth((p-2)/.42)),night,glint:arch,push},
        (moving&&!(spraying>.32&&sprayTime))||drag?quality:1)
    }
    if(!live&&img.getAttribute('src')!==stills[n])img.src=stills[n]
    mist(sprayTime===null?-1:reduced?.27:spraying,unit,push)
    if(moving)request()
  }

  let wheelTime=0,wheelSum=0,blocked=false
  bind(root,'wheel',e=>{
    if(e.ctrlKey||dialog()||Math.abs(e.deltaX)>Math.abs(e.deltaY))return
    e.preventDefault()
    const now=performance.now()
    if(now-wheelTime>175){blocked=false;wheelSum=0}
    wheelTime=now
    if(blocked)return
    wheelSum+=e.deltaY*(e.deltaMode?36:1)
    if(Math.abs(wheelSum)>=26){
      const dir=Math.sign(wheelSum)
      blocked=true
      if(!travel||dir!==Math.sign(target-progress)||Math.abs(target-progress)<.15)go(target+dir)
    }
  },{passive:false})
  bind(window,'keydown',e=>{
    if(dialog()||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key===' '&&e.target.closest?.('button'))return
    const next={ArrowDown:target+1,ArrowUp:target-1,PageDown:target+1,PageUp:target-1,
      Home:0,End:3,' ':target+(e.shiftKey?-1:1)}[e.key]
    if(next!==undefined){
      e.preventDefault();if(!e.repeat)go(next)
    }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();rotate((e.key==='ArrowLeft'?-1:1)*tau/12,280)
    }
  })
  bind(root,'pointerdown',e=>{
    if(dialog()||!e.isPrimary||e.button!==0)return
    swipe={x:e.clientX,y:e.clientY,bottle:e.target===hit&&live&&!travel,id:e.pointerId}
  })
  bind(window,'pointermove',e=>{
    if(!swipe||e.pointerId!==swipe.id||!swipe.bottle||travel)return
    const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y
    if(!drag&&Math.abs(dx)>6&&Math.abs(dx)>Math.abs(dy)){
      first=sprayTime=spin=null
      drag={from:angle,time:e.timeStamp,speed:0}
      hit.setPointerCapture(e.pointerId)
    }
    if(drag){
      const next=drag.from+dx*2.45/unit
      drag.speed=(next-angle)/Math.max(8,e.timeStamp-drag.time)
      drag.time=e.timeStamp;angle=next;request()
    }
  })
  bind(window,'pointercancel',()=>{swipe=drag=null;request()})
  bind(window,'pointerup',e=>{
    if(!swipe||e.pointerId!==swipe.id)return
    const dy=e.clientY-swipe.y
    if(drag){
      const inertia=e.timeStamp-drag.time<90&&!motion.matches?drag.speed*92:0
      drag=null
      rotate(Math.max(-3,Math.min(3,inertia)),260)
    }else if(Math.abs(dy)>36&&Math.abs(dy)>Math.abs(e.clientX-swipe.x)){
      root.addEventListener('click',cancelClick,{once:true,capture:true,signal:events.signal})
      setTimeout(()=>root.removeEventListener('click',cancelClick,true),280)
      go(target-Math.sign(dy))
    }
    swipe=null
  })
  function cancelClick(e){e.preventDefault();e.stopImmediatePropagation()}
  function fallback(){
    img.src=stills[scene];root.classList.remove('r-live');live?.dispose();live=null
  }
  bind(canvas,'webglcontextlost',fallback)
  bind(window,'resize',resize);bind(motion,'change',request)
  resize()
  Promise.all([import('./ruhGlass'),document.fonts.load('500 78px RuhDisplay'),document.fonts.load('600 30px RuhText')])
    .then(async([module])=>{
      if(disposed)return
      const renderer=await module.createFlacon(canvas)
      if(!renderer)return
      if(disposed){renderer.dispose();return}
      live=renderer
      if(!progress&&!travel&&!motion.matches&&performance.now()-started<1700)first=performance.now()
      root.classList.add('r-live')
      request()
    }).catch(fallback)
  return {go,spin:()=>rotate(),spray,light,dispose(){
    disposed=true;events.abort();clearTimeout(auto);cancelAnimationFrame(raf);live?.dispose()
  }}
}
