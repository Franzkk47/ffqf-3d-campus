import stills from './stills.json'
import {flightInput,thumbstick} from './pilot'
import {lowerLevel} from './approaches'
import {campus} from './render'
const $=q=>document.querySelector(q),body=document.body,canvas=$('#view')
const glyph={
  flight:'<path d="M2 8h6m8 0h6M5 8v4l4 1m10-5v4l-4 1M9 16l-2 3m8-3 2 3"/><rect x="8" y="10.5" width="8" height="5" rx="2"/><path d="M12 13h.01M1.5 5.5h7m7 0h7"/>',
  location:'<path d="M20 10c0 5.2-8 12-8 12S4 15.2 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.75"/>',
  more:'<path stroke-width="3.3" d="M5 12h.01M12 12h.01M19 12h.01"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
  play:'<path d="m7 4 12 8-12 8Z" fill="currentColor"/>',
  down:'<path d="m6 9 6 6 6-6"/>',up:'<path d="m6 15 6-6 6 6"/>',
  map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16"/>',
  spring:Array.from({length:5},(_,i)=>'<path transform="rotate('+i*72+' 12 12)" fill="currentColor" fill-opacity=".16" stroke-width="1.2" d="M12 11.4C9.2 9.7 7.1 5 10.5 2L12 3.4 13.5 2c3.4 3 1.3 7.7-1.5 9.4Z"/>').join('')+'<circle cx="12" cy="12" r="1.8" fill="currentColor"/>',
  summer:'<path d="M20 3C3 3 1 11 6 17s17 2 14-14ZM3 21 15 9m-5 5v-4"/>',
  autumn:'<path d="m12 2 3 7 5-3-1 6 3 2-9 4-1 4-1-4-9-4 3-2-1-6 5 3Zm0 10v6"/>',
  winter:'<path d="M12 2v20M4 7l16 10M4 17 20 7M9 4l3 3 3-3M9 20l3-3 3 3M4 11l4-1-1-4m10 12-1-4 4-1M4 13l4 1-1 4M17 6l-1 4 4 1"/>',
  sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  night:'<path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/><path d="M17 2v6m-3-3h6"/>',
  save:'<path d="M4 7h3l2-3h6l2 3h3q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2Z"/><circle cx="12" cy="13" r="4.1"/>',
  hide:'<path d="M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4"/>',
  restore:'<path d="M8 3v5H3m13-5v5h5M3 16h5v5m8 0v-5h5"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
  spin:'<path d="M18 8a10 5 0 1 1-12 0M9 5l-4 3 4 2M12 4v8"/>',
  pause:'<path stroke-width="3" d="M8 5v14M16 5v14"/>',
  reset:'<path d="M4 5v5h5M4 10a8 8 0 1 1 .6 6"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  home:'<path d="m2 8 10-5 10 5-10 5zm0 4 10 5 10-5M2 16l10 5 10-5"/>',
  dusk:'<path d="M2 14h20M4 18h12m-8 3h11M6 14a6 6 0 1 1 12 0M4 5h4m7 2h6"/>',
  back:'<path d="m15 6-6 6 6 6"/>'
}
const icon=name=>'<svg aria-hidden="true" class="'+(name==='up'?'caret':'')+'" viewBox="0 0 24 24">'+glyph[name]+'</svg>'
for(const name of ['plus','minus','spin','save','restore','close','more'])$('#'+name).innerHTML=icon(name)
for(const id of ['atlasClose','mapClose'])$('#'+id).innerHTML=icon('close')
for(const [id,key,label,k] of [
  ['fly','flight','飞行'],['above','home','鸟瞰'],['atlasMap','map','地图'],['tour','play','四季漫游'],
  ['openMap','map','校园地图','M'],['reset','home','校园全景','R'],['hide','hide','隐藏界面','H'],
  ['eye','reset','回到原位'],['about','info','操作说明','?']
])$('#'+id).innerHTML=icon(key)+label+(k?'<small>'+k+'</small>':'')
const rad=Math.PI/180,clamp=(q,a,b)=>Math.max(a,Math.min(b,q))
const places=[
  ['home','全景',-52,0,43,36,34,393,570],
  ['gate','南门',21,5.2,114,27,34,66,115],
  ['books','图书馆',15.2,13.2,32,-26,25,60,94],
  ['hall','礼堂',17,7,-39,-57,34,65,102],
  ['court','内院',-15,5.5,53,28,46,57,88],
  ['field','运动场',-169,3.4,14,53,43,196,291],
  ['west','西食堂',-91,6,-14,53,26,48,80],
  ['east','东食堂',93,6,-10,136,29,47,81],
  ['gym','体育馆',-171,4,153,27,42,99,149]
]
// Camera presets are grouped in the same order as the gallery thumbnails.
const points=[
  [['东西花径',[-78.4,1.88,.09],89,9,61],['宿舍花树',[-24.9,3.1,55.1],81,8,65],['树下看桂花',[-41.1,1.72,1.22],116,12,56]],
  [['校门前',[23.5,1.83,151.65],0,4,39],['南门向内',[6.49,1.83,113],-11,10,50],['校训墙',[11.38,2.06,119.13],56,2.7,48],['行政楼天台',[33.6,14.42,80.51],6,-5.5,46],['西南转角',[-111.64,1.84,108.8],73,10,48],['四楼上天台',[-4.8,14.42,88.83],90,-6,76]],
  [['图书馆正面',[19,12.8,72.2],0,-2,63],['楼梯交汇处',[9.32,8.78,6.41],33,-29,65]],
  [['礼堂外墙',[-3.69,3.55,-32.85],82,16,77],['礼堂前廊',[19,4.6,3.1],0,11,62],['南侧下沉广场',[17.72,lowerLevel+1.64,-14.35],173,13,69],['北侧入口',[20.56,4.92,-84.85],-174,-20,67],['礼堂下方',[17.93,lowerLevel+1.72,-18.74],166,9,72]],
  [['池边远眺',[-11.6,12.28,85.17],13.7,-8,61],['屋顶远望',[-53,16.02,-84],133,-5,47],['教学楼外廊',[-21,4.3,79],-99,16,45],['宿舍转梯',[36.4,3.05,41.43],58,12,68],['西南楼梯间',[-72.03,3.16,75.1],-118,17,68],
    ['二楼横廊',[-88.85,6.00,25.94],-90,0,72],['二楼看操场',[-98.47,6.00,28.2],-159,1,74]],
  [['西侧看台',[-220.6,3.61,61],60,0,48],['主席台',[-170.5,3.46,27.5],-90,1,24],['跑道望教学楼',[-145,1.75,44],88,8,32],['北弯道旗台',[-188,12.4,-43],35,-14,54],['北侧篮球场',[-164,49,-48],-9,-51,58],['西南楼远眺',[-151.82,2.17,86.54],53,10,47],['弯道看教学楼',[-197,9.8,88],56,-7,48]],
  [['沿路向北',[-80.98,1.79,.18],-14,4,59],['西侧架空层',[-114,2.18,-1],80,10,54],['梯段与外廊',[-86.02,6.08,1.18],158,8,83],['日常楼梯',[-72.4,2.12,5.79],-78,20,65]],
  [['桥下望内院',[114.3,1.8,-2],-84,13,61],['三楼连廊',[97.5,10.04,2.5],-17,0,67]],
  [['馆南球场',[-138,9.3,181],-67,-5,51],['体育馆南面',[-184,2.37,185],15,10,50]]
]
const seasons=[['spring','春'],['summer','夏'],['autumn','秋'],['winter','冬']]
const times=[['sun','晴昼'],['dusk','晚霞'],['night','入夜']]
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
function group(id,entries,change){
  const root=$('#'+id)
  entries.forEach(([key,name],i)=>{
    const b=document.createElement('button')
    b.id=key;b.title=name;b.setAttribute('aria-label',name);b.setAttribute('aria-pressed',String(i===0))
    b.innerHTML=icon(key)+'<span>'+name+'</span>';b.onclick=()=>change(i)
    root.appendChild(b)
  })
  return i=>Array.from(root.children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j?'true':'false'))
}
function run(){
  const touch=matchMedia('(pointer:coarse)').matches
  const compact=touch||navigator.deviceMemory<=4
  const world=campus(canvas,compact)
  let w=innerWidth,h=innerHeight,dpr
  const fit=(i)=>{
    const [,,x,y,z,a,e,cover,width]=places[i]
    const tall=w<620&&w/h<1
    let span=i===0?Math.max(cover,width*h/w):Math.max(cover,width*.83*h/w)
    if(i===0 && !tall && w/h>1.66)span=386
    if(tall&&i>0)span=Math.min(span,cover*1.7)
    if(i===0&&tall){
      // A lengthwise view makes better use of a portrait display.
      span=Math.max(450,422*h/w)
      return {x,y:-span*.025,z,az:84*rad,el:56*rad,span}
    }
    const el=e*rad
    return {x,y:y-(i===0?span*(tall?.024:.022)/Math.cos(el):span*.023/Math.cos(el)),z,az:a*rad,el,span}
  }
  let active=0,state=fit(0),target={...state},selected=true,frame=0,smooth=null,prev=0,delay,spin=false
  let eye=null,point=0,season=0,time=0,free=false,chartReady=false
  const held=new Set(),velocity=[0,0,0],map=$('#mapDialog'),chart=$('#chart')
  const touches=new Map()
  let axes=[0,0],resume=null,origin=null,previousTap=null
  const copyEye=e=>({...e,pos:[...e.pos]})
  const resetStick=thumbstick($('#stick'),value=>{
    if(!axes.some(Boolean)&&!held.size)prev=0
    axes=value
    if(value.some(Boolean))adjust()
  })
  function stop(){
    held.clear();velocity.fill(0);resetStick();touches.clear();previousTap=null
    for(const el of document.querySelectorAll('[data-move]'))el.classList.remove('down')
  }
  const clearTrip=()=>{stop();free=false}
  const veil=$('#veil'),ctx=veil.getContext('2d')
  let dissolve=null,windStart=-Infinity
  // WebGL's default back buffer is discarded. Copy the outgoing view during
  // the same paint, then let the compositor fade it without a second 3D pass.
  function transition(kind='scene'){
    dissolve?.cancel()
    if(reduce.matches||!canvas.width){veil.width=veil.height=1;return}
    const ratio=Math.min(1,1440/Math.max(canvas.width,canvas.height))
    veil.width=Math.round(canvas.width*ratio);veil.height=Math.round(canvas.height*ratio)
    world.draw(state,eye,petalTime())
    ctx.drawImage(canvas,0,0,veil.width,veil.height)
    const scale=kind==='down'?1.22:1
    dissolve=veil.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale('+scale+')'}],
      {duration:kind==='tour'?950:kind==='scene'?460:560,easing:'cubic-bezier(.42,0,.25,1)'})
    dissolve.onfinish=()=>{veil.width=veil.height=1;dissolve=null}
  }
  function flyLabel(){
    $('#fly').title=eye?'飞行中':resume?'继续上一次飞行 (F)':'从画面中心起飞 (F)'
    $('#locator').hidden=!resume
    $('#above').title=eye?'从上方看当前位置 (F)':'鸟瞰中'
    $('#fly').setAttribute('aria-pressed',String(!!eye))
    $('#above').setAttribute('aria-pressed',String(!eye))
  }
  function forget(){
    if(resume){resume=null;flyLabel()}
  }
  function sync(){
    body.dataset.air=eye?'yes':'no'
    body.dataset.free=free?'yes':'no'
    const label=eye?(free?'自由飞行':points[active][point][0]):selected?places[active][1]:'当前位置'
    $('#location').innerHTML=icon('location')+'<span>'+label+'</span>'+icon('up')
    $('#eye').hidden=!eye
    flyLabel()
  }
  function depart(){
    if(free)return
    free=true;selected=false
    sync()
  }
  function launch(x,z,height=5,yaw=-state.az){
    transition('down');spinning(false);smooth=null;clearTrip()
    eye={pos:world.space.launch(x,z,height),yaw,pitch:height>10?-.58:-.16,fov:stationFov(60,false),fromMap:true}
    resume=null;origin=copyEye(eye);depart();schedule()
  }
  function returnAbove(){
    if(!eye)return
    const [x,y,z]=eye.pos,az=-eye.yaw
    const saved={eye:copyEye(eye),free,origin}
    transition('up')
    spinning(false);smooth=null;selected=false;station(false)
    resume=saved;flyLabel()
    state={x,y:0,z,az,el:55*rad,span:Math.max(94,78*h/w,y*2.4)}
    const dest={...state}
    state.span*=.72
    glide(dest,640)
  }
  function fly(){
    if(eye)return returnAbove()
    if(resume){
      transition('down')
      const saved=resume
      resume=null
      spinning(false);smooth=null
      station(true)
      origin=saved.origin;eye=saved.eye
      if(saved.free)depart()
      schedule();return
    }
    launch(state.x,state.z,clamp(state.span*.125,5,56))
  }
  $('#fly').onclick=()=>{if(!eye)fly();canvas.focus({preventScroll:true})}
  $('#above').onclick=()=>{returnAbove();canvas.focus({preventScroll:true})}
  function mapToggle(){
    stop()
    if(map.open){map.close();return}
    spinning(false);smooth=null
    if(!chartReady){world.chart(chart);chartReady=true}
    updateMarker();draw();map.showModal()
  }
  map.onclose=()=>canvas.focus({preventScroll:true})
  $('#atlasMap').onclick=$('#openMap').onclick=$('#mapClose').onclick=mapToggle
  map.onclick=e=>{if(e.target===map)map.close()}
  chart.onclick=e=>{
    const r=chart.getBoundingClientRect()
    const x=-262+(e.clientX-r.left)/r.width*420,z=-167+(e.clientY-r.top)/r.height*420
    map.close();launch(x,z,6,eye?.yaw??-state.az)
  }
  const pin=$('#pin')
  function updateMarker(){
    const [x,y,z]=eye?eye.pos:[state.x,state.y,state.z]
    pin.style.left=(x+262)/4.2+'%';pin.style.top=(z+167)/4.2+'%'
    pin.style.transform='translate(-50%,-50%) rotate('+(eye?eye.yaw:-state.az)+'rad)'
    $('#alt').hidden=!eye
    if(eye){
      const label='高度 '+y.toFixed(1)+' m'
      if($('#alt').textContent!==label)$('#alt').textContent=label
    }
  }
  function stationFov(fov,gate=active===1&&point===0) {
    const vertical=fov*Math.max(1,Math.min(1.52,h/w*.84))
    // Keep the whole name stone in frame on narrow phones, even after rotation.
    if(gate)
      return Math.min(101,Math.max(fov,2*Math.atan(.484*h/w)/rad))
    return Math.min(91,vertical)
  }
  function station(on) {
    clearTrip();eye=null;resume=null
    if(on){
      const [,pos,yaw,pitch,fov]=points[active][point]
      eye={pos:[...pos],yaw:yaw*rad,pitch:pitch*rad,fov:stationFov(fov)}
      origin=copyEye(eye)
    }
    sync()
  }
  function visit(area,index) {
    spinning(false);smooth=null;active=area;point=index;selected=true
    state=fit(active);target={...state}
    station(true);breeze();schedule()
  }
  $('#eye').onclick=()=>{
    if(!eye)return
    transition()
    const start=origin
    visit(active,point)
    eye=copyEye(start);origin=start
    if(start.fromMap)depart()
  }
  const msg=text=>{
    const m=$('#msg');m.innerText=text;m.style.opacity=1
    clearTimeout(delay);delay=setTimeout(()=>m.style.opacity=0,2300)
  }
  function draw(){
    if(map.open)updateMarker()
    world.draw(state,eye,petalTime())
    $('#arrow').style.transform='rotate('+(eye?-eye.yaw:state.az)+'rad)'

  }
  function petalTime(){
    const elapsed=(performance.now()-windStart)*.001
    return !reduce.matches&&season===0&&eye&&elapsed<8?elapsed:null
  }
  function breeze(){
    windStart=!reduce.matches&&season===0&&active===0&&point===0&&eye?performance.now():-Infinity
    resumeParticles()
  }
  let particleFrame=0,lastParticle=0
  function particles(t){
    particleFrame=0
    if(document.hidden||map.open||$('#info').open)return
    if(reduce.matches){windStart=-Infinity;draw();return}
    const elapsed=petalTime()
    if(season!==3&&elapsed===null){
      if(Number.isFinite(windStart)){windStart=-Infinity;draw()}
      return
    }
    if(!frame&&t-lastParticle>=1000/30-1){world.fall(elapsed??0);lastParticle=t}
    particleFrame=requestAnimationFrame(particles)
  }
  function resumeParticles(){
    if(!particleFrame&&(season===3||Number.isFinite(windStart)))particleFrame=requestAnimationFrame(particles)
  }
  map.addEventListener('close',resumeParticles)
  $('#info').addEventListener('close',resumeParticles)
  document.addEventListener('visibilitychange',resumeParticles)
  reduce.addEventListener('change',()=>{if(reduce.matches)dissolve?.finish();resumeParticles()})
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(tick)}
  function move(dt){
    const input=flightInput(held,axes,eye||{yaw:-state.az,pitch:0})
    const factor=eye?1:state.span/9
    const braking=!input.some(Boolean)
    const gain=reduce.matches?1:1-Math.exp(-dt/(braking?24:64))
    const delta=velocity.map((v,i)=>{
      velocity[i]=v+(input[i]*factor-v)*gain
      if(Math.abs(velocity[i])<.012)velocity[i]=0
      return velocity[i]*dt*.001
    })
    if(eye){
      depart()
      world.space.move(eye.pos,...delta)
    }
    else{
      state.x=clamp(state.x+delta[0],-248,144)
      state.z=clamp(state.z+delta[2],-135,221)
      target={...state}
    }
  }
  const driving=()=>axes.some(Boolean)||velocity.some(Boolean)||[...held].some(k=>!k.startsWith('Shift'))
  function tick(t){
    frame=0
    const dt=Math.min(60,t-(prev||t-16))
    prev=t
    if(smooth){
      const k=clamp((t-smooth.time)/smooth.length,0,1)
      const u=k*k*(3-2*k)
      for(const key in state)state[key]=key==='span'?
        smooth.start.span*(target.span/smooth.start.span)**u:
        smooth.start[key]*(1-u)+target[key]*u
      if(k>=1)smooth=null
    }
    if(touring)advanceTour(t)
    if(driving())move(dt)
    if(spin){if(eye)eye.yaw+=dt*.00011;else{state.az+=dt*.000094;target.az=state.az}}
    draw()
    if(spin||smooth||driving()||(touring&&!reduce.matches))schedule()
    else if(touring){
      clearTimeout(tourTimer)
      tourTimer=setTimeout(schedule,Math.max(0,shotAt+5300-performance.now()))
    }
  }
  function spinning(flag) {
    if(flag)stop()
    spin=flag
    $('#spin').setAttribute('aria-pressed',flag?'true':'false')
    $('#spin').innerHTML=icon(flag?'pause':'spin')
    $('#spin').title=flag?'暂停环绕 (O)':'环绕浏览 (O)'
    if(flag){forget();smooth=null;target={...state};selected=false;sync();schedule()}
  }
  function glide(dest,ms=620){
    const delta=dest.az-state.az
    target={...dest,az:state.az+Math.atan2(Math.sin(delta),Math.cos(delta))}
    smooth={start:{...state},time:performance.now(),length:reduce.matches?1:ms}
    schedule()
  }
  function go(i){
    const fromFlight=!!eye
    if(fromFlight)transition('up')
    spinning(false);active=i;point=0;selected=true;station(false)
    const dest=fit(i)
    if(fromFlight)state={...dest,span:dest.span*.82}
    glide(dest,fromFlight?640:850)
  }
  function updateLight(){
    body.dataset.time=time;body.dataset.season=season
    $('#weather').innerHTML='<span class="emblem">'+icon(seasons[season][0])+'</span>'+seasons[season][1]+'日<i></i>'+times[time][1]+icon('down')
    chartReady=false
    world.light(time,season);schedule();resumeParticles()
  }
  const tint=group('times',times,i=>{
    if(i!==time){transition();tint(i);time=i;updateLight()}
  })
  const plants=group('seasons',seasons,i=>{
    if(i!==season){transition();plants(i);season=i;updateLight();if(!free)breeze()}
  })
  for(const [i,key] of ['spring','summer','autumn','winter'].entries()){
    $('#'+key).title=['春 · 花径樱开','夏 · 晴空浓荫','秋 · 桂花与红叶','冬 · 疏枝薄雪'][i]
  }
  const atlas=$('#atlas'),tiles=$('#tiles'),location=$('#location')
  let panel=null
  function closePanel(focus=false){
    if(!panel)return
    const trigger=panel
    $('#'+trigger.getAttribute('aria-controls')).hidden=true
    trigger.setAttribute('aria-expanded','false')
    panel=null
    if(focus)trigger.focus({preventScroll:true})
  }
  function showPlaces(area=null){
    const root=area===null
    const labels=root?places.map((v,i)=>i?v[1]:'花径'):[area?'区域鸟瞰':'校园全景',...points[area].map(v=>v[0])]
    $('#atlasLabel').hidden=!root
    $('#atlasBack').hidden=root
    if(!root)$('#atlasBack').innerHTML=icon('back')+(area?places[area][1]:'花径')
    tiles.replaceChildren()
    labels.forEach((label,i)=>{
      const b=document.createElement('button'),img=new Image()
      const cover=[1,2,1,2,1,0,1,1,2]
      img.src=root?stills[i][cover[i]]:stills[area][i]
      img.alt=''
      b.append(img,label)
      if(label.length>=6)b.className='long'
      if(root?i===active&&!free:area===active&&(eye?!free&&i===point+1:selected&&i===0))b.setAttribute('aria-current','true')
      b.onclick=ev=>{
        if(root){
          showPlaces(i)
          if(!ev.detail)tiles.firstChild.focus()
        }else{
          closePanel()
          if(i===0)go(area)
          else{transition();visit(area,i-1)}
          canvas.focus({preventScroll:true})
        }
      }
      tiles.append(b)
    })
    atlas.scrollTop=0
  }
  $('#atlasBack').onclick=e=>{showPlaces();if(!e.detail)tiles.firstChild.focus()}
  $('#atlasClose').onclick=()=>closePanel(true)
  for(const trigger of document.querySelectorAll('[aria-controls]')){
    trigger.onclick=e=>{
      if(panel===trigger)return closePanel()
      stop();closePanel()
      const sheet=$('#'+trigger.getAttribute('aria-controls'))
      panel=trigger
      trigger.setAttribute('aria-expanded','true')
      sheet.hidden=false
      if(trigger===location)showPlaces()
      if(!e.detail)sheet.querySelector('button:not([hidden])')?.focus()
    }
  }
  document.addEventListener('focusin',e=>{
    if(panel&&!e.target.closest('.sheet,[aria-controls]'))closePanel()
  })
  document.addEventListener('pointerdown',e=>{
    if(panel&&!e.target.closest('.sheet,[aria-controls]'))closePanel()
  },true)
  for(const el of document.querySelectorAll('#morePanel button:not(#plus,#minus),#tour,#atlasMap'))
    el.addEventListener('click',()=>closePanel(),true)

  // Each shot starts on an existing camera. Only the viewing angle changes,
  // so the path never clips through a wall. Interaction takes over in place.
  const reel=[
    [0,0,0,0,1],[4,0,0,0,-1],[1,3,1,0,1],[5,2,1,0,-1],
    [4,6,1,1,1],[0,2,2,0,1],[5,6,2,1,-1],[5,3,3,0,1],
    [4,2,3,2,-1],[0,0,0,0,1]
  ]
  let touring=false,shot=0,shotAt=0,tourTimer
  function startShot(t){
    const [area,index,part,hour]=reel[shot]
    transition('tour')
    visit(area,index);season=part;time=hour
    plants(season);tint(time);updateLight();breeze();shotAt=t
  }
  function showUI(visible){
    document.querySelectorAll('.ui').forEach(el=>el.inert=!visible)
  }
  function endTour(){
    if(!touring)return
    clearTimeout(tourTimer);touring=false;body.classList.remove('touring');showUI(true)
    canvas.focus({preventScroll:true})
  }
  function advanceTour(t){
    const progress=clamp((t-shotAt)/5300,0,1)
    if(!reduce.matches){
      const u=progress*progress*(3-2*progress)
      eye.yaw=origin.yaw+reel[shot][4]*(u-.5)*.13
      eye.fov=origin.fov*(1-u*.085)
    }
    if(progress>=1){
      if(++shot===reel.length)endTour()
      else startShot(t)
    }
  }
  $('#tour').onclick=()=>{
    touring=true;showUI(false);body.classList.add('touring')
    shot=0;startShot(performance.now());$('#endTour').focus({preventScroll:true})
  }
  $('#endTour').onclick=endTour
  document.addEventListener('visibilitychange',()=>{if(document.hidden)endTour()})
  function resize(paint=true){
    stop()
    const old=fit(0).span
    const flight=eye||resume?.eye
    const ratio=flight?flight.fov/origin.fov:1
    w=innerWidth;h=innerHeight
    if(flight){
      origin.fov=origin.fromMap?stationFov(60,false):stationFov(points[active][point][4])
      flight.fov=clamp(origin.fov*ratio,22,101)
    }
    dpr=Math.min(devicePixelRatio,compact?1.65:2,Math.sqrt((compact?960000:3400000)/(w*h)))
    if(selected)state=fit(active)
    else state.span=clamp(state.span*fit(0).span/old,20,fit(0).span*1.7)
    target={...state};smooth=null
    if(paint){world.resize(w,h,dpr);draw()}
  }
  function adjust(){
    forget()
    if(spin)spinning(false)
    smooth=null
    const unselect=selected&&!eye
    selected=false
    if(unselect)sync()
    target={...state}
    schedule()
  }
  function pan(s,dx,dy) {
    const v=s.span/h,ca=Math.cos(s.az),sa=Math.sin(s.az)
    const vz=v*dy/Math.sin(s.el)
    s.x=clamp(s.x-dx*v*ca-vz*sa,-244,140)
    s.z=clamp(s.z+dx*v*sa-vz*ca,-132,217)
  }
  function zoomAt(s,factor,x=w*.5,y=h*.5) {
    if(eye){eye.fov=clamp(eye.fov*factor,22,101);schedule();return}
    const to=clamp(s.span*factor,19,fit(0).span*1.66)
    pan(s,(w*.5-x)*(1-to/s.span),(h*.5-y)*(1-to/s.span));s.span=to
  }
  function zoom(factor,x,y){
    const dest={...target}
    adjust();zoomAt(dest,factor,x,y)
    if(!eye)glide(dest,240)
  }
  function rotate(dx,dy){
    if(eye){
      const gain=eye.fov*rad/Math.max(260,Math.min(w,h))*(touch?1.32:1.84)
      eye.yaw+=dx*gain
      eye.pitch=clamp(eye.pitch-dy*gain,-1.48,1.48)
      adjust()
      return
    }
    state.az-=dx*.006
    state.el=clamp(state.el+dy*.005,12*rad,89.97*rad)
    adjust()
  }
  const center=()=>{
    const [a,b]=[...touches.values()]
    return !b?{x:a.x,y:a.y}:{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}
  }
  canvas.onpointerdown=e=>{
    endTour()
    if(touches.size>=2)return
    canvas.focus({preventScroll:true})
    if(eye&&e.button===2){prev=0;held.add('MouseFly')}
    canvas.setPointerCapture(e.pointerId)
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button!==0,t:performance.now(),move:0})
    if(touches.size>1)for(const p of touches.values())p.move=10
    if(eye)adjust()
    else if(smooth||spin){spinning(false);smooth=null;target={...state}}
  }
  canvas.onpointermove=e=>{
    const p=touches.get(e.pointerId)
    if(!p)return
    const before=center()
    p.move+=Math.abs(p.x-e.clientX)+Math.abs(p.y-e.clientY)
    p.x=e.clientX;p.y=e.clientY
    const after=center()
    if(touches.size>1||(!eye&&!p.pan&&!e.shiftKey)) {
      if(!eye)pan(state,after.x-before.x,after.y-before.y)
      if(before.d>3&&after.d>3)zoomAt(state,before.d/after.d,after.x,after.y)
      adjust()
    }else rotate(after.x-before.x,after.y-before.y)
  }
  function release(e){
    if(touches.get(e.pointerId)?.pan)held.delete('MouseFly')
    touches.delete(e.pointerId)
  }
  canvas.onpointerup=e=>{
    const p=touches.get(e.pointerId),now=performance.now()
    if(p&&!p.pan&&touches.size===1&&p.move<6&&now-p.t<300){
      if(previousTap&&now-previousTap.t<385&&Math.hypot(p.x-previousTap.x,p.y-previousTap.y)<22){
        const dest={...state}
        if(eye){
          eye.pitch=0;eye.fov=origin?.fov??stationFov(60);adjust()
        }
        else {
          pan(dest,w*.5-p.x,h*.5-p.y)
          const off=state.y/Math.tan(state.el)
          launch(dest.x-off*Math.sin(state.az),dest.z-off*Math.cos(state.az),6)
        }
        previousTap=null
      }else previousTap=p
    }
    release(e)
  }
  canvas.onlostpointercapture=canvas.onpointercancel=release
  canvas.oncontextmenu=e=>e.preventDefault()
  canvas.addEventListener('wheel',e=>{
    endTour()
    e.preventDefault()
    const dest={...target}
    adjust()
    if(!eye&&e.shiftKey)pan(dest,-e.deltaX,-e.deltaY)
    else zoomAt(dest,Math.exp(clamp((e.deltaMode?16:1)*e.deltaY*(e.ctrlKey?.011:.00173),-.38,.38)),e.clientX,e.clientY)
    if(eye)return
    glide(dest,118)
  },{passive:false})
  function clean(){
    stop()
    const flag=body.classList.toggle('clean')
    showUI(!flag)
    canvas.focus()
  }
  function save(){
    try{
      const file='青分3D校园_'+(free?'自由飞行':eye?points[active][point][0]:places[active][1])+'_'+seasons[season][1]+'_'+times[time][1]+'.png'
      const ratio=Math.min(3,Math.sqrt((compact?2400000:6600000)/(w*h)),Math.max(2,dpr))
      world.resize(w,h,ratio);world.draw(state,eye,petalTime())
      canvas.toBlob(blob=>{
        if(!blob)return msg('无法生成图片')
        const a=document.createElement('a')
        a.href=URL.createObjectURL(blob)
        a.download=file
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
        msg('已生成无界面图片')
      },'image/png')
    } finally {world.resize(w,h,dpr);draw()}
  }
  $('#north').onclick=()=>{adjust();if(eye){eye.yaw=eye.pitch=0;return}glide({...state,az:0,el:Math.max(34*rad,state.el)})}
  $('#plus').onclick=()=>zoom(.74)
  $('#minus').onclick=()=>zoom(1/.74)
  $('#reset').onclick=()=>go(0)
  $('#save').onclick=save
  $('#hide').onclick=$('#restore').onclick=clean
  $('#spin').onclick=()=>spinning(!spin)
  const dialog=$('#info')
  $('#about').onclick=()=>{stop();dialog.showModal()}
  $('#close').onclick=()=>dialog.close()
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  addEventListener('keydown',e=>{
    if(dialog.open||e.metaKey||e.altKey||e.ctrlKey)return
    if(map.open){if(e.code==='KeyM'){e.preventDefault();map.close()}return}
    if(touring){endTour();e.preventDefault();return}
    if(panel&&e.code==='Escape'){closePanel(true);e.preventDefault();return}
    if(e.code==='Space'&&e.target.tagName==='BUTTON')return
    if(!['Tab','Enter','ShiftLeft','ShiftRight'].includes(e.code))closePanel()
    if(['KeyW','KeyA','KeyS','KeyD'].includes(e.code)||(eye&&['Space','KeyE','KeyQ'].includes(e.code))){
      e.preventDefault()
      if(!held.has(e.code)&&!e.repeat){
        if(!held.size)prev=0
        if(e.shiftKey)held.add('ShiftLeft')
        held.add(e.code);adjust()
      }
      return
    }
    if(e.code.startsWith('Shift')&&held.size){held.add('ShiftLeft');return}
    if(e.repeat&&!e.code.startsWith('Arrow'))return
    const k=e.key.toLowerCase()
    const action={
      'h':clean,'escape':()=>{if(body.classList.contains('clean'))clean();else if(eye)returnAbove();else go(0)},
      'r':()=>go(0),'p':save,'m':mapToggle,'f':fly,'o':()=>spinning(!spin),'+':()=>zoom(.77),'=':()=>zoom(.77),'-':()=>zoom(1.3),
      'arrowleft':()=>rotate(eye?-22:13,0),'arrowright':()=>rotate(eye?22:-13,0),
      'arrowup':()=>rotate(0,eye?-22:13),'arrowdown':()=>rotate(0,eye?22:-13),'?':()=>{stop();dialog.showModal()}
    }[k]
    if(action){e.preventDefault();action()}
    if(/^[1-9]$/.test(k))go(+k-1)
  })
  addEventListener('keyup',e=>{
    held.delete(e.code)
    if(e.code.startsWith('Shift')||!e.shiftKey||(held.size===1&&held.has('ShiftLeft')))held.delete('ShiftLeft')
  })
  addEventListener('blur',stop)
  document.addEventListener('visibilitychange',stop)
  for(const el of document.querySelectorAll('[data-move]')){
    el.onpointerdown=e=>{
      el.setPointerCapture(e.pointerId);el.classList.add("down");prev=0;held.add(el.dataset.move);adjust()
    }
    el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>{held.delete(el.dataset.move);el.classList.remove("down")}
  }
  addEventListener('resize',resize)
  updateLight();resize(false);station(true);world.resize(w,h,dpr);breeze()
  $('#ready').remove()
}
try{run()}catch(e){
  console.error(e)
  $('#ready span').textContent='青分3D校园需要 WebGL 2。请开启浏览器的硬件加速后重试。'
}
