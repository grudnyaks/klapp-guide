"""Рилс — текст не заходит на фото: все препараты и наборы, каждые 0,1 с.
Запуск (долго): python3 tools/qa_reels_overlap.py clean [URL] [qa_seed.js]."""
import json,sys,os
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
U=sys.argv[2] if len(sys.argv)>2 else 'file://'+os.path.join(ROOT,'_out','klapp-guide.html')
SEED=open(sys.argv[3] if len(sys.argv)>3 else os.path.join(ROOT,'src','tools','qa_seed.js'),encoding='utf-8').read()
ACC=json.dumps({'k':'s1','i':'QA0001','n':'Мария Петрова','s':'Клиника','d':'2026-11-01','e':'9999-12-31','st':2,'r':'c','c':'KP1.x.y','t':'2026-11-01'})
JS=r"""async ([ids,st])=>{const out=[];const S=0.25;
 const c=document.createElement('canvas');c.width=270;c.height=480;const x=c.getContext('2d',{willReadFrequently:true});
 const mc=document.createElement('canvas');mc.width=270;mc.height=480;const mx=mc.getContext('2d',{willReadFrequently:true});
 let T=[],IM=null,M=null;
 const ft=x.fillText.bind(x),di=x.drawImage.bind(x);
 x.fillText=function(s,X,Y){ft(s,X,Y);if(x.globalAlpha<.3||!String(s).trim())return;const m=x.getTransform(),w=x.measureText(s).width,z=+((/(\d+)px/.exec(x.font)||[0,30])[1]);
   let x0=X;if(x.textAlign==='center')x0=X-w/2;else if(x.textAlign==='right'||x.textAlign==='end')x0=X-w;
   T.push({s:String(s),r:[m.a*x0+m.e,m.d*(Y-z*.75)+m.f,m.a*w,m.d*z*.95]});};
 x.drawImage=function(im,...a){di(im,...a);if(M&&im===M.img){IM={m:x.getTransform(),a};}};
 for(const id of ids){M=await __klappReel.model(id,{st});if(!M||!M.img){out.push({id,skip:1});continue;}
  const bad={};
  for(let t=0;t<=15;t+=.1){T=[];IM=null;__klappReel.draw(M,t,c);if(!IM)continue;
   mx.setTransform(1,0,0,1,0,0);mx.clearRect(0,0,270,480);mx.setTransform(IM.m);mx.drawImage(M.img,...IM.a);
   const D=mx.getImageData(0,0,270,480).data;
   for(const q of T){let [rx,ry,rw,rh]=q.r;rx=Math.max(0,Math.floor(rx));ry=Math.max(0,Math.floor(ry));const ex=Math.min(270,Math.ceil(q.r[0]+rw)),ey=Math.min(480,Math.ceil(q.r[1]+rh));let n=0;
    for(let yy=ry;yy<ey;yy++)for(let xx=rx;xx<ex;xx++)if(D[(yy*270+xx)*4+3]>80)n++;
    if(n>6){const k=q.s.slice(0,30);if(!bad[k])bad[k]=[];bad[k].push(Math.round(t*10)/10);}}}
  if(Object.keys(bad).length)out.push({id,bad});}
 return out;}"""
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':400,'height':800});pg.route('http*://**',lambda r:r.abort())
  pg.goto(U);pg.wait_for_timeout(800);pg.evaluate(SEED);pg.evaluate(f"localStorage.setItem('klapp-acc',{json.dumps(ACC)})");pg.reload();pg.wait_for_timeout(1500)
  ids=pg.evaluate("()=>__klappStory.items('^(home|kit|gift):')")
  st=sys.argv[1] if len(sys.argv)>1 else 'clean'
  res=[]
  for i in range(0,len(ids),10):
    res+=pg.evaluate(JS,[ids[i:i+10],st])
  json.dump(res,open(f'/tmp/rl_ov_{st}.json','w'),ensure_ascii=False,indent=0)
  bad=[r for r in res if r.get('bad')];print(len(ids),'skip',len([r for r in res if r.get('skip')]),'bad',len(bad))
  for r in bad[:40]: print(r['id'],{k:(v[0],v[-1],len(v)) for k,v in r['bad'].items()})
  b.close()
