// Keyboard and thumbstick use the same horizontal heading. Looking down
// never dives into the floor. The mouse-only shortcut follows the sight line.
export function stickAxes(x,y,radius){
  const distance=Math.hypot(x,y)
  const power=Math.max(0,Math.min(1,(distance/radius-.1)/.9))
  const gain=power**1.35/Math.max(1,distance)
  return [x*gain,-y*gain]
}

export function flightInput(held,axes,eye){
  const press=k=>Number(held.has(k))
  const vertical=Math.max(press('KeyE'),press('Space'))-press('KeyQ')
  const cruise=held.has('MouseFly')
  const fw=axes[1]+press('KeyW')-press('KeyS')+(cruise?Math.cos(eye.pitch):0)
  const side=axes[0]+press('KeyD')-press('KeyA')
  const up=vertical+(cruise&&!vertical?Math.sin(eye.pitch):0)
  const angle=eye.yaw,s=Math.sin(angle),c=Math.cos(angle)
  const speed=held.has('ShiftLeft')||held.has('ShiftRight')?12:4.5
  const scale=speed/Math.max(1,Math.hypot(fw,up,side))
  return [(s*fw+c*side)*scale,up*scale,(s*side-c*fw)*scale]
}

export function thumbstick(el,onChange){
  const thumb=el.querySelector('span')
  let pointer=null,x=0,y=0,radius=1
  function drag(e){
    if(pointer!==e.pointerId)return
    const dx=e.clientX-x,dy=e.clientY-y
    const k=Math.min(1,radius/Math.max(1,Math.hypot(dx,dy)))
    thumb.style.transform='translate('+dx*k+'px,'+dy*k+'px)'
    onChange(stickAxes(dx,dy,radius))
  }
  function reset(){
    pointer=null
    thumb.style.transform=''
    el.classList.remove('active')
    onChange([0,0])
  }
  el.onpointerdown=e=>{
    if(pointer!==null)return
    pointer=e.pointerId
    el.setPointerCapture(pointer)
    const r=el.getBoundingClientRect()
    x=r.left+r.width/2;y=r.top+r.height/2;radius=r.width*.34
    el.classList.add('active')
    drag(e)
  }
  el.onpointermove=drag
  el.onpointerup=el.onlostpointercapture=el.onpointercancel=e=>{if(pointer===e.pointerId)reset()}
  return reset
}
