// The two paper paths carry the same slice of the same run.
export function bench(story){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.id='bench';
  svg.setAttribute('viewBox','0 0 1920 1080');
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label','Day logs replayed locally in Langfuse. Our code counts moves per look. The experiment compares watcher advice with and without scores at the same checkpoint.');
  function ramp(id,colors,axis='x2="0" y2="1"'){
    return '<linearGradient id="'+id+'" '+axis+'>'+colors.split(' ').map((c,i,l)=>'<stop offset="'+(i/(l.length-1))+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>';
  }
  const h='x2="1" y2="0"',diag='x2=".4" y2="1"';
  const defs=[
    ramp('edge','dffaff 837fda 49447f 131442 504998 dcd9ff 7974df 252064 100621 865aae 6d44bf fce9ff',h),
    ramp('case','fff9ed cdc9ff 9393ff 6556dd 4533b4 291d85 2c1855'),
    ramp('face','5659ae 22246b 161337 161335 291252 67419c',diag),
    ramp('inox','221349 f3eeff 9693ec fefcff b7adff 544dab 353177 211239 8275c6 ffe9ff 5958bc'),
    ramp('hot','fffddc ffbb5e ff615d ff376b a8105c 5c1460 ff5b93'),
    ramp('oil','e6eaff 8488ff 402af1 29168e 4524b8 e391e4'),
    ramp('paper','9386b5 fffdf0 fffceb f9ebfc e5ddfe b3a9eb faf3ff fffdee'),
    ramp('gold','fffbd4 fbff81 f9e64a f99447 a83657 e84257 fff973'),
    ramp('slip','ffe965 ffffb4 fcff79 f3d84f f39440',diag),
    ramp('flow','b6a7ff eee8ff ffffff ffacba ff6373',h)
  ].join('');
  const rect=(x,y,w,h,r,fill,attr='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" '+attr+'/>';
  const group=(x,y,items,attr='')=>'<g transform="translate('+x+' '+y+')" '+attr+'>'+items+'</g>';
  const label=(x,y,t,s=48,c='#fffaed',face='Sora')=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" font-family="'+face+'" font-size="'+s+'" font-weight="'+(face==='Sora'?800:500)+'" letter-spacing="'+(face==='Sora'?-.024*s:0)+'" fill="'+c+'">'+t+'</text>';
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const bulb=(x,y,r,color)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
  const shadow='filter="url(#shade)"';
  const bolt=(x,y)=>group(x,y,bulb(0,1,10,'url(#inox)')+bulb(0,0,8,'#241542')+rect(-6,-1,12,2,1,'#bbb4de','transform="rotate(-33)"'));
  const arrow=(x,y,w)=>group(x,y,'<path d="M0 0H'+w+'m-24 -22 24 22 -24 22" fill="none" stroke="#fbff81" stroke-linejoin="round" stroke-linecap="round" stroke-width="10"/>');
  const run=story.runs.find(r=>r.id===story.gap.run);
  const strip=run.beat.slice(0,64);
  const print=(x,t)=>group(x,503,
    '<path d="M-96 0H96C96 82 122 137 96 238Q88 266 108 298H-84Q-106 267 -96 238C-70 138 -96 82 -96 0" fill="url(#paper)" stroke="#fffbff" stroke-width="2"/>'+
    label(6,75,t,23,'#27193d')+
    repeat(2,j=>group(12,99+j*65,repeat(32,i=>{
      let v=strip[j*32+i];
      return rect(-76+i*4.8,0,v==='o'?2:3.8,v==='o'?25:44,1,v==='o'?'#372881':'#ef3963');
    })))+
    repeat(15,i=>rect(-73+i*11,264,6,2,1,'#786589')),shadow);
  const slot=x=>rect(x-111,481,222,48,22,'url(#inox)')+rect(x-108,484,216,42,20,'#0d0724')+rect(x-98,492,196,12,5,'url(#hot)');
  // Five log sources on separate spools, with an exposed common axle.
  const reels=group(214,395,
    rect(-26,-169,52,333,16,'url(#edge)')+
    repeat(5,i=>group(0,104-i*51,
      '<ellipse cy="16" rx="110" ry="33" fill="#150e37"/>'+
      '<path d="M-110 -11V13C-110 56 110 56 110 13V-11Z" fill="url(#'+(i%2?'hot':'oil')+')"/>'+
      '<ellipse cy="-13" rx="110" ry="30" fill="url(#case)" stroke="#dceaff" stroke-width="2"/>'+
      '<ellipse cy="-13" rx="94" ry="24" fill="url(#face)"/>'+
      '<ellipse cy="-13" rx="78" ry="18" fill="none" stroke="#9388ee" stroke-width="2"/>'+
      '<ellipse cy="-13" rx="58" ry="12" fill="none" stroke="#9388ee" stroke-width="2"/>'+
      '<ellipse cy="-13" rx="26" ry="8" fill="#0a0621"/>'))+
    rect(-22,-158,44,50,9,'url(#edge)')+'<ellipse cy="-156" rx="22" ry="7" fill="#c6cbff"/>',shadow);
  const printer=
    rect(460,276,570,307,67,'url(#edge)')+
    rect(460,232,570,322,65,'url(#case)','stroke="#cec9ff" stroke-width="3"')+
    rect(476,258,538,282,50,'url(#face)','stroke="#e4e3ff" stroke-width="2"')+
    rect(493,278,504,141,34,'url(#oil)')+
    rect(497,282,496,130,30,'#161337')+
    '<image href="./langfuse-icon.svg" x="671" y="275" width="144" height="144"/>'+
    repeat(10,i=>rect(522+11*i,319,5,57,2.5,'#544797'))+
    repeat(10,i=>rect(864+11*i,319,5,57,2.5,'#544797'))+
    bolt(507,451)+bolt(983,451)+rect(545,447,401,7,3.5,'url(#hot)')+
    slot(630)+slot(860)+print(630,'Trace')+print(860,'Trace + scores');
  const cog=group(235,741,
    repeat(12,i=>rect(-13,-92,26,43,5,'url(#hot)','transform="rotate('+i*30+')"'))+
    bulb(0,0,79,'url(#inox)')+bulb(0,0,73,'url(#hot)')+bulb(0,0,57,'url(#face)')+
    '<path d="M-20 -19 -41 0 -20 19 M20 -19 41 0 20 19 M7 -25 -7 25" fill="none" stroke="#fbff81" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',shadow);
  const ticket=group(1732,390,
    '<path d="M-119 -131H52Q97 -131 97 -81V107H-82V-94Q-82 -131 -119 -131" fill="url(#slip)" stroke="#ffffc6" stroke-width="3"/>'+
    '<path d="M-82 -92H-145Q-141 -131 -115 -131Q-82 -131 -82 -92" fill="url(#hot)"/>'+
    '<path d="M-82 73H132Q132 129 97 129H-117Q-82 124 -82 73" fill="url(#hot)"/>'+
    '<path d="M132 73Q133 129 97 129Q68 129 68 73Z" fill="url(#face)"/>'+
    '<path d="M-34 -57H52 M-34 -30H31 M-34 21H40L19 0 M41 21 19 42" stroke="#36133e" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    shadow);
  svg.innerHTML='<defs>'+defs+'<filter id="shade" x="-40%" y="-40%" width="180%" height="205%"><feDropShadow dx="0" dy="15" stdDeviation="13" flood-color="#0a032a" flood-opacity=".72"/></filter></defs>'+
    label(215,162,'Day logs')+label(745,162,'Langfuse')+label(1320,162,'Watcher')+label(1714,162,'Next step')+
    reels+arrow(354,388,77)+group(0,0,printer,shadow)+arrow(1059,388,84)+arrow(1499,388,76)+ticket+
    label(1103,298,'History',25,'#fff5ee','Mono')+label(1103,331,'so far',25,'#fff5ee','Mono')+
    '<path d="M337 741H348Q381 741 381 691V613Q381 545 422 545H441M417 522L442 545 417 568" stroke="#fbff81" stroke-width="9" stroke-linejoin="round" fill="none"/>'+
    cog+label(235,897,'Moves per look',39)+label(235,943,'Our code',29,'#fbff81','Mono')+
    label(745,912,'Experiment',46)+
    '<path d="M1021 690H1254Q1320 690 1320 624V530M1295 555L1320 530 1345 555" fill="none" stroke="url(#flow)" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>'+
    label(1162,747,'Same checkpoint',27,'#fff8f4','Mono');
  return svg;
}
