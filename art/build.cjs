// With npm run show running and playwright installed, run node art/build.cjs [cover social moves day how-it-works eval].
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const {writeFileSync,mkdtempSync,statSync}=require('node:fs');
const {execFileSync}=require('node:child_process');
const {resolve}=require('node:path');
const shots=mkdtempSync(resolve(require('node:os').tmpdir(),'art-'));
const names=process.argv.slice(2);
const assets=['cover','social','moves','day','how-it-works','eval'];
if(!names.length) names.push(...assets);
if(names.some(name=>!assets.includes(name)))throw Error('Choose from '+assets.join(', '));
const encode=`
from PIL import Image
from pathlib import Path
from sys import argv
out=Path(argv[1])
if out.suffix=='.gif':
    # One fixed ink palette, including the antialiased edges of the four inks.
    palette=Image.new('P',(1,1))
    colors=[(14,11,14),(255,41,28),(255,251,237),(255,237,50)]
    for i,a in enumerate(colors[:4]):
        for b in colors[:i]:
            colors.extend(tuple(round(x+(y-x)*j/12) for x,y in zip(a,b)) for j in range(1,12))
    palette.putpalette([v for rgb in colors for v in rgb])
    frames=[Image.open('frame-%03d.png'%i).convert('RGB').quantize(palette=palette,dither=0) for i in range(int(argv[2]))]
    frames[0].save(out,save_all=True,append_images=frames[1:],duration=80,loop=0,optimize=False)
else:
    im=Image.open(out.name).convert('RGB')
    im.quantize(256,dither=0).save(out,optimize=True)
im=Image.open(out)
im.convert('RGB').resize((360,round(im.height*360/im.width)),Image.Resampling.LANCZOS).save(out.stem+'-360.png')
`;
(async()=>{
  const browser=await chromium.launch({args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
  try{
    for(const name of names){
      const page=await browser.newPage();
      page.on('pageerror',e=>console.error(e));
      await page.goto((process.env.ART_URL||'http://localhost:4300')+'/art/index.html?'+name);
      await page.waitForFunction(()=>window.ready);
      const count=await page.evaluate(()=>window.framesCount||1);
      const out=resolve(__dirname,name+(count>1?'.gif':'.png'));
      for(let i=0;i<count;i++){
        const png=await page.evaluate(i=>{
          window.draw?.(i);
          return document.querySelector('#page').toDataURL().split(',')[1];
        },i);
        writeFileSync(resolve(shots,count===1?name+'.png':'frame-'+String(i).padStart(3,'0')+'.png'),Buffer.from(png,'base64'));
      }
      await page.close();
      execFileSync('/usr/bin/python3',['-c',encode,out,String(count)],{cwd:shots});
      const size=statSync(out).size;
      console.log(name,size);
      if(size>=(count>1?5000000:700000))throw Error('Over budget: '+name);
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
