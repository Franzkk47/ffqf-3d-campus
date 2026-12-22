// Local x runs along a flight; local z spans its two parallel lanes.
// A full flight and its return share a landing at half a storey.
function turnFlight(B,base,rise,run,lane,n,tint,metal) {
  const angle=Math.atan2(rise/2,run)
  for(const s of [1,-1]){
    const y=base+(s===1?0:rise/2)
    for(let i=0;i<n;i++){
      const x=s*run*((i+.5)/n-.5)
      B(x,y+rise*(i+1)/(2*n)-.084,s*lane/2,run/n+.012,.168,lane-.064,tint)
    }
    B(0,y+rise/4-.15,s*lane/2,Math.hypot(run,rise/2),.166,lane-.09,metal,s*angle)
    for(const z of [s*.074,s*(lane-.08)]){
      B(0,y+rise/4+1,z,Math.hypot(run,rise/2)+.06,.073,.072,metal,s*angle)
      for(let i=0;i<=3;i++)
        B(s*run*(i/3-.5),y+rise*i/6+.5,z,.054,1,.054,metal)
    }
  }
}

// Projecting return stair. Its lower landing joins the inner gallery through
// an opening at x=-2.53. The half landing turns behind the narrow brick piers.
export function teachingStair(B,H,C,corner){
  const brick='#e4a676',warm='#efbd8a',metal='#465978'
  // The court is at negative z, the school gallery at z=0.
  for(const sign of [-1,1]){
    // The second gallery meets the side of the same full-storey landing.
    if(corner&&sign===-1){
      B(-3.36,8.44,-2.9,.26,16.88,2.2,brick)
      for(let f=0;f<4;f++)B(-3.36,f*H+3.78,-.9,.26,.8,1.8,brick)
    }else B(sign*3.36,8.44,-1.99,.26,16.88,4.02,brick)
    B(sign*3.34,17.13,-2.03,.33,.67,4.28,C.wall)
  }
  for(let f=0;f<4;f++){
    const floor=.26+H*f
    B(corner?-2.63:-2.53,floor-.115,-1.94,corner?1.72:1.52,.23,4.1,warm)
    if(f<3){
      B(2.53,floor+H/2-.12,-2,1.52,.24,3.74,warm)
      const flight=(x,y,z,w,h,d,c,r)=>B(x,y,z-2,w,h,d,c,r)
      turnFlight(flight,floor,H,3.6,1.76,12,'#ffdab0',metal)
      B(2.48,floor+H/2+1.01,-.24,1.49,.08,.08,metal)
      for(let i=0;i<5;i++)B(1.85+i*.31,floor+H/2+.51,-.24,.055,1,.055,metal)
    }else {
      // Keep the last return open. Guard the unused side of the landing.
      B(-1.82,floor+1.04,-1.05,.08,.08,1.85,metal)
      for(let i=0;i<=5;i++)B(-1.82,floor+.51,-.15-i*.36,.06,1.04,.06,metal)
    }
    // Stair wall with through slots. The lower entrance is taller than a slot.
    const lo=f===0?-1.72:-3.23, hi=3.23, n=f===0?7:9
    const pitch=(hi-lo)/n
    B((lo+hi)/2,floor+.33,-3.91,hi-lo,.98,.31,brick)
    B((lo+hi)/2,floor+3.67,-3.91,hi-lo,1.05,.31,brick)
    for(let j=0;j<=n;j++){
      const u=lo+j*pitch
      B(u,floor+1.98,-3.91,pitch-.268,2.36,.194,brick)
    }
    if(!f){
      B(-2.49,3.81,-3.91,1.61,1.32,.31,brick)
      B(-2.49,3.1,-4.18,1.93,.16,.92,metal)
      B(-2.49,3,-4.24,.68,.075,.23,'#fff4cc',0,-1.5)
      B(-2.49,.145,-4.52,1.68,.23,1.13,C.pave)
      B(-2.49,.082,-5.26,1.76,.142,.39,C.pave)
    }
    B(-2.39,floor+3.72,-2.62,.53,.113,.42,'#fff7da',0,-1.7)
    B(.5,floor+3.71,-3.41,5.7,.084,.16,'#ffebce',0,-.77)
  }
  B(0,16.92,-1.94,7.05,.34,4.43,C.metal)
  B(0,17.28,-1.95,7.29,.44,4.57,'#637790')
  B(0,17.53,-1.95,7.12,.078,4.38,'#91aab5')
  B(0,16.52,-3.975,6.66,.32,.28,'#98afa9')
}

// Recessed end stair of a dorm. Only the turning platforms project beyond
// the end wall. A thin roof shades both open landings.
export function dormStair(B,C){
  const metal='#3e526f', H=3.61
  for(let f=0;f<3;f++){
    const y=.30+f*H
    B(-3.49,y-.115,0,1.29,.23,3.32,C.wall)
    B(-4.09,y+1.39,0,.13,2.71,1.87,metal)
    B(-4.01,y+1.26,0,.08,2.37,1.64,'#63828e')
    B(-2.29,y+3.34,0,.44,.12,.33,C.light,0,-1.1)
    if(f===2)break
    turnFlight((x,Y,z,...args)=>B(x-1.44,Y,z,...args),y,H,2.88,1.56,10,'#f3c693',metal)
    const Y=y+H/2
    B(.693,Y-.125,0,1.46,.25,3.41,metal)
    B(1.38,Y+1.036,0,.096,.09,3.42,metal)
    for(let k=-7;k<=7;k++)B(1.39,Y+.53,.232*k,.054,1.09,.051,metal)
    for(const sign of [-1,1]){
      B(.69,Y+1.036,sign*1.656,1.42,.096,.081,metal)
      for(let k=0;k<6;k++)B(.04+k*.226,Y+.51,sign*1.656,.051,1.06,.05,metal)
    }
  }
  B(.52,10.87,0,2.29,.25,3.67,'#a2acb1')
  B(.56,11.03,0,2.33,.097,3.74,'#d3d3c3')
}
