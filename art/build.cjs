// From the repository root run node art/build.cjs to refresh the inline SVGs.
// Both source drawings carry the same local font faces, OFL notice and parts.
// Only the build reads the story and original event IDs. The pages work offline.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const read = file => fs.readFileSync(path.resolve(__dirname, file), 'utf8')
const write = (file, text) => fs.writeFileSync(path.resolve(__dirname, file), text)
const story = JSON.parse(read('../shared/story.json'))
const events = read('../data/day.jsonl').trim().split('\n').map(JSON.parse)
const shop = read('how-it-works.html')
const metric = read('moves-per-look.html')
const symbols = metric.match(/<defs>(.*?)<\/defs>/s)[1]
const head = metric.slice(0, metric.indexOf('<title id="name">'))
const eye = symbols.match(/<g id="eye">(.+?)<\/g>/)[1]
// Reuse the watcher's lens from the workshop drawing.
const loupe = shop.match(/<g id="watcher-lens"[^>]*>(.*?)<\/g>/s)[1]
function page(file,title,desc,h,art,parts='') {
  const header = head.replace(/<title>.*?<\/title>/,'<title>'+title+'</title>')
    .replace('1920 760','1920 '+h).replace('height="760"','height="'+h+'"')
  assert(art && !art.includes('NaN') && !art.includes('undefined'))
  write(file+'.html',header+'<title id="name">'+title+'</title><desc id="desc">'+desc+'</desc>\n'+
    '<defs>'+symbols+'\n'+parts+'</defs>\n'+art+'\n</svg></html>\n')
}
const ink='#261932',milk='#fff7d7',lemon='#fbff81',sea='#245469',mint='#9bffdf'
const fill=v=>v[0]==='@'?'url(#'+v.slice(1)+')':v
const style=(f,w,c)=>' fill="'+fill(f)+'" stroke="'+(w?c:'none')+'" stroke-width="'+w+'"'
const g=(x,y,s,t='',a='')=>'<g transform="translate('+x+' '+y+') '+t+'" '+a+'>'+s+'</g>\n'
const p=(d,f='none',w=0,c=ink,a='')=>'<path d="'+d+'"'+style(f,w,c)+' '+a+'/>'
const l=(d,c=ink,w=6,a='')=>p(d,'none',w,c,a)
const r=(x,y,b,h,r,f,w=0,c=ink,a='')=>'<rect x="'+x+'" y="'+y+'" width="'+b+'" height="'+h+'" rx="'+r+'"'+style(f,w,c)+' '+a+'/>'
const e=(x,y,rx,ry,f,w=0,c=ink,a='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'+style(f,w,c)+' '+a+'/>'
const o=(x,y,rx,f,w=0,c=ink)=>e(x,y,rx,rx,f,w,c)
const t=(x,y,str,size,f=ink,font='lilita',a='')=>'<text x="'+x+'" y="'+y+'" style="font:'+size+'px '+font+'" text-anchor="middle" fill="'+fill(f)+'" '+a+'>'+str+'</text>'
const txt=(x,y,str,size,f=milk)=>t(x,y,str,size,f,'nunito','letter-spacing="-1"')
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const use=(id,x,y,s=1,a=0,attrs='')=>'<use href="#'+id+'" transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')" '+attrs+'/>'
const sc=(x,y,s,a)=>use('screw',x,y,s,a)
const rot=a=>'rotate('+a+')'
const gradient=(name,colors,attr='x2="0" y2="1"',type='linear')=>'<'+type+'Gradient id="'+name+'" '+attr+'>'+colors.split(' ').map((v,i,b)=>'<stop offset="'+(v.split(':')[1]||i/(b.length-1))+'" stop-color="'+v.split(':')[0]+'"/>').join('')+'</'+type+'Gradient>'
const eventTag = id => 'data-event="'+id+'"'
const fixed = n => +n.toFixed(2)
const dim = (art,alpha=.4,x=0,y=0) => g(x,y,art,'','opacity="'+alpha+'"')
const label = (x,y,str,size,f,anchor) => t(x,y,str,size,f).replace('middle',anchor)
const field = (h,col='@wall') => r(0,0,1920,h,0,col)+dim(r(0,0,1920,h,0,'@holes'),.09)
const plate = (x,y,w,h,str,size,col='@plate') => g(x,y,
  r(3,8,w,h,19,ink,6)+r(0,0,w,h,19,col,7)+l('M18 8H'+(w-18),milk,4)+
  sc(26,h/2,.82,36)+sc(w-26,h/2,.82,-39)+t(w/2,h/2+.34*size,str,size))
function bell(){
  return o(0,-38,11,'@brass',6)+o(0,34,13,'@brass',6)+
    p('M-45 21Q-32 13 -32 -8A32 32 0 0 1 32 -8Q32 13 45 21Z','@brass',6)+
    l('M-20 -7Q-19 -23 -4 -27','#fffce3',6)+l('M20 -7Q20 5 24 10','#d97b30',5)+
    r(-48,16,96,16,8,'@brass',6)+l('M-38 21H24',milk,3)+
    l('M-50 -13q0 -15 12 -25M-63 -20q1 -19 16 -31M50 -13q0 -15 -12 -25M63 -20q-1 -19 -16 -31',lemon,6)
}
function updateCounter(){
  const start='<!-- bell -->',end='<!-- /bell -->'
  const old = shop.includes(start) ? start+shop.split(start)[1].split(end)[0]+end :
    use('gear',250,572,.4,12)
  assert(shop.includes(old))
  const art = g(269,559,l('M-80 16L-49 4',ink,12)+l('M-80 16L-49 4','#91a6c9',5)+
    o(-50,6,9,'@red',4)+g(0,0,bell(),rot(11)),'scale(.66)')
  write('how-it-works.html',shop.replace(old,start+art+end)
    .replace(/counts moves per look.*?writes scores back\./,
      'counts moves per look, rings a bell at '+story.bell.limit+' moves and writes scores back.'))
}
// Equal arc-length positions keep every one of the actual moves visible around the bend.
function curve(segments) {
  const pts=[]
  let len=0,prev
  for (const [a,b,c,d] of segments) {
    for(let j=0;j<=1600;j++){
      const u=j/1600,v=1-u
      const [x,y]=a.map((a,k)=>v**3*a+3*v*v*u*b[k]+3*v*u*u*c[k]+u**3*d[k])
      if(prev)len+=Math.hypot(x-prev.x,y-prev.y)
      pts.push(prev={x,y,len})
    }
  }
  const line='M'+pts.filter((v,i)=>i%32===0).map(v=>[fixed(v.x),fixed(v.y)]).join('L')
  return {line,len,at:d=>pts.find(v=>v.len>=d)||prev}
}
function cover(){
  const {items,open,close}=story.gap
  const {line,len,at}=curve([
    [[437,581],[608,581],[682,356],[960,356]],
    [[960,356],[1238,356],[1312,581],[1483,581]]
  ])
  const step=len/items.length
  const bends=items.map(({id},i)=>{
    const u=at((i+.5)*step),a=at(i*step),b=at((i+1)*step)
    const turn=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI
    return use('fold',fixed(u.x),fixed(u.y),fixed(step/31)+' 1.53',fixed(turn),eventTag(id))
  }).join('')
  const bench = r(-10,697,1940,164,0,'@wood',9)+l('M0 749H1920M0 797H1920','#c36a4c',4)+
    l('M33 713l132 5M483 766l193 -4M1477 781l-146 -3M1830 811l57 -3','#ffe1a1',5)+
    r(-8,820,1936,56,11,'#aa4b40',8)+l('M0 830H1920','#ffc276',9)+rep(8,i=>sc(54+i*259,846,.96,i*31))
  const block=g(1166,664,
    p('M-50 -46L-24 -64H64L44 -46Z','#c1ffee',7)+p('M44 -46L64 -64V25L44 46Z','#1b8090',7)+
    r(-51,-46,95,92,9,'@aqua',7)+l('M-39 -9V-34H24','#d6fff2',6)+l('M32 9V33H-9','#188792',4),rot(23))
  const claw=g(960,460,
    r(-48,-69,96,85,9,'@metal',9)+r(-48,-25,96,28,8,'@black',7)+
    [-1,1].map(side=>g(0,0,
      p('M21 33L98 95L44 164L18 144L52 101L-5 63Z','@metal',9)+
      r(8,128,49,63,12,'@brass',8)+sc(32,149,.99,34),'scale('+side+' 1)')).join('')+
    r(-84,-3,168,76,21,'@red',9)+l('M-63 10H57','#ffdfad',6)+sc(-50,36,1.18,14)+sc(50,36,1.18,-53)+
    l('M-83 148l-36 -6M-75 173l-30 18M-40 200l-8 19M7 202l7 15',lemon,10))
  const base = field(860)+dim(p('M133 0H619L233 692H0V245Z M665 0H743L357 692H279Z','#abfff7'),.05)+bench+
    dim(e(963,738,870,47,'#7f3047'),.26)+dim(e(1172,758,90,14,'#733146'),.58)+
    dim(l(line,ink,199),.43,23,28)
  const ends=[-1,1].map(side=>{
    const x=960+side*713, y=581
    const watch=eye.replace('translate(0 0) rotate(0) scale(0.93)','translate('+(-side*22)+' 3) rotate(0) scale(0.79)')
    return dim(e(x+20,743,211,35,'#74334d'),.57)+
      g(x,y,r(93,-75,112,150,14,'@black',9)+l('M128 -44H186','#9baecd',10)+
        r(158,-84,35,168,11,'@metal',8)+l('M170 -54v29',milk,6),'scale('+(-side)+' 1)')+
      g(x,y,g(0,-166,
        (side<0 ?
          r(-41,-49,82,50,13,'@red',9)+l('M-27 -39H24','#ffdfac',5):
          l('M0 -19L-22 -30L23 -39L-20 -49L22 -59L-17 -70L0 -80',ink,16)+
          l('M0 -19L-22 -30L23 -39L-20 -49L22 -59L-17 -70L0 -80','#d7dafa',7)+
          g(-7,-81,r(-41,-30,82,40,12,'@red',8)+l('M-28 -20H22','#ffe0ad',5),rot(-18))+
          l('M-68 -87l-22 -11M-29 -129l-6 -26M25 -136l11 -22M55 -103l32 -17',lemon,9))+
        r(-54,-24,108,33,8,'@metal',8)+rep(6,i=>l('M'+(-36+i*14)+' -15v12',ink,4))),
        rot(side*22))+
      g(x,y,watch,rot(-side*7)+' scale(1.69)',eventTag(side<0?open.id:close.id))
  }).join('')
  const lettering='<text id="lettering" x="960" y="0" text-anchor="middle" style="font:220px lilita" letter-spacing="1" paint-order="stroke">Between Looks</text>'
  const title=(y,f,width)=>use('lettering',0,y,1,0,style(f,width,ink))
  const name=title(214,ink,25)+title(195,ink,26)+title(207,'#ed9943',5)+title(195,'@plate',6)
  const action=l('M1045 651l49 -4M1032 673l60 -10M1073 687l8 -2','#abffe5',8)+
    l('M1259 654l20 -13M1272 680l36 -3',lemon,9)
  const art=base+name+claw+l(line,ink,151)+l(line,'#ac2448',133)+bends+ends+block+action
  page('cover','Between Looks','Two camera eyes watch a block escape the empty gripper beneath an arch of '+
    items.length+' coral folds, one per move in the longest stretch between looks.',860,art,lettering)
}
// The strip is ordered by run, then by event. A refused or limited move has a split ridge.
// Keep marks narrower than a pixel in the thumbnail instead of sampling them away.
function day(){
  const {totals,runs,bell:alarm,human_call,gap}=story
  const pitch=(1760-16*(runs.length-1)-58)/(totals.moves+totals.looks)
  let cursor=80,transition,trigger,gapX
  const lanes=runs.map((run,i)=>{
    const obs=events.filter(ev=>ev.run===run.id && ['look','move'].includes(ev.type))
    const n=run.beat.length
    assert.equal(obs.map(ev=>ev.type==='look'?'o':ev.state==='completed'?'|':'x').join(''),run.beat)
    assert.equal(run.moves+run.looks,n)
    const x=cursor, w=pitch*n
    cursor+=w+16
    if(run.scripts && !runs[i+1]?.scripts){transition=cursor+21;cursor+=58}
    const first=run.beat.search(new RegExp('[|x]{'+alarm.limit+'}'))
    if(first!==-1 && !trigger)trigger=x+pitch*(first+alarm.limit-.5)
    if(run.id===gap.run){
      const start=obs.findIndex(ev=>ev.id===gap.items[0].id)
      assert.deepEqual(obs.slice(start,start+gap.moves).map(ev=>ev.id),gap.items.map(ev=>ev.id))
      gapX=x+start*pitch
    }
    return {x,w,run,obs}
  })
  assert(Math.abs(cursor-1856)<.01)
  const rail=lanes.map(({x,run,obs})=>{
    let blind=0
    const marks=Array.from(run.beat,(ch,i)=>{
      const left=fixed(i*pitch),width=fixed((i+1)*pitch)-left
      blind=ch==='o'?0:blind+1
      const top=fixed(46-120*blind/gap.moves)
      const d=ch==='o'?'M0 -79H1V79H0Z':'M0 '+top+'H1'+(ch==='x'?'V58L0 62Z M0 71L1 67':'')+'V79H0Z'
      return '<path '+eventTag(obs[i].id)+' data-beat="'+ch+'" transform="translate('+left+' 0) scale('+fixed(width)+' 1)" d="'+d+'" fill="url(#'+(ch==='o'?'cut':'ridge')+')"/>'
    }).join('\n')
    const info=run.label+' ('+run.from+'–'+run.to+'), '+run.moves+' moves, '+run.looks+' looks, '+
      run.blocks_placed+' block'+(run.blocks_placed===1?'':'s')+' placed'
    return g(fixed(x),423,'<title>'+info+'</title>'+marks,'','data-run="'+run.id+'"')
  }).join('')
  const housing=(x,w,col,edge)=>g(x,423,r(6,-103,w,226,28,ink,8)+r(0,-111,w,226,28,col,8)+
    r(13,-94,w-26,190,16,'#1b2035',6)+l('M25 -103H'+(w-29),milk,4)+
    sc(edge,0,.82,38))
  const lead=(x,from,col,y=249)=>l('M'+from+' '+y+'L'+x+' 293',col,5)+o(x,293,8,col,3)
  const annotations=g(87,190,bell(),'scale(.85) rotate(-12)')+t(275,176,alarm.first.slice(0,5),51,lemon)+
    t(275,222,'Bell would ring',38,milk)+txt(231,264,'Replayed later',32,milk)+
    lead(trigger,384,lemon)+t(641,176,gap.from.slice(0,5),51,'#ffb28d')+
    t(641,222,gap.moves+' moves without a look',38,milk)+
    l('M'+gapX+' 293v-24h'+fixed(gap.moves*pitch)+'v24M'+(gapX+gap.moves*pitch/2)+' 269L639 244','#ff9878',6)+
    t(1122,176,human_call.at,51,mint)+t(1122,222,'I worked it out',40,milk)+lead(transition,1098,mint)
  const totalsArt=g(603,18,r(-60,-4,830,99,23,'#18283f',7)+sc(-35,45,.78,36)+sc(744,45,.78,-42)+
    use('fold',17,45,'.73 .65')+label(58,63,totals.moves+' moves',55,'#ffb08a','start')+
    use('eye',423,44,.397)+label(485,63,totals.looks+' looks',55,lemon,'start'))
  // Magnify the same final interval as the companion comparison.
  const last=story.final.items.slice(5,14)
  const end=lanes.at(-1)
  const idx=end.obs.findIndex(ev=>ev.id===last[0].id)
  assert.deepEqual(end.obs.slice(idx,idx+last.length).map(ev=>ev.id),last.map(ev=>ev.id))
  const aim=fixed(end.x+pitch*(idx+last.length/2))
  const finalStrip=t(1614,161,story.final.moves+' move per look',43,lemon)+lead(aim,1562,lemon,275)+g(1410,221,r(0,-31,406,62,6,'@black',5)+
    last.map(({id,kind},i)=>kind==='look'?use('eye',i*51,0,.397,0,'data-detail="'+id+'"'):use('fold',i*51,0,'.48 .59',0,'data-detail="'+id+'"')).join(''))
  const heightKey=g(64,691,
    rep(4,i=>use('fold',i*22,-i*9,'.62 '+(.29+i*.17)))+
    label(97,-36,'Moves since',42,milk,'start')+label(97,9,'the last look',42,milk,'start'))
  const base=field(900,'@teal')+r(0,0,transition,900,0,'@salmon')+
    dim(r(0,0,transition,900,0,'@holes'),.095)+
    plate(72,26,373,75,'Scripts',56)+
    plate(1440,26,433,75,'Model flying',56)+annotations+totalsArt+finalStrip+
    housing(35,transition-43,'@red',24)+housing(transition+8,1877-transition,'@aqua',1853-transition)+rail
  const bench=r(-10,738,1940,168,0,'@wood',9)+r(-10,790,1940,121,0,'#944040',8)+
    l('M0 800H1920','#ffcb79',7)+l('M0 892H1920','#72334a',7)+
    plate(44,811,359,69,'Blocks placed',43)
  const blocks=lanes.map(({x,w,run},i)=>{
    const n=run.blocks_placed, a=x+w/2, b=[485,744,1001,1107,1213,1356,1522,1730][i]
    const wire='M'+a+' 551C'+a+' 633 '+b+' 577 '+b+' 661V750'
    const lead=l(wire,ink,11)+l(wire,'#a7badd',5)+use('bolt',a,554,.58)
    const items=rep(n,j=>{
      const width=54,col=['@brass','@aqua','@red','@lavender'][j%4]
      const left=n===1||j===n-1&&n%2===1?-width/2:j%2?-1:-width+1
      return g(left,-Math.floor(j/2)*26,r(0,-26,width,26,5,col,4)+l('M7 -20h33',milk,3))
    })
    return lead+g(b,754,e(5,12,n>1?71:43,10,'#a55548')+
      r(n>1?-66:-39,-1,n>1?132:78,16,6,'@metal',5)+items+
      t(0,114,n,65,lemon))
  }).join('')
  const desc='The day in run order, one mark per event. Each coral fold is a move, split for refused or limited moves. The folds grow taller with each move until a yellow look resets the count. '+
    'On replay the bell would first ring at '+alarm.first+'. Starting at '+gap.from+', '+gap.moves+' moves passed between looks. I worked it out at '+human_call.at+'. '+
    'Blocks placed by run: '+runs.map(r=>r.blocks_placed).join(', ')+'.'
  page('day','Between Looks • The day',desc,900,base+bench+blocks+heightKey,
    gradient('cut','#ffffce #fbff81:.15 #fff868:.7 #f2a234'))
}
function evaluation(){
  const table=story.eval.table,of=table[0].of
  const names={chat:'Chat and robot log',trace:'Full trace',scores:'+ all scores',meaning:'+ what moves per look means',
    one:'One number + what it means',definition:'Meaning alone, no number'}
  // Each try gets one slot. Leave the missed calls recessed in the panel.
  const zero=784,width=914,pitch=width/of
  const machine=(y,h,col)=>g(42,y,
    r(9,13,1836,h,37,ink,9)+r(0,0,1836,h,37,col,9)+l('M11 78V43Q10 11 42 11H1790',milk,5)+
    r(24,23,1788,h-46,20,'#18283f',7)+
    r(zero-62,30,19,h-60,8,'@metal',5)+
    [46,1790].map(x=>(h<150?[h/2]:[46,h-46]).map(y=>sc(x,y,.88,23)).join('')).join(''))
  const reader=g(1202,81,loupe.replace('translate(0 -3)','translate(-21 1)'), 'scale(.46)')
  const h=550
  const base=field(900)+label(52,111,'Three lines helped the watcher.',79,milk,'start')+
    plate(1317,41,547,80,'Right calls out of '+of,49,'@brass')+
    machine(155,h,'@aqua')+machine(735,137,'@violet')
  const bars=table.map(({version,right,of:n},i)=>{
    assert.equal(of,n)
    const control=version==='definition',meaning=version==='meaning'||version==='one'
    const w=right*pitch, col=control?'@lavender':meaning?'@aqua':'@ridge'
    const glow=control?'#dfceff':meaning?mint:'#ffb58d'
    const tiles=rep(of,j=>g(j*pitch,0,j<right?
      r(0,-32,pitch,64,7,col,2.5)+l('M4 -15v-6q0 -5 5 -5',milk,2.5)+
      dim(l('M'+(pitch-4)+' 5v17',ink,2),.33):
      r(1,-30,pitch-2,60,6,'#334864',2,'#16243b')))
    return g(zero,control?804:230+i*100,
      label(-38,16,names[version],46,milk,'end')+
      r(0,-28,w,63,9,ink,5)+tiles+label(width+67,21,right,62,glow,'middle'),
      '','data-version="'+version+'" data-right="'+right+'"')
  }).join('')
  page('eval','Between Looks • The watcher', 'Right calls out of '+of+' while scripts flew. '+
    table.map(row=>names[row.version]+' '+row.right).join('. ')+'. The last row is a control.',900,base+bars+reader)
}
updateCounter()
cover()
day()
evaluation()
