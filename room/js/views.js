// Four hand-drawn window views, 1024 x 1280, in the flat style of the room. Drawn from photographs of the real places.
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},re=s=>seed=s,pickc=a=>a[rnd()*a.length|0];
const sky=(x,w,h,st)=>{const g=x.createLinearGradient(0,0,0,h);st.forEach(([o,c])=>g.addColorStop(o,c));x.fillStyle=g;x.fillRect(0,0,w,h)};
const poly=(x,c,...p)=>{x.fillStyle=c;x.beginPath();p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fill()};
const sun=(x,X,Y,r,c)=>{const g=x.createRadialGradient(X,Y,0,X,Y,r*7);g.addColorStop(0,`rgba(${c},1)`);g.addColorStop(.125,`rgba(${c},1)`);g.addColorStop(.15,`rgba(${c},.4)`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(X-r*7,Y-r*7,r*14,r*14)};
const cloud=(x,X,Y,s,c)=>{x.fillStyle=c;x.beginPath();for(const[a,b,r]of[[0,0,20],[26,-9,26],[58,-4,22],[84,2,15]])x.arc(X+a*s,Y+b*s,r*s,0,7);x.rect(X-14*s,Y+2*s,110*s,16*s);x.fill()};
export function sete(x,w,h){re(11);sky(x,w,820,[[0,'#6fa9c9'],[.45,'#f2cfa4'],[.86,'#ffdca6'],[1,'#ffe3b4']]);x.save();x.translate(0,150);x.scale(.667,.667);w=1537;h=1696;sun(x,700,520,40,'255,244,212');
 cloud(x,430,250,1.5,'rgba(255,240,218,.55)');cloud(x,820,180,1.1,'rgba(255,240,218,.45)');cloud(x,560,430,.8,'rgba(255,240,218,.5)');
 const VX=850,VY=770,k=X=>(VX-X)/VX,top=(X,t)=>VY-t*k(X),bot=(X,b)=>VY+b*k(X);
 /* Mont Saint-Clair, with its chapel, behind the roofs */
 x.fillStyle='#8f9a72';x.beginPath();x.moveTo(0,420);x.bezierCurveTo(170,330,330,352,470,470);x.bezierCurveTo(600,590,720,700,860,770);x.lineTo(0,790);x.fill();
 for(let i=0;i<34;i++){const X=150+rnd()*470,Y0=370+Math.pow(Math.max(0,X-250)/620,1.35)*430+26+rnd()*60;x.fillStyle=pickc(['#f6e8cc','#f0d3ac','#e9c39c']);const s=9+rnd()*9;x.fillRect(X,Y0,s*1.4,s);x.fillStyle='#c06a48';x.fillRect(X-1,Y0-3,s*1.4+2,4)}
 x.save();x.translate(-60,28);x.fillStyle='#f8edd6';x.fillRect(318,318,34,46);x.fillRect(346,286,15,82);poly(x,'#c06a48',[314,320],[335,302],[356,320]);x.fillStyle='#5d5140';x.fillRect(352.5,262,2.4,26);x.fillRect(347,270,13,2.4);x.restore();
 /* far quay, open sea and the lighthouse */
 x.fillStyle='#5b9aac';x.fillRect(700,764,900,30);x.fillStyle='#d9bd94';x.fillRect(842,760,190,9);poly(x,'#fbf1de',[926,762],[931,668],[948,668],[953,762]);x.fillStyle='#c8442f';x.fillRect(929.5,652,20,17);poly(x,'#c8442f',[928,652],[939.5,638],[951,652]);x.fillStyle='#c8442f';x.fillRect(928.6,706,22,14);
 /* the canal */
 const wg=x.createLinearGradient(0,772,0,h);wg.addColorStop(0,'#f0c795');wg.addColorStop(.1,'#8fb9b4');wg.addColorStop(.34,'#3f8798');wg.addColorStop(1,'#1c5468');x.fillStyle=wg;x.fillRect(0,774,w,h);
 /* the façades of the quay, in perspective */
 const cols=['#f3dfb8','#e58f63','#f6ead2','#dd7a58','#f0c06f','#e9a98c','#f7e6c4','#d9694c','#efcf96','#f3b48a','#f6ead2'];
 let X=-60,n=0;const wide=[190,150,132,112,96,80,66,56,46,38,30],tall=[470,420,455,400,440,395,430,390,420,380,400],F=[];
 for(;n<11;n++){const a=X,b=X+wide[n]*.92;F.push([a,b,tall[n],cols[n]]);X=b}
 const wall=(a,b,t,c,flip)=>{const Q=(u,v)=>{const X=a+(b-a)*u,Y=top(X,t)+(bot(X,62)-top(X,t))*v;return[X,flip?2*bot(X,118)-Y:Y]};
  poly(x,c,Q(0,0),Q(1,0),Q(1,1),Q(0,1));if(flip)return;
  poly(x,'rgba(120,60,40,.13)',Q(.86,0),Q(1,0),Q(1,1),Q(.86,1));
  const fl=5,cn=b-a>90?4:b-a>54?3:2;
  poly(x,'rgba(110,62,44,.32)',Q(0,.8),Q(1,.8),Q(1,.812),Q(0,.812));
  const sh=pickc(['#3f7f86','#5c8f7d','#7fa3a6','#4c6f8d','#8a5a44']);
  for(let j=0;j<fl;j++)for(let i=0;i<cn;i++){const u=(i+.5)/cn,wu=.24/cn,v0=.07+j*.19,vh=j==fl-1?.15:.125;if(j==fl-1){poly(x,pickc(['#4a3a34','#365a5c','#6b3a2c']),Q(u-wu*1.4,v0-.01),Q(u+wu*1.4,v0-.01),Q(u+wu*1.4,.995),Q(u-wu*1.4,.995));poly(x,pickc(['#c8442f','#f6ead2','#e0a03c','#2c6660']),Q(u-wu*1.8,v0-.02),Q(u+wu*1.8,v0-.02),Q(u+wu*2,v0+.03),Q(u-wu*2,v0+.03));continue}
   poly(x,rnd()<.14?'#ffd98a':'#4a5a62',Q(u-wu,v0),Q(u+wu,v0),Q(u+wu,v0+vh),Q(u-wu,v0+vh));poly(x,sh,Q(u-wu*1.95,v0),Q(u-wu,v0),Q(u-wu,v0+vh),Q(u-wu*1.95,v0+vh));poly(x,sh,Q(u+wu,v0),Q(u+wu*1.95,v0),Q(u+wu*1.95,v0+vh),Q(u+wu,v0+vh));
   if(j==1||j==2)poly(x,'rgba(40,34,34,.75)',Q(u-wu*2.1,v0+vh*.72),Q(u+wu*2.1,v0+vh*.72),Q(u+wu*2.1,v0+vh+.008),Q(u-wu*2.1,v0+vh+.008))}
  /* cornice and tiled roof */
  poly(x,'#fbf1de',Q(-.02,-.012),Q(1.01,-.012),Q(1.01,.012),Q(-.02,.012));const r=30*k((a+b)/2);poly(x,'#b9593a',[a-2,top(a,t)-3],[a+(b-a)*.1,top(a,t)-r],[a+(b-a)*.94,top(b,t)-r*.9],[b+1,top(b,t)-3]);x.fillStyle='#d98a63';x.fillRect(a+(b-a)*.3,top(a+(b-a)*.3,t)-r*1.6,Math.max(3,(b-a)*.07),r)};
 x.save();x.globalAlpha=.26;for(const[a,b,t,c]of F)wall(a,b,t*.9,c,1);x.restore();
 for(const[a,b,t,c]of F)wall(a,b,t,c);
 /* the quay */
 poly(x,'#e4c9a0',[-5,bot(-5,60)],[X,bot(X,60)],[X+60,VY+8],[-5,bot(-5,104)]);poly(x,'#a98b69',[-5,bot(-5,102)],[X+60,VY+7],[X+60,VY+11],[-5,bot(-5,128)]);
 for(let i=0;i<9;i++){const X=20+i*76,s=k(X);x.fillStyle='#4a3a34';x.fillRect(X,bot(X,98)-15*s,7*s,16*s)}
 for(const[X,c]of[[96,'#c8442f'],[250,'#31456b'],[390,'#f0c06f'],[500,'#2c6660']]){const s=k(X)*1.05,Y=bot(X,84);x.fillStyle=c;x.beginPath();x.roundRect(X,Y-26*s,74*s,20*s,7*s);x.fill();x.beginPath();x.roundRect(X+15*s,Y-40*s,42*s,20*s,8*s);x.fill();x.fillStyle='#cfe3e4';x.fillRect(X+20*s,Y-36*s,15*s,10*s);x.fillRect(X+38*s,Y-36*s,13*s,10*s);x.fillStyle='#2a2422';for(const q of[17,57]){x.beginPath();x.arc(X+q*s,Y-6*s,7*s,0,7);x.fill()}}
 /* light on the water */
 for(let i=0;i<900;i++){const t=Math.pow(rnd(),1.5),Y=782+t*900;x.fillStyle=rnd()<.6?`rgba(255,232,186,${.16+rnd()*.42*(1-t)})`:`rgba(18,66,84,${.1+rnd()*.2})`;x.fillRect(715+(rnd()-.5)*(130+t*1250),Y,8+t*66*rnd(),1.4+t*4.4)}
 /* fishing boats along the quay */
 const boat=(X,Y,s,c,cab)=>{x.fillStyle='rgba(12,48,62,.35)';x.beginPath();x.ellipse(X+8*s,Y+17*s,100*s,11*s,0,0,7);x.fill();x.fillStyle=c;x.beginPath();x.moveTo(X-92*s,Y-24*s);x.quadraticCurveTo(X-10*s,Y-4*s,X+98*s,Y-44*s);x.quadraticCurveTo(X+84*s,Y+2*s,X+60*s,Y+16*s);x.lineTo(X-74*s,Y+16*s);x.closePath();x.fill();x.fillStyle='#fbf1de';x.beginPath();x.moveTo(X-92*s,Y-24*s);x.quadraticCurveTo(X-10*s,Y-4*s,X+98*s,Y-44*s);x.lineTo(X+96*s,Y-36*s);x.quadraticCurveTo(X-10*s,Y+5*s,X-90*s,Y-15*s);x.fill();
  if(cab){x.fillStyle='#fbf1de';x.fillRect(X-48*s,Y-62*s,48*s,46*s);x.fillStyle='#4a5a62';x.fillRect(X-42*s,Y-56*s,15*s,15*s);x.fillRect(X-22*s,Y-56*s,15*s,15*s);x.fillStyle=c;x.fillRect(X-53*s,Y-69*s,58*s,8*s);x.strokeStyle='#5d4433';x.lineWidth=4*s;x.beginPath();x.moveTo(X+14*s,Y-14*s);x.lineTo(X+14*s,Y-126*s);x.moveTo(X+14*s,Y-104*s);x.lineTo(X+68*s,Y-60*s);x.stroke();x.lineWidth=1.4*s;x.beginPath();x.moveTo(X+14*s,Y-126*s);x.lineTo(X+96*s,Y-42*s);x.moveTo(X+14*s,Y-126*s);x.lineTo(X-88*s,Y-22*s);x.stroke();poly(x,'#e0a03c',[X+14*s,Y-126*s],[X+34*s,Y-119*s],[X+14*s,Y-112*s])}};
 boat(640,806,.3,'#c8442f',1);boat(560,828,.42,'#31456b',1);boat(420,868,.62,'#2c6660',1);
 /* the jousting boat, red, with the jouster standing on the tintaine */
 const J=(X,Y,s)=>{x.save();x.translate(X,Y);x.scale(s,s);x.fillStyle='rgba(12,48,62,.35)';x.beginPath();x.ellipse(0,26,235,16,0,0,7);x.fill();
  x.strokeStyle='#8a5a3a';x.lineWidth=5;for(let i=0;i<6;i++){x.beginPath();x.moveTo(-150+i*42,-26);x.lineTo(-196+i*42,34);x.stroke()}
  x.fillStyle='#fbf1de';x.beginPath();x.moveTo(-214,-46);x.quadraticCurveTo(-20,-2,212,-34);x.quadraticCurveTo(196,14,150,28);x.lineTo(-160,28);x.quadraticCurveTo(-204,8,-214,-46);x.fill();
  x.fillStyle='#c8342a';x.beginPath();x.moveTo(-209,-24);x.quadraticCurveTo(-20,18,207,-14);x.lineTo(200,2);x.quadraticCurveTo(-20,30,-203,-8);x.fill();
  for(let i=0;i<6;i++){const a=-150+i*42;x.fillStyle='#fdf8ee';x.beginPath();x.roundRect(a-10,-60,21,40,8);x.fill();x.fillStyle=['#8a5a3a','#d9a27c','#b97a55'][i%3];x.beginPath();x.arc(a,-70,9.5,0,7);x.fill();x.fillStyle='#fdf8ee';x.beginPath();x.ellipse(a,-76,13,4.5,0,0,7);x.fill()}
  x.strokeStyle='#f3e2bd';x.lineWidth=9;x.beginPath();x.moveTo(112,-24);x.lineTo(236,-170);x.moveTo(150,-24);x.lineTo(262,-160);x.stroke();x.lineWidth=5;for(let i=1;i<7;i++){const t=i/7;x.beginPath();x.moveTo(112+124*t,-24-146*t);x.lineTo(150+112*t,-24-136*t);x.stroke()}
  poly(x,'#c8342a',[214,-176],[292,-176],[286,-162],[220,-162]);
  /* the jouster: white clothes, shield and lance */
  x.strokeStyle='#fdf8ee';x.lineCap='round';x.lineWidth=15;x.beginPath();x.moveTo(236,-182);x.lineTo(249,-222);x.lineTo(274,-184);x.stroke();x.lineWidth=25;x.beginPath();x.moveTo(250,-226);x.lineTo(258,-262);x.stroke();x.fillStyle='#c98f68';x.beginPath();x.arc(264,-288,11.5,0,7);x.fill();x.fillStyle='#4a2f20';x.beginPath();x.arc(262,-293,11,3.1,6.3);x.fill();
  x.lineWidth=10;x.strokeStyle='#c98f68';x.beginPath();x.moveTo(258,-262);x.lineTo(282,-246);x.stroke();x.lineCap='butt';x.strokeStyle='#f0c06f';x.lineWidth=6;x.beginPath();x.moveTo(214,-262);x.lineTo(392,-236);x.stroke();
  x.fillStyle='#c8342a';x.beginPath();x.roundRect(268,-274,21,48,5);x.fill();x.fillStyle='#fbf1de';x.fillRect(274,-270,9,40);x.restore()};
 J(560,985,1.05);
 for(let i=0;i<46;i++){const Y=1040+rnd()*230;x.fillStyle=`rgba(255,235,196,${.08+rnd()*.2})`;x.fillRect(rnd()*w,Y,30+rnd()*70,3+rnd()*2.5)}x.restore()}

export function granada(x,w,h){re(23);sky(x,w,900,[[0,'#5d76a8'],[.3,'#c992a2'],[.56,'#ffbd82'],[.72,'#ffd9a0']]);sun(x,232,470,34,'255,240,200');
 cloud(x,560,210,1.7,'rgba(255,214,190,.5)');cloud(x,90,300,1.1,'rgba(255,214,190,.45)');cloud(x,850,330,1,'rgba(255,222,196,.5)');
 x.strokeStyle='rgba(74,48,70,.7)';x.lineWidth=2.6;for(const[a,b,s]of[[640,330,1],[676,312,.8],[700,344,.7]]){x.beginPath();x.moveTo(a-13*s,b-6*s);x.quadraticCurveTo(a-5*s,b-9*s,a,b);x.quadraticCurveTo(a+5*s,b-9*s,a+13*s,b-6*s);x.stroke()}
 const A='#d47a4e',B='#a9552f',C='#e79a66',D='#6b3222',R='#8f4328';
 const wall=(X,Y,a,b,cr=1,c=A)=>{x.fillStyle=c;x.fillRect(X,Y,a,b);const g=x.createLinearGradient(X,0,X+a,0);g.addColorStop(0,'rgba(255,205,140,.38)');g.addColorStop(.5,'rgba(255,205,140,0)');g.addColorStop(1,'rgba(90,30,24,.32)');x.fillStyle=g;x.fillRect(X,Y,a,b);if(cr){const n=Math.max(3,Math.round(a/15)),s=a/(n*2-1);for(let i=0;i<n;i++){x.fillStyle=c;x.fillRect(X+i*2*s,Y-s*1.05,s,s*1.15);poly(x,c,[X+i*2*s,Y-s*1.05],[X+i*2*s+s/2,Y-s*1.6],[X+i*2*s+s,Y-s*1.05])}}};
 const arch=(X,Y,a,b,c=D)=>{x.fillStyle=c;x.beginPath();x.moveTo(X-a/2,Y+b);x.lineTo(X-a/2,Y+a/2);x.arc(X,Y+a/2,a/2,Math.PI,0);x.lineTo(X+a/2,Y+b);x.fill()};
 const roof=(X,Y,a,b,c='#b4552f')=>poly(x,c,[X-6,Y],[X+a*.14,Y-b],[X+a*.86,Y-b],[X+a+6,Y]);
 const cyp=(X,Y,l,c='#24402f')=>{x.fillStyle=c;x.beginPath();x.moveTo(X,Y-l);x.bezierCurveTo(X+l*.15,Y-l*.55,X+l*.13,Y,X,Y);x.bezierCurveTo(X-l*.13,Y,X-l*.15,Y-l*.55,X,Y-l);x.fill();x.fillStyle='rgba(255,190,120,.12)';x.beginPath();x.moveTo(X,Y-l);x.bezierCurveTo(X-l*.05,Y-l*.5,X-l*.05,Y,X,Y);x.bezierCurveTo(X-l*.13,Y,X-l*.15,Y-l*.55,X,Y-l);x.fill()};
 /* trees that show above the walls */
 for(let i=0;i<30;i++)cyp(20+i*36+rnd()*18,650,70+rnd()*70,pickc(['#3b5a3c','#2f4d38','#456540']));
 /* Charles V palace and Santa María church, behind */
 x.fillStyle='#dba06c';x.fillRect(470,548,190,90);x.fillStyle='#b97a4c';for(let i=0;i<8;i++){x.fillRect(482+i*22,562,9,16);x.beginPath();x.arc(486.5+i*22,594,5.5,0,7);x.fill()}x.fillStyle='#f0be8a';x.fillRect(464,541,202,9);
 x.fillStyle='#d98f5c';x.fillRect(676,500,34,140);arch(693,514,12,28);poly(x,'#6f7f86',[672,501],[693,452],[714,501]);x.fillStyle='#4d3a34';x.fillRect(692,436,2.4,18);
 /* the walls and the towers: Partal, Comares, Machuca, Alcazaba with the Torre de la Vela */
 wall(-20,640,1080,120,1,'#c76c43');
 wall(40,585,66,170);arch(73,606,15,30);arch(56,660,9,20);arch(90,660,9,20);
 x.fillStyle=A;x.fillRect(132,628,110,120);roof(132,628,110,24);for(let i=0;i<5;i++)arch(148+i*20,648,13,34,'#5a2a20');
 wall(262,452,138,300);x.fillStyle='rgba(107,50,34,.25)';x.fillRect(262,536,138,5);for(const q of[288,331,374])arch(q,560,20,44);for(const q of[288,331,374]){arch(q-6,494,8,18);arch(q+6,494,8,18)}
 roof(292,449,78,22,R);
 x.fillStyle=C;x.fillRect(400,606,150,140);roof(400,606,150,26);for(let i=0;i<6;i++)arch(420+i*22,624,12,28);x.fillStyle=A;x.fillRect(550,622,70,120);roof(550,622,70,20);arch(585,642,16,32);
 wall(628,594,58,160);arch(657,616,13,28);wall(712,604,50,150);arch(737,628,10,22);wall(782,560,62,190);arch(813,586,13,30);
 wall(866,488,112,262);x.fillStyle='rgba(107,50,34,.25)';x.fillRect(866,600,112,5);arch(922,520,17,38);arch(894,628,12,28);arch(950,628,12,28);
 x.fillStyle=A;x.fillRect(905,446,34,36);arch(922,454,16,28,'#ffcf96');roof(903,446,38,12,R);x.strokeStyle='#4d3a34';x.lineWidth=2.6;x.beginPath();x.moveTo(958,482);x.lineTo(958,420);x.stroke();poly(x,'#c8342a',[958,421],[990,428],[958,437]);
 /* the wooded slope */
 x.fillStyle='#3e5f3e';x.beginPath();x.moveTo(0,748);x.quadraticCurveTo(300,706,560,738);x.quadraticCurveTo(800,706,w,742);x.lineTo(w,1000);x.lineTo(0,1000);x.fill();
 const G=['#35553a','#476b42','#547847','#2b4833','#628450'];for(let r=0;r<8;r++)for(let i=0;i<27;i++){const X=i*41+rnd()*30-20,Y=752+r*26+rnd()*16,s=20+rnd()*17;x.fillStyle=pickc(G);x.beginPath();x.ellipse(X,Y,s*1.15,s,0,0,7);x.fill();x.fillStyle='rgba(255,196,120,.13)';x.beginPath();x.ellipse(X-s*.25,Y-s*.3,s*.6,s*.45,0,0,7);x.fill()}
 for(let i=0;i<15;i++)cyp(30+i*70+rnd()*40,860+rnd()*90,84+rnd()*60);
 x.fillStyle='#c98f6c';x.fillRect(0,985,w,h);
 /* the white houses of the Albaicín */
 const W1=['#fff7ea','#fdf0dc','#f9e6cf','#fffaf1'];
 const casa=(X,Y,a,b)=>{const c=pickc(W1);x.fillStyle=c;x.fillRect(X,Y,a,b);x.fillStyle='rgba(150,90,90,.17)';x.fillRect(X+a*.7,Y,a*.3,b);poly(x,'#b4552f',[X-7,Y+3],[X+a*.12,Y-a*.2],[X+a*.9,Y-a*.2],[X+a+7,Y+3]);poly(x,'#cf7146',[X-7,Y+3],[X+a*.12,Y-a*.2],[X+a*.5,Y-a*.2],[X+a*.46,Y+3]);x.fillStyle='rgba(90,34,22,.35)';x.fillRect(X-7,Y+2,a+14,4);
  const n=a>90?3:2;for(let j=0;j<2;j++)for(let i=0;i<n;i++){const u=X+a*(i+.5)/n-8,v=Y+24+j*46;x.fillStyle=rnd()<.24?'#ffce7c':'#5a4a52';x.fillRect(u,v,16,24);x.fillStyle=pickc(['#2f6f6a','#7a4a34']);x.fillRect(u-6,v,5,24);x.fillRect(u+17,v,5,24);if(rnd()<.3){x.fillStyle='#d6456a';for(let q=0;q<5;q++){x.beginPath();x.arc(u+q*4,v+27+rnd()*3,3.6,0,7);x.fill()}}}};
 for(let r=0;r<5;r++){for(let i=0;i<11;i++){const a=84+rnd()*34;casa(i*102-50+(r%2)*46+rnd()*14,962+r*74+rnd()*20,a,130)}for(let i=0;i<3;i++)cyp(60+rnd()*900,1010+r*74,76+rnd()*40)}
 /* the bell tower of San Nicolás */
 x.fillStyle='#e9c394';x.fillRect(612,900,62,250);x.fillStyle='rgba(150,80,60,.22)';x.fillRect(654,900,20,250);arch(643,920,24,48,'#5a3a34');x.fillStyle='#b98a4c';x.beginPath();x.arc(643,946,8,0,7);x.fill();x.fillStyle='#fff1d8';x.fillRect(605,890,76,11);x.fillRect(607,980,72,6);poly(x,'#b4552f',[604,890],[643,850],[682,890]);x.fillStyle='#4d3a34';x.fillRect(641.6,826,3,26);x.fillRect(636,834,14,3)}
export function paris(x,w,h){re(41);sky(x,w,h,[[0,'#14204a'],[.4,'#40508c'],[.62,'#e39a86'],[.7,'#f7c48f']]);for(let i=0;i<60;i++){x.fillStyle=`rgba(255,255,255,${rnd()*.7})`;x.fillRect(rnd()*w,rnd()*380,2,2)}
  x.save();x.translate(585,905);x.scale(.86,.86);x.strokeStyle=x.fillStyle='#2c3360';x.lineCap='round';const hw=y=>4+104*Math.pow(1-y/540,2.6);const inn=y=>y<300?hw(y)*(.52-.0004*y):0;for(const q of[-1,1]){x.beginPath();for(let y=0;y<=540;y+=10)x.lineTo(q*hw(y),-y);for(let y=300;y>=0;y-=10)x.lineTo(q*inn(y),-y);x.closePath();x.save();x.globalAlpha=.42;x.fill();x.restore();x.lineWidth=5;x.stroke();x.lineWidth=2.2;for(let y=0;y<510;y+=0){const st=10+hw(y)*.3,a=hw(y),b=inn(y),c=hw(y+st),d=inn(y+st);x.beginPath();x.moveTo(q*a,-y);x.lineTo(q*d,-y-st);x.moveTo(q*b,-y);x.lineTo(q*c,-y-st);x.moveTo(q*c,-y-st);x.lineTo(q*d,-y-st);x.stroke();y+=st}}
  x.lineWidth=7;x.beginPath();x.ellipse(0,-6,hw(0)*.56,104,0,Math.PI,0);x.stroke();for(const[y,e]of[[128,15],[262,9],[505,6]])x.fillRect(-hw(y)-e,-y-7,2*hw(y)+2*e,14);x.fillRect(-6,-545,12,34);x.fillRect(-2,-600,4,60);x.fillStyle='#ffd58c';for(let i=0;i<190;i++){const y=rnd()*520,q=rnd()<.5?-1:1,a=inn(y),b=hw(y);x.fillRect(q*(a+rnd()*(b-a))-1.5,-y,3,3)}x.restore();
  const roof=(Y,n,c1,c2,wh,lit)=>{for(let i=0;i<n;i++){const X=i*w/n-20,bw=w/n+22,o=rnd()*46;x.fillStyle=c2;x.fillRect(X,Y+o,bw,h);x.fillStyle=c1;x.beginPath();x.moveTo(X,Y+o+6);x.lineTo(X+16,Y+o-wh);x.lineTo(X+bw-16,Y+o-wh);x.lineTo(X+bw,Y+o+6);x.fill();for(let k=0;k<3;k++){x.fillStyle='#c97a55';x.fillRect(X+bw*.2+k*13,Y+o-wh-22,8,24)}for(let a=0;a<4;a++){const px=X+22+a*(bw-52)/3.4;x.fillStyle=rnd()<lit?'#ffcf78':'#26305a';x.fillRect(px,Y+o-wh*.72,bw*.09,wh*.55);for(let b=0;b<6;b++){x.fillStyle=rnd()<lit?'#ffd58c':'#3a4468';x.fillRect(px,Y+o+26+b*74,bw*.1,46)}}}};roof(830,7,'#4c5684','#6d6684',44,.3);roof(960,4,'#5c6896','#a18d8c',74,.45)}
export function london(x,w,h){re(77);sky(x,w,h,[[0,'#5f9fcb'],[.38,'#a9d0e0'],[.62,'#fbe6bf'],[.7,'#ffe3b4']]);sun(x,800,560,34,'255,246,218');
  cloud(x,150,190,1.9,'rgba(255,250,238,.85)');cloud(x,640,120,1.5,'rgba(255,250,238,.75)');cloud(x,520,600,1.5,'rgba(255,250,238,.9)');cloud(x,60,470,1.5,'rgba(255,250,238,.85)');cloud(x,700,720,.9,'rgba(255,250,238,.75)');
  x.fillStyle='#b9b7a2';for(let i=0;i<18;i++)x.fillRect(i*62,770-rnd()*90,58,300);
  x.fillStyle='#c08f4a';x.fillRect(300,400,86,480);x.fillStyle='#dcae62';x.fillRect(290,440,106,112);x.fillStyle='#f6efd8';x.beginPath();x.arc(343,496,41,0,7);x.fill();x.strokeStyle='#26302f';x.lineWidth=5;x.beginPath();x.moveTo(343,496);x.lineTo(343,464);x.moveTo(343,496);x.lineTo(366,508);x.stroke();x.fillStyle='#5b7c74';x.beginPath();x.moveTo(292,440);x.lineTo(312,372);x.lineTo(343,268);x.lineTo(374,372);x.lineTo(394,440);x.fill();x.strokeStyle='rgba(40,40,20,.3)';x.lineWidth=3;for(let i=0;i<5;i++){x.beginPath();x.moveTo(312+i*16,560);x.lineTo(312+i*16,880);x.stroke()}
  for(let i=0;i<6;i++){const X=i*182-30;x.fillStyle=['#b85a3e','#cc6f4c','#a94e36'][i%3];x.fillRect(X,850,176,500);x.fillStyle='#5a666c';x.beginPath();x.moveTo(X-4,852);x.lineTo(X+88,784);x.lineTo(X+180,852);x.fill();x.fillStyle='#a94e36';x.fillRect(X+18,770,40,62);for(let a=0;a<3;a++)for(let b=0;b<3;b++){x.fillStyle='#fbf1de';x.fillRect(X+18+a*50,884+b*122,36,72);x.fillStyle=rnd()<.35?'#cfe6ea':'#7fa3b0';x.fillRect(X+22+a*50,888+b*122,28,64)}}
  for(const[X,Y,s]of[[120,1150,1],[520,1170,1.15],[930,1140,1]]){x.fillStyle='#6b4a33';x.fillRect(X-9*s,Y,18*s,140);x.fillStyle='#4f7f52';x.beginPath();for(const[a,b,r]of[[0,-40,74],[-58,0,52],[58,2,54],[10,28,60]])x.arc(X+a*s,Y+b*s,r*s,0,7);x.fill();x.fillStyle='#7aa25f';x.beginPath();for(const[a,b,r]of[[-14,-62,42],[42,-20,30],[-60,-14,28]])x.arc(X+a*s,Y+b*s,r*s,0,7);x.fill()}
  x.fillStyle='#8f8b80';x.fillRect(0,1250,w,30)}
