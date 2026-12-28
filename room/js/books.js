// The four career books. Spread 1 = the job in facts and a table of contents. Then two spreads per story.
// They live on their own transparent canvas, so the room behind them never has to be drawn again.
import * as T from 'three';
export const jobs=[
 {k:'a',spine:"First PM",y:'2020',c:'#b8482a',ink:'#fff0d6',role:"First Product Manager",co:"Fintecture",when:"August 2020 to October 2022",
  hover:"First product manager at Fintecture. I led the build of its platform for merchants.",
  short:["Merchant accounts carrying over 50% of our volume","In-store payments across 38 Bricoman stores","3 product managers and 2 designers recruited"],
  about:"Fintecture lets businesses get paid by bank transfer. I was its first product manager.",
  facts:[["50%+","of our total volume went through the merchant accounts I integrated."],["38 stores","take bank payments at Bricoman, across France and Spain."],["€22M","in refunds sent by Auchan in 2022, with a tool whose first screens I designed."],["5 hires","3 product managers and 2 designers recruited at Fintecture."]],
  ch:[{t:"One platform for every merchant",
    p:[['The problem',"Fintecture had one tool for online shops and another for developers. Bricoman, a building supplies chain, also needed its staff to request payments in store."],['What made it hard',"I took over the project a few months after joining, with three external developers. Two code bases had to become one, and Bricoman could not launch in its stores before it was ready."],['What I decided',"Rebuild both tools as one. I chose what to keep, what to drop and what to ship first. It covered sign-up, company checks, team access and payment requests that staff send from the counter or a tablet."],["What it cost","I kept the old design to meet the deadline and put the effort into the structure. The screens were refreshed later, piece by piece, on the same foundation."]],
    n:"38 stores",r:"in France and Spain now use the payment requests we shipped with it."},
   {t:"Building merchant accounts",
    p:[['The problem',"Money went straight from the customer’s bank to the shop’s bank. We could not see if it had arrived, and a shop could not refund a customer without logging in to its own bank."],['What made it hard',"No large retailer gives its refund staff access to the company bank account. And in 2021, some major banks did not share the customer’s account number, while others never confirmed the payment."],['What I decided',"Open a wallet in each merchant’s name with Swan, our banking partner. Payments land there, where we can see them, and refunds leave from there. I led the integration, from studying the API to training support."],["What came next","Each wallet required a heavy identity check, which could take days or weeks. We then moved to acquiring accounts, held in Fintecture’s name, that open in one click."]],
    n:"50%+",r:"of our total volume went through wallets and acquiring accounts. Over 30% of large and mid-sized clients had one."}]},
 {k:'b',spine:"Lead PM",y:'2022',c:'#2c6660',ink:'#fdeccb',role:"Lead Product Manager",co:"Fintecture",when:"October 2022 to November 2023",
  hover:"I took over Smart Transfer after a failed launch and made it Fintecture’s largest payment product.",
  short:["€100M a month, one year after I took over","Instant transfers at Alcopa Auction: 5% to 70%","Every product team moved to four-week cycles"],
  about:"I led Smart Transfer: the customer pays by bank transfer, and the shop automatically knows which order is paid.",
  facts:[["€100M","a month on Smart Transfer, a year after I took it over at zero."],["5% to 70%","share of transfers that are instant at our client Alcopa Auction."],["1 click","to open a merchant account. It used to take days or weeks."],["4 weeks","per cycle for every product team, in place of two-week sprints."]],
  ch:[{t:"Restarting a failed launch",
    p:[['The problem',"Many customers prefer an ordinary bank transfer. The shop then has to find which order it pays for. Smart Transfer was built to do that automatically."],['What made it hard',"The first launch had failed. Transfers were not matched to orders, and some account numbers were never created. After months of work there were zero payments, and the company wanted it fixed fast."],['What I decided',"I asked for a small team: two developers, a designer, marketing and sales. I designed new matching rules, gave each payer their own account number, and restarted with one test merchant."],["What it cost","I ran the daily operations myself for the first months. Support took over once matching was reliable and our internal tool was clear enough for anyone to use."]],
    n:"€100M a month",r:"One year later, it was the largest of our payment products."},
   {t:"One transfer to buy a car",
    p:[['The problem',"Alcopa Auction sells 165,000 used cars a year. Cards have limits, so some buyers paid with several, sometimes ten. Others sent a transfer and waited for their car."],['What made it hard',"Accounting had to find each of the 350 to 500 daily transfers before the counter could release a car. Matching by amount could not work: buyers win several cars and pay a deposit by card first."],['What I decided',"Give each buyer a personal account number, printed on the invoice, and notify Alcopa the moment money arrives. An instant transfer could then release the car. I designed it with their project team."],["What it cost","We gave up our full payment journey and fitted into Alcopa’s own tools. Cars then left so fast that their logistics team had to reorganize."]],
    n:"5% to 70%",r:"Share of transfers that are instant. Buyers can leave with the car the same day."}]},
 {k:'c',spine:"Director",y:'2023',c:'#e3a03c',ink:'#33210f',role:"Product Director",co:"Fintecture",when:"November 2023 to October 2025",
  hover:"I led a product department of 3 product managers and 3 designers, then Support and Operations as well.",
  short:["250,000 payments a month in September 2025","Support response time cut by 50%","New product managers independent in 3 months"],
  about:"I led a department of 3 product managers and 3 designers, and later Support and Operations as well.",
  facts:[["250,000","payments a month in September 2025. There were 100 when I joined in 2020."],["€5B+","processed in total, for 1.6 million payers."],["-50%","support response time compared with late 2024, at 95% satisfaction."],["+30%","payment conversion on our pay-later product, before we closed it."]],
  ch:[{t:"Closing a product I had improved",
    p:[['The problem',"Our pay-later product let companies pay 30 days after buying. Many buyers gave up between the company check, the identity check and the debit authorization."],['What made it hard',"I measured each step in SQL and we reworked the screens. Conversion rose by 30%. But volumes stayed too low, and every rejected debit still had to be handled by hand."],['What I decided',"I told the CEO we should stop. The product cost too much to run for the volume it brought, and better screens would not change that. He and the founders agreed."],["What it cost","We had invested a lot in it, and clients were using it. I handled the exit: I informed them, negotiated where needed, and closed the last files with Finance and Support."]],
    n:"Shut down",r:"Every client was moved off, and the manual work ended with it."},
   {t:"Training new product managers",
    p:[['The problem',"Two colleagues moved to product from other teams. They knew the company and its clients, and had never done the job."],['What made it hard',"The job itself was new to them, and payments add banks, APIs and regulation on top. A course alone would not be enough. They had to learn while working on real projects."],['What I decided',"I gave each of them a company project from the start, along with a course of about ten chapters and exercises in SQL and prioritization. We followed progress on a skills matrix I designed."],["In practice","We each scored the same 16 skills on our own, then compared and agreed on a score together. That conversation set what to learn next."]],
    n:"3 months",r:"for each to run their team’s daily product work on their own."}]},
 {k:'d',spine:"CPO",y:'2026',c:'#31456b',ink:'#fbeccd',role:"Chief Product Officer",co:"Ekie",when:"January to September 2026",
  hover:"I ran product at Ekie, a legal help service that covers 500,000 employees in France.",
  short:["Lawyers’ document review time cut by 50%","Member mobile app launched","Time from idea to developers cut by 30%"],
  about:"I ran product at Ekie, where works councils pay for employees’ access to a lawyer.",
  facts:[["500,000","employees covered, through 1,000 works councils."],["-30%","time between an idea and its handover to developers."],["-50%","time lawyers spend reviewing a document, with an AI tool."],["Mobile app","launched on iOS and Android for the employees we cover."]],
  ch:[{t:"The AI reads before the lawyer",
    p:[['The problem',"Works councils ask a lawyer to check documents such as a remote work policy. The lawyer commented on each clause by hand, then wrote a summary for the client."],['What made it hard',"We first tried to automate only the summary, and got stuck: we could not predict what notes the AI would have to summarize. I stopped that version and we opened the service without AI."],['What I decided',"Start again with the whole review. The AI comments on each clause, the lawyer corrects, and the summary is drafted from what the lawyer kept. I built the working prototype in Claude Code."],["What it cost","I wanted lawyers to work inside our product. That meant building a document editor, which is more work than exchanging files, but it shows us what they correct."]],
    n:"-50%",r:"time lawyers spend reviewing a document."},
   {t:"AI agents for the product team",
    p:[['The problem',"Developers were ready to build faster than the product team could prepare the work."],['What made it hard',"Each topic needs the same preparation before a developer can start: collect the feedback, study it, design a first version, write the spec. With a small team, that takes time."],['What I decided',"I built AI agents for each of these steps. They sort customer feedback, analyze it, and help prototype screens and write specs. A topic reaches developers with a prototype they can click through."],["In practice","I used them on the mobile app. I studied the existing code and past attempts, then prototyped the design of the whole app in one day. It has since launched on iOS and Android."]],
    n:"-30%",r:"time between an idea and its handover to developers."}]}];
/* a shadow is sampled 17 times per pixel; where the first five agree the other twelve cannot change anything visible, so they are skipped */
{const c=T.ShaderChunk,k='shadowmap_pars_fragment',s=c[k],a=s.indexOf('shadow = (',s.indexOf('SHADOWMAP_TYPE_PCF )')),e=s.indexOf(';',s.indexOf('1.0 / 17.0',a))+1,q=(x,y)=>`texture2DCompare( shadowMap, shadowCoord.xy + vec2( ${x}, ${y} ), shadowCoord.z )`;
 if(a>0&&e>a)c[k]=s.slice(0,a)+`shadow = ( ${[['dx0','dy0'],['dx1','dy0'],['0.0','0.0'],['dx0','dy1'],['dx1','dy1']].map(p=>q(...p)).join(' + ')} ) * 0.2;\nif ( shadow > 0.001 && shadow < 0.999 ) { ${s.slice(a,e)} }`+s.slice(e)}
/* on a phone the pages are printed a little smaller, still sharper than its screen, to spare its memory */
export const PHONE=Math.min(screen.width,screen.height,innerWidth,innerHeight)<560,ONE=()=>innerWidth/innerHeight<.8;const KP=PHONE?.75:1;
export const W=.31,H=.37,TH=.037;const ink='#21160d';
/* pages 3 to 10: picture and title, the problem, the decision, the result */
export const LAST=4,FIRST=[1,3];
const cl=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)};
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const pic=n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=`room/img/${n}.webp`});
const plates=j=>Promise.all([0,1,2].map(n=>pic(j.k+n)));
/* ---------- the ten printed pages ---------- */
const wrap=(x,s,w)=>{const L=[''];for(const q of s.split(' ')){const n=L[L.length-1]?L[L.length-1]+' '+q:q;if(x.measureText(n).width>w)L.push(q);else L[L.length-1]=n}return L};
const para=(x,s,a,y,w,font,lh,c)=>{x.font=font;x.fillStyle=c||ink;x.textAlign='left';for(const l of wrap(x,s,w)){x.fillText(l,a,y);y+=lh}return y};
const PW=1264,PH=1508,sans=(z,b=500)=>`${b} ${z}px Ins,sans-serif`,cap=z=>`400 ${z}px Cap,serif`;
export const CONTENTS=[1030,1180]; // where the two lines of the table of contents sit on the page
const print=(j,n,im)=>tex(cv(PW*KP,PH*KP,x=>{x.scale(KP,KP);const w=PW,h=PH,left=n%2==0,s=n>>1,A=left?100:112,TW=w-212,acc=j.k=='c'?'#8a5506':j.c;x.fillStyle='#fdf4e0';x.fillRect(0,0,w,h);
 
 if(n==0){let y=para(x,j.role,A,196,TW,cap(110),112)-30;x.font=sans(48,600);x.fillStyle=acc;x.fillText(j.co,A,y);y=para(x,j.when,A,y+62,TW,sans(48),60)+34;y=para(x,j.about,A,y,TW,sans(50),64)+30;
  const step=(1420-y)/j.facts.length,X=A+412,w2=TW-412;let f=46;while((x.font=sans(f),Math.max(...j.facts.map(q=>wrap(x,q[1],w2).length))*f*1.17>step-34))f--;
  j.facts.forEach(([b,t],i)=>{const Y=y+i*step;x.fillStyle='#d9c6a0';x.fillRect(A,Y-6,TW,3);x.fillStyle=acc;let z=84;do{x.font=cap(z);z-=3}while(x.measureText(b).width>380);x.fillText(b,A-3,Y+84);para(x,t,X,Y+20+f*.95,w2,sans(f),f*1.17)})}
 if(n==1){x.drawImage(im[0],0,0);x.font=cap(70);x.fillStyle=ink;x.fillText('In this book',A,910);
  let z=66;for(const c of j.ch)do{x.font=cap(z);z-=2}while(x.measureText(c.t).width>TW-90);
  j.ch.forEach((c,i)=>{const Y=CONTENTS[i];x.fillStyle='#d9c6a0';x.fillRect(A,Y-62,TW,3);x.font=cap(66);x.textAlign='right';x.fillStyle=acc;x.fillText(String(FIRST[i]*2+1),A+TW,Y+22);x.textAlign='left';x.font=cap(z+2);x.fillStyle=ink;x.fillText(c.t,A,Y+22)})}
 if(n>1){const c=j.ch[s-1>>1],q=(n-2)%4;
  if(q==0){x.drawImage(im[(s-1>>1)+1],0,0);let z=108;while((x.font=cap(z),wrap(x,c.t,TW).length)>2)z-=3;let W2=TW;const m=wrap(x,c.t,TW).length;while(wrap(x,c.t,W2-20).length==m&&W2>500)W2-=20;para(x,c.t,A,1120,W2,cap(z),z*1.07,acc)}
  if(q==1||q==2){let z=62;const P=q==1?c.p.slice(0,2):c.p.slice(2),tall=()=>(x.font=sans(z),P.reduce((a,p)=>a+wrap(x,p[1],TW).length*z*1.34+150,0));while(tall()>1190)z-=2;let y=196;for(const[a,t]of P){x.font=sans(50,600);x.fillStyle=acc;x.fillText(a,A,y);y=para(x,t,A,y+84,TW,sans(z),z*1.34)+66}}
  if(q==3){x.fillStyle=j.c;x.fillRect(0,0,w,h);x.fillStyle=j.ink;x.font=sans(50,600);x.fillText('The result',A,196);let z=330;while((x.font=cap(z),x.measureText(c.n).width)>TW)z-=4;x.fillText(c.n,A-z*.03,820);x.globalAlpha=.45;x.fillRect(A,880,TW,3);x.globalAlpha=1;para(x,c.r,A,986,TW,sans(66),88,j.ink)}}
 x.font=sans(34);x.fillStyle=n>1&&n%4==1?j.ink:'#6d5a45';x.textAlign=left?'left':'right';x.fillText(String(n+1),left?A:A+TW,h-54);
 const g=x.createLinearGradient(left?w:0,0,left?w-190:190,0);g.addColorStop(0,'rgba(70,44,20,.34)');g.addColorStop(1,'rgba(70,44,20,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}));
/* the closed spine, also used by the room, and the front cover, also used by the list */
export const spine=j=>tex(cv(190,1000,(x,a,b)=>{x.fillStyle=j.c;x.fillRect(0,0,a,b);x.fillStyle=j.ink;for(const y of[44,60,b-66,b-50])x.fillRect(0,y,a,6);x.textAlign='center';x.font='600 38px Ins,sans-serif';x.fillText(j.y,a/2,b-92);x.save();x.translate(a/2,440);x.rotate(Math.PI/2);x.textBaseline='middle';x.font='400 116px Cap,serif';x.fillText(j.spine,0,6);x.restore()}));
export const cover=j=>cv(632,764,(x,w,h)=>{x.fillStyle=j.c;x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,60,0);g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(.55,'rgba(0,0,0,.05)');g.addColorStop(.7,'rgba(0,0,0,.24)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,60,h);
 x.fillStyle=x.strokeStyle=j.ink;x.lineWidth=5;x.strokeRect(84,34,w-118,h-68);x.lineWidth=2;x.strokeRect(96,46,w-142,h-92);x.textAlign='center';let z=136;do{x.font=cap(z);z-=4}while(x.measureText(j.spine).width>w-190);x.fillText(j.spine,(w+50)/2,h/2+20);x.font=sans(42,600);x.fillText(j.co,(w+50)/2,h/2+92);x.fillText(j.y,(w+50)/2,h-92)});
/* the label on the edge of the shelf: the company, and the years spent there */
export const label=(co,when,w)=>cv(w,270,(x,w,h)=>{x.fillStyle='#fff4dd';x.fillRect(0,0,w,h);x.strokeStyle='#b98a3e';x.lineWidth=12;x.strokeRect(6,6,w-12,h-12);x.textAlign='center';x.fillStyle=ink;x.font=cap(128);x.fillText(co,w/2,134);x.font=sans(74,600);x.fillStyle='#5a3c20';x.fillText(when,w/2,226)});
export const QH=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(-1,0,0),new T.Vector3(0,0,-1),new T.Vector3(0,-1,0)));
/* closed, standing, front cover to the reader */
const QF=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,0,-1),new T.Vector3(1,0,0),new T.Vector3(0,-1,0)));
/* on the shelf, spine to the reader, turned a little like the book that is pulled out */
const QS=new T.Quaternion().setFromEuler(new T.Euler(.03,-.34,0)).multiply(QH);
const Lm=(c,o)=>new T.MeshLambertMaterial({color:c,...o});

export function library(canvas,{calm,onclosed}){
 const G=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});G.shadowMap.enabled=true;G.shadowMap.type=T.PCFShadowMap;G.setClearColor(0,0);
 const S=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.05,10),sun=new T.DirectionalLight('#fff1dc',1.75);S.add(cam,new T.HemisphereLight('#fffaf0','#e6d3b8',1.5));
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-.36,right:.36,top:.36,bottom:-.36,near:.1,far:2});sun.shadow.normalBias=.0015;sun.shadow.bias=-.0008;sun.shadow.radius=3;cam.add(sun,sun.target);
 const made=[],qr=new T.Quaternion(),pr=new T.Vector3();let tilt=[0,0,0,0];
 const mk=(geo,m,x,y,z,p)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
 function make(i,im){if(made[i])return made[i];const j=jobs[i],g=new T.Group();g.visible=false;cam.add(g);const cm=Lm(j.c),pm=Lm('#f1e6cf'),pages=[0,1,2].map(n=>print(j,n,im)),paper=(t,o)=>Lm('#fff',{map:t,emissive:'#fff',emissiveMap:t,emissiveIntensity:.08,...o});
  const halves=[-1,1].map(s=>{const h=new T.Group();g.add(h);mk(new T.BoxGeometry(W+.006,.005,H+.012),cm,s*(W+.006)/2,-TH,0,h);mk(new T.BoxGeometry(W-.006,TH-.006,H-.006),pm,s*(W-.006)/2,-TH/2,0,h);const pl=mk(new T.PlaneGeometry(W-.006,H-.006),paper(pages[s<0?0:1]),s*(W-.006)/2,-.0022,0,h);pl.rotation.x=-Math.PI/2;pl.castShadow=false;h.pl=pl;return h});
  const fc=mk(new T.PlaneGeometry(W+.006,H+.012),Lm('#fff',{map:tex(cover(j))}),-(W+.006)/2,-TH-.0028,0,halves[0]);fc.quaternion.copy(QH);fc.receiveShadow=false;
  const sp=new T.Group();g.add(sp);mk(new T.BoxGeometry(TH*2+.005,.005,H+.012),cm,0,0,0,sp);const st=mk(new T.PlaneGeometry(TH*2+.002,H+.008),Lm('#fff',{map:spine(j)}),0,-.003,0,sp);st.quaternion.copy(QH);st.receiveShadow=false;
  /* the page that turns: front and back share their shape, the back is printed the other way round */
  const leaf=new T.Group();g.add(leaf);const lg=new T.PlaneGeometry(W-.006,H-.006,14,1),bg=lg.clone();bg.setAttribute('position',lg.attributes.position);bg.setAttribute('normal',lg.attributes.normal);{const u=bg.attributes.uv;for(let q=0;q<u.count;q++)u.setX(q,1-u.getX(q))}
  const lf=mk(lg,paper(pages[1],{side:T.FrontSide}),0,0,0,leaf),lb=mk(bg,paper(pages[2],{side:T.BackSide}),0,0,0,leaf);leaf.visible=false;
  const bend=v=>{const a=lg.attributes.position,n=14,w=(W-.006)/n;let X=0,Y=-.0019+.004*Math.sin(v*3.1416);for(let c=0;c<=n;c++){for(let r=0;r<2;r++)a.setXYZ(r*(n+1)+c,X,Y,(r?1:-1)*(H-.006)/2);const th=.02+(Math.PI-.04)*v+(c/n-.35)*-1.25*Math.sin(v*3.1416);X+=w*Math.cos(th);Y+=w*Math.max(-.02,Math.sin(th))}a.needsUpdate=true;lg.computeVertexNormals()};
  return made[i]={j,i,im,g,halves,sp,leaf,lf,lb,bend,pages,u:0,on:false,v:0,to:0,home:new T.Vector3()}}
 const page=(b,n)=>b.pages[n]??=print(b.j,n,b.im),send=t=>{G.initTexture(t);t.image.width=t.image.height=1};
 canvas.addEventListener('webglcontextlost',()=>location.reload());
 const v3=new T.Vector3(),show=(m,t)=>{if(m.material.map!=t)m.material.map=m.material.emissiveMap=t};
 function pose(b,dt){let live=false;const to=b.on?2:0;if(b.u!=to){b.u=calm?to:b.on?Math.min(to,b.u+dt*1.25):Math.max(0,b.u-dt*2.4);live=true}
  if(b.v!=b.to){const d=dt/.85*Math.max(1,Math.abs(b.to-b.v)*.9);b.v=calm?b.to:b.v<b.to?Math.min(b.to,b.v+d):Math.max(b.to,b.v-d);live=true}
  const u=b.u,m=ease(u/1.1),o=ease((u-.55)/1.2);b.g.visible=u>0;if(!b.g.visible)return live;
  b.g.position.copy(b.home).lerp(pr,m);b.g.position.z+=.07*Math.sin(m*3.1416);b.g.quaternion.copy(QS).slerp(QF,ease(u/.62)).slerp(qr,ease((u-.12)/.98));
  if(m==1&&!calm){tilt[0]+=(tilt[2]-tilt[0])*Math.min(1,dt*7);tilt[1]+=(tilt[3]-tilt[1])*Math.min(1,dt*7);if(Math.abs(tilt[2]-tilt[0])+Math.abs(tilt[3]-tilt[1])>.002)live=true;b.g.rotateX(tilt[1]*.03);b.g.rotateZ(-tilt[0]*.012)}
  const th=(1-o)*Math.PI/2+.02*o;b.halves[0].rotation.z=-th;b.halves[1].rotation.z=th;b.sp.position.y=-.004-(TH-.003)*o;
  const s=Math.min(LAST,Math.floor(b.v)),f=b.v-s;b.leaf.visible=f>0;show(b.halves[0].pl,page(b,2*s));show(b.halves[1].pl,page(b,f>0?2*s+3:2*s+1));if(f>0){show(b.lf,page(b,2*s+1));show(b.lb,page(b,2*s+2));b.bend(ease(f))}
  return live}
 /* the open book fills the free space between the title and the buttons, almost flat so that it reads like a page */
 let VW=1,VH=1,hi=1,lo=1,sx=0,sT=0;/* on a phone one page fills the screen: the book slides from one to the other */const TILT=1.49;
 function fit(){VW=innerWidth;VH=innerHeight;cam.aspect=VW/VH;const narrow=ONE(),low=VH<500,top=narrow?72:low?10:84,bot=narrow?124:low?64:78,side=narrow?5:22,X=narrow?W/2+.004:W+.006,tn=Math.tan(cam.fov*Math.PI/360);qr.setFromEuler(new T.Euler(TILT,0,0));let d=.35;const pts=[[-X,-.02,-H/2-.006],[X,-.02,-H/2-.006],[-X,-.02,H/2+.006],[X,-.02,H/2+.006]];for(;d<3;d+=.005){let t=-9,b=9,r=0;for(const p of pts){v3.set(...p).applyQuaternion(qr);const z=d-v3.z,y=v3.y/z/tn,x=Math.abs(v3.x)/z/tn/cam.aspect;t=Math.max(t,y);b=Math.min(b,y);r=Math.max(r,x)}const hpx=(t-b)*VH/2;if(hpx<VH-top-bot&&r*VW/2<VW/2-side){const mid=(top+(VH-bot))/2,want=1-2*mid/VH;pr.set(0,(want-(t+b)/2)*d*tn,-d);break}}
  sun.position.set(-.55,.6,-pr.z*-1+.75);sun.position.set(-.45,pr.y+.55,pr.z+.75);sun.target.position.copy(pr);cam.updateProjectionMatrix();hi=Math.min(devicePixelRatio||1,2);if(!fit.ok){lo=hi;fit.ok=1}lo=Math.min(lo,hi);ratio(lo)}
 let cur=0;const ratio=r=>{cur=r;G.setPixelRatio(r);G.setSize(VW,VH,false)};
 let run=false,last=0,slow=0;const alive=()=>made.some(b=>b&&(b.on||b.u>0));
 function draw(dt){let live=false;if(sx!=sT){const e=calm?1:1-Math.exp(-dt*7.5);sx+=(sT-sx)*e;if(Math.abs(sT-sx)<.0004)sx=sT;else live=true}pr.x=sx;sun.position.x=-.45+sx;sun.target.position.x=sx;for(const b of made)if(b)live=pose(b,dt)||live;G.render(S,cam);return live}
 function loop(now){const gap=now-last;last=now;const dt=Math.min(.05,gap/1000||.016);
  if(gap>30&&gap<300){if(++slow>8&&lo>Math.min(1.25,hi)){lo=Math.max(Math.min(1.25,hi),lo*.85);slow=0}}else slow=0;
  if(cur!=lo)ratio(lo);const was=alive(),live=draw(dt);if(!alive()&&was){run=false;canvas.style.visibility='hidden';onclosed();return}
  if(live)requestAnimationFrame(loop);else run=false}
 const kick=()=>{if(run)return;run=true;last=performance.now();requestAnimationFrame(loop)};
 fit();
 return{cam,made,fit(){fit();if(alive()&&!run)draw(0)},
  /* prepares one book ahead of time so that opening it never waits, and frees the ones far from it */
  async warm(i){if(made[i]?.ready)return;const b=made[i]||make(i,await plates(jobs[i]));for(const t of b.pages)if(t.image.width>1)send(t),await new Promise(r=>setTimeout(r));const o=b.g.visible;b.g.visible=b.leaf.visible=true;const p=G.compileAsync(S,cam);b.g.visible=o;b.leaf.visible=false;await p;b.ready=1},
  /* the other pages are printed one by one while the first ones are read */
  async rest(i){const b=made[i];for(let n=3;n<10;n++){await new Promise(r=>setTimeout(r,PHONE?30:90));if(!b.on)return;if(!b.pages[n])send(page(b,n))}},
  /* the whole book at once, during the loading screen */
  async all(i,step){const b=make(i,await plates(jobs[i]));for(let n=0;n<10;n++){send(page(b,n));step();await new Promise(r=>setTimeout(r))}await this.warm(i);canvas.style.visibility='hidden';b.u=2;b.v=.5;b.on=true;pose(b,0);G.render(S,cam);b.u=b.v=b.to=0;b.on=false;b.leaf.visible=b.g.visible=false;G.render(S,cam)},
  forget(i){made.forEach((b,n)=>{if(b&&Math.abs(n-i)>1&&!b.on&&b.u==0){cam.remove(b.g);b.g.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});b.pages.forEach(t=>t.dispose());delete made[n]}})},
  /* box = where the closed cover sits on the screen */
  open(i,box){if(!alive())fit();const b=made[i];made.forEach(q=>q&&q!=b&&(q.on=false));this.home(i,box);if(b.u==0)b.v=b.to=0;b.on=true;canvas.style.visibility='visible';kick()},
  home(i,box){const b=made[i],tn=Math.tan(cam.fov*Math.PI/360),d=(H+.012)/2/tn/(box.height/VH);b.home.set(((box.x+box.width/2)/VW*2-1)*d*tn*cam.aspect,(1-(box.y+box.height/2)/VH*2)*d*tn,-d)},
  side(s,now){sT=ONE()?(s?-W/2:W/2):0;if(now||!alive())pr.x=sx=sT;else kick()},
  /* a phone keeps only the first pages of the books that are closed */
  trim(i){made.forEach((b,n)=>{if(b&&n!=i&&!b.on&&b.u==0)b.pages.forEach((t,k)=>{if(k>2){t.dispose();delete b.pages[k]}})})},
  close(){made.forEach(b=>b&&(b.on=false));kick()},
  turn(v){const b=made.find(q=>q&&q.on);if(b){b.to=v;kick()}},
  lean(x,y){tilt[2]=x;tilt[3]=y;if(made.some(b=>b&&b.on&&b.u>=2))kick()},
  /* what is under the pointer: which side of the book, and how far down the page (0 to 1) */
  at(x,y){const b=made.find(q=>q&&q.on);if(!b||b.u<2)return null;const r=new T.Raycaster();cam.updateMatrixWorld();r.setFromCamera(new T.Vector2(x/VW*2-1,1-y/VH*2),cam);const h=r.intersectObjects(b.halves.map(q=>q.pl))[0];return h?{side:h.object==b.halves[0].pl?0:1,y:1-h.uv.y}:null},
  get busy(){return run},still(i,u,v){const b=made[i];Object.assign(b,{on:true,u,v,to:v});for(const q of made)if(q&&q!=b)q.u=0,q.on=false,q.g.visible=false;canvas.style.visibility='visible';ratio(hi);sx=sT;pr.x=sx;pose(b,0);G.render(S,cam)}}}
