// Outdoor approaches only. Local d points out from each end of the hall.
// Both cuts remove the paving and all layers of the island, above the lower plaza.
const axis=19, front=26.84,half=8,inside=8.5
export const lowerLevel=-3.75
export const courts=[-1,1].map(s=>{
  const at=d=>-41+s*(front+d)
  // Leave a crosswalk in front of the projecting north teaching stair.
  const reach=s===1?14:12.45
  const a=at(-inside), b=at(reach)
  return {s,at,reach,left:axis-half,right:axis+half,start:Math.min(a,b),end:Math.max(a,b)}
})
export const cutouts=courts.map(({left,right,start,end})=>
  [[left,start],[left,end],[right,end],[right,start]])
export function surface(box,x,z,w,d,color,h) {
  // Difference of a rectangular patch of paving and the two light wells.
  function patch(l,r,a,b,i){
    if(r-l<.0001||b-a<.0001)return
    if(i===courts.length){box((l+r)/2,h/2,(a+b)/2,r-l,h,b-a,color);return}
    const {left,right,start,end}=courts[i]
    const L=Math.max(l,left),R=Math.min(r,right),A=Math.max(a,start),B=Math.min(b,end)
    if(L>=R||A>=B){patch(l,r,a,b,i+1);return}
    patch(l,L,a,b,i+1);patch(R,r,a,b,i+1)
    patch(L,R,a,A,i+1);patch(L,R,B,b,i+1)
  }
  patch(x-w/2,x+w/2,z-d/2,z+d/2,0)
}

export function approaches({box,beam,colors:C},deck) {
  const bottom=lowerLevel, brick='#cf8967', coping='#ffdcab', trim='#425672',stone='#efd0b0'
  for(const {at,s,reach} of courts){
    const pt=(x,y,d)=>[axis+x,y,at(d)]
    const B=(x,y,d,w,h,len,c,lamp=0)=>box(...pt(x,y,d),w,h,len,c,0,0,0,lamp)
    function rail(x,a,b,y,Y=y){
      const n=Math.ceil(Math.abs(b-a)/1.58)
      for(let j=0;j<=n;j++)B(x,y+(Y-y)*j/n+.51,a+(b-a)*j/n,.065,1.02,.065,trim)
      for(const h of [.48,1.03])beam(pt(x,y+h,a),pt(x,Y+h,b),.081,.081,trim)
    }
    // Broad stairs run from the open lower hall to the campus walk.
    // Every flight starts and ends at the exact elevation of its landing.
    function flight(x,w,a,b,y,Y,n,rails){
      const step=(b-a)/n
      for(let i=0;i<n;i++){
        const top=y+(Y-y)*(i+1)/n,d=a+(i+.5)*step
        const floor=Math.min(y,Y)-.18
        B(x,(floor+top)/2,d,w,top-floor,Math.abs(step),stone)
        B(x,top+.008,d-step*.43,w,.018,.047,coping)
      }
      for(const r of rails)rail(x+r,a,b,y,Y)
    }
    const mid=(reach-inside)/2, depth=reach+inside
    // Two runs of twelve risers flank a level rest. Shortening the stairs
    // leaves a larger forecourt at the foot of the south portico.
    const grade=.054, rest=(bottom+grade)/2, run=4.14
    const foot=reach-2*run-1.44, landing=foot+run
    B(0,bottom-.14,mid,16.08,.28,depth+.08,'#b78169')
    B(0,(bottom+deck)/2,-8.5,16.13,deck-bottom+.05,.23,'#8d5e55')
    for(const q of [-1,1]){
      B(q*8.12,bottom/2,mid,.25,.1-bottom,depth+.06,brick)
      B(q*8.12,1.18,.23,.25,2.46,17.46,brick)
      B(q*7.96,-.11,mid,.18,.16,depth-.12,trim)
      for(const d of [-6,-2.7,-.65]){
        B(q*6.96,(bottom+2.18)/2,d,.56,2.18-bottom,.57,C.wall)
        B(q*6.96,bottom+.16,d,.81,.32,.84,coping)
      }
      // Side walks climb back to the established first-floor sill.
      B(q*10.25,deck/2,4.46,4.5,deck,8.96,C.pave)
      flight(q*10.25,4.5,reach,8.94,.054,deck,15,[-2.13,2.13])
      B(q*8.19,deck+.44,4.42,.36,.89,8.92,C.wall)
      B(q*8.19,deck+.925,4.42,.43,.081,8.92,trim)
      B(q*12.36,deck+.47,4.42,.22,.94,8.92,C.wall)
      rail(q*7.77,9,reach,0)
      for(const v of [7.98,12.49]){
        // The stair cheek follows the side flight without a gap at its head.
        for(let j=0;j<15;j++){
          const length=(reach-8.94)/15,h=.054+(deck-.054)*(j+1)/15
          B(q*v,h/2,reach-length*(j+.5),.14,h,length,brick)
        }
      }
      for(const d of [2.2,5.3,8.1,11.2]){
        const y=bottom+Math.max(0,(d-foot)/(reach-foot))*(grade-bottom)+1.15
        B(q*7.92,y,d,.18,.32,.66,trim)
        B(q*7.8,y,d,.09,.13,.45,C.light,1.05)
      }
      for(const x of [2.5,5.34]){
        B(q*x,1.99,-3.1,.67,.11,.44,C.light,-1.8)
      }
    }
    // Recessed, columned void under the unchanged upper entrance.
    B(0,2.24,-4.25,16.12,.32,8.5,'#dfa882')
    B(0,2.23,-.03,16.14,.39,.19,brick)
    B(0,2.49,-.03,16.14,.13,.32,coping)
    B(0,2.94,-.08,15.95,.88,.25,C.wall)
    B(0,3.43,-.08,16.03,.104,.32,trim)
    // One recessed entrance with a transom, no intermediate balcony.
    B(0,bottom+1.91,-8.32,15.2,3.82,.22,trim)
    for(let j=-5;j<=5;j++){
      B(j*1.36,bottom+1.44,-8.15,1.23,2.72,.15,'#486878',j%4?.1:.42)
      B(j*1.36,bottom+3.31,-8.15,1.23,.83,.15,'#66949b',.21)
    }
    B(0,bottom+3.93,-7.86,15.5,.24,1.34,brick)
    for(const d of [-5.55,-.63]){
      B(0,1.83,d,16.02,.52,.6,'#b67959')
      for(const x of [-3.74,3.74])B(x,(bottom+1.8)/2,d,.46,1.8-bottom,.46,C.wall)
    }
    const rails=[-6.92,-2.51,2.51,6.92]
    flight(0,15.86,foot,landing,bottom,rest,12,rails)
    B(0,(bottom+rest)/2,landing+.72,15.86,rest-bottom,1.44,stone)
    for(const x of rails)rail(x,landing,landing+1.44,rest)
    flight(0,15.86,landing+1.44,reach,rest,grade,12,rails)
    if(s===1){
      // The cross-axis remains level between the flight heads. Turn south
      // to climb to the library or take either flank back to the main hall.
      flight(0,19.98,17.52,22.62,.054,deck,15,[-9.7,-3.64,3.64,9.7])
      B(0,deck/2,22.99,20,deck,.74,C.pave)
      for(const q of [-1,1]){
        B(q*11.25,deck/2,20.44,2.5,deck,5.86,brick)
        B(q*11.25,deck+.13,20.44,2.5,.26,5.84,'#87b276')
        for(const d of [17.69,22.52])B(q*11.25,deck+.38,d,2.48,.51,.25,C.wall)
      }
    }
  }
}
