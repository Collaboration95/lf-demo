// Flat separations. Only these printing surfaces receive the final paper impression.
export const ink='#201e1d', lemon='#fbff81', warm='#ffdab0', coral='#ff5d52', red='#fa4129', ox='#a52024'
const tau=Math.PI*2
let g
export function plate(context){g=context}
export function place(x,y,scale,angle,paint,mirror=1){
  g.save(); g.translate(x,y); g.rotate(angle); g.scale(scale*mirror,scale); paint(); g.restore()
}
export function shape(d,fill,stroke,width=1){
  const p=typeof d==='string'?new Path2D(d):d
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
  return p
}
export function stamp(image,x,y,size){g.drawImage(image,x-size/2,y-size/2,size,size)}
export function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
export function dot(x,y,r,color){
  const p=new Path2D(); p.arc(x,y,r,0,tau);shape(p,color)
}
export function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export function grain(ctx){
  // Press blanket, coarse pulp and pores. A dry patch picks up less ink along the fibres.
  const r=random(19), w=ctx.canvas.width,h=ctx.canvas.height
  const noise=(sx,sy)=>{
    const cols=Math.ceil(w/sx)+1, rows=Math.ceil(h/sy)+1
    const data=Float32Array.from({length:cols*rows},()=>r()-.5)
    return (x,y)=>{
      const a=x/sx,b=y/sy,i=(a|0)+(b|0)*cols,u=a%1,v=b%1
      return (data[i]*(1-u)+data[i+1]*u)*(1-v)+(data[i+cols]*(1-u)+data[i+cols+1]*u)*v
    }
  }
  const field=noise(165,109), roller=noise(23,227),pulp=noise(4,2.6),pores=noise(1.6,1.5)
  const image=ctx.createImageData(w,h),d=image.data
  for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){
    let dry=field(x,y)*.45+roller(x,y)*.22+pulp(x,y)*.67+pores(x,y)*1.1+r()-.5
    if(dry>0){
      d[k]=255;d[k+1]=212;d[k+2]=164;d[k+3]=dry*20+Math.max(0,dry-.78)*210
    }else d[k+3]=-dry*44
  }
  ctx.putImageData(image,0,0)
  for(let i=0;i<14700;i++){
    const x=r()*w,y=r()*h
    ctx.beginPath();ctx.ellipse(x,y,.45+r()**6*4,.25+r()*.75,r()*2.5,0,tau)
    ctx.fillStyle=r()>.28?'rgba(255,225,174,'+r()**3*.63+')':'#170e0d43';ctx.fill()
  }
}
export function frame(bg=red){
  rect(0,0,1920,1080,bg)
  shape('M26 26H1894V1054H26Z',null,ink,13)
  shape('M41 41H1879V1039H41Z',null,warm,3)
  shape('M18 17H1886V1046H18Z',null,ox,2)
}
// A wide, flat crown with curved shoulders, cut with two offset blocks.
export function arch(color=ink,short=false){
  const p=short?'M85 1000V360 A278 278 0 0 1 363 82H1557 A278 278 0 0 1 1835 360V1000Z':'M85 1000V607 A525 525 0 0 1 610 82H1310 A525 525 0 0 1 1835 607V1000Z'
  place(-7,6,1,0,()=>shape(p,null,warm,12))
  shape(p,color,ink,9)
  shape(short?'M98 988V360 A265 265 0 0 1 363 95H1557 A265 265 0 0 1 1822 360V988Z':'M98 988V607 A512 512 0 0 1 610 95H1310 A512 512 0 0 1 1822 607V988Z',null,'#cc3b28',3)
  for(const side of [1,-1])place(side===1?0:1920,0,1,0,()=>short?place(29,29,.56,0,flame):flame(),side)
  // Bite at the edge of a wood block. Restrict the damage to the outside
  // separations, before adding the countable marks or the type.
  const r=random(779)
  for(let i=0;i<5600;i++){
    const along=r()
    const x=17+1887*r(),y=18+1044*r()
    const base=i%2?25:1054,zone=i%4<2?25:1894
    const offset=(r()-.5)*16
    const d=.45+r()*2
    const shade=i%3?'#ffcd977c':'#201e1dcf'
    if(along<.36)rect(x,base+offset,d*2,d*.5,shade)
    else if(along<.54)rect(zone+offset,y,d*.6,d*1.65,shade)
    else{
      const radius=short?278:525,cx=Math.min(1835-radius,Math.max(85+radius,x))
      const cut=82+radius-Math.sqrt(Math.max(0,radius*radius-(x-cx)**2))
      if(x>85&&x<1835)rect(x,cut+offset,d,d*.6,shade)
    }
  }
}
// A carved match in each spandrel. The second colour falls just clear of the key block.
function flame(){
  place(124,123,1,-Math.PI/4,()=>{
    shape('M-9 21L-5 131L7 126L11 13Z',ink)
    shape('M-4 33L-2 121L2 117L4 37Z',warm)
    shape('M0 40 C-47 26 -56 -11 -36 -44 Q-37 -20 -23 -17 Q-31 -43 3 -80 C-4 -41 36 -41 31 -6 Q44 -18 40 -31 C67 6 37 35 0 40',ink)
    shape('M-4 30Q-34 17 -22 -9L-12 3Q-17 -19 1 -46 C2 -25 44 0 12 25Q21 -1 3 -9Q9 9 -4 30',lemon)
    dot(0,18,12,coral)
  })
  for(let i=0;i<5;i++) place(129,129,1,(i-2)*.38+Math.PI/4,()=>{
    shape('M-4 -74L1 -'+(i%2?91:82)+'L5 -71Z',ink)
  })
}
export function eye(x,y,s=1,mirror=1,open=1){
  const rng=random(mirror===1?32:75)
  place(x,y,s,0,()=>{
    g.scale(1,Math.max(.01,open))
    // Splayed gouges, on the outside of the lids.
    for(const side of [-1,1])for(let i=-9;i<=9;i++){
      const a=i*.121, length=(i%2?29:49)+rng()*9
      const u=Math.sin(a)*141,v=Math.cos(a)*84+5
      shape(`M${u-4} ${side*v}l${Math.sin(a)*length-1} ${side*Math.cos(a)*length} L${u+5} ${side*v}Z`,lemon)
    }
    place(0,0,1,0,()=>{
      const almond='M-161 3 Q-84 -88 -7 -81 Q71 -86 162 -2 Q85 83 4 81 Q-76 86 -161 3Z'
      place(-4,6,1,0,()=>shape(almond,ox))
      shape(almond,lemon)
      for(let j=0;j<2;j++)place(0,0,1,0,()=>{
        for(let i=0;i<10;i++){
          const y=(i-4.5)*9,x=138-Math.abs(y)*1.03
          shape(`M${x} ${y*.68}L${75-Math.abs(y)*.26} ${y}l0 3Z`,ink)
        }
      },j?1:-1)
      dot(0,0,73,ink);dot(-2,1,61,coral)
      for(let i=0;i<47;i++)place(0,0,1,i*tau/47,()=>{
        shape(`M-3 -39L${rng()*3-1} ${-61+rng()*9}L${3+rng()*2} -36Z`,ink)
      })
      dot(0,0,42,ink)
      dot(-16*mirror,-19,14,warm);dot(4*mirror,-29,5,lemon)
      shape('M-141 -4Q-78 -76 0 -73Q-76 -69 -141 -4',ink)
    })
  },mirror)
}
// Four-edged printing blocks with a tapered shadow and a single knife cut.
export function ridge(x,y,a,pitch,height,i,s=1,refused=false,bend=0){
  const r=random((i+55)*171),h=height/2
  const w=pitch*.37,base=w*(1-bend),tip=w*(1+bend)
  const outer=-h+r()*6,inner=h-r()*5
  place(x,y,1,a,()=>{
    if(x>960)g.scale(-1,1)
    g.scale(.86+.14*s,s)
    const d=`M${-tip} ${outer+7}L${tip*.47} ${outer}L${tip} ${outer+6} L${base*.88} ${inner-9} L${-base*.19} ${inner} L${-base} ${inner-5}Z`
    shape(d,coral)
    shape(`M${tip} ${outer+5}L${base*.9} ${inner-8} L${-base*.14} ${inner} L${tip*.46} ${outer}Z`,ox)
    shape(`M${-tip*.85} ${outer+10}l${tip*.32} -2 L${-w*.66} ${outer+21+r()*height*.4}Z`,warm)
    shape(`M${-base*.61} ${inner-2}l${w*.2} 0 L${-base*.4} ${inner-r()*height*.14}Z`,ink)
    if(refused)shape(`M${-w} 16L${w} -8`,null,ink,7)
  })
}

// Bookend cuts in the lower margin.
export function tailpiece(x,y,scale=1,color=coral){
  for(const side of [-1,1])place(x,y,scale,0,()=>{
    shape('M38 0Q125 -7 432 0Q140 5 38 0',color)
    shape('M18 0Q66 7 115 42Q43 35 18 0M18 0Q66 -7 115 -42Q43 -35 18 0',color)
    shape('M0 -6Q16 -34 54 -48Q33 -13 0 -6M0 6Q16 34 54 48Q33 13 0 6',color)
    shape('M118 -13L226 -12L144 -8ZM118 13L226 12L144 8Z',color)
    dot(12,0,5,warm)
  },side)
}

