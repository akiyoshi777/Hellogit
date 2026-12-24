const $=(t,a,b)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t)},L=(a,b,t)=>a+(b-a)*t;
const TL=[['dust',0,10],['snow',10,22],['bridge',22,34],['eclipse',34,46],['reentry',46,56],['sea',56,68],['city',68,78],['city',78,88],['sunrise',88,104],['end',104,114]];
const cv=document.getElementById('c'),q=new URLSearchParams(location.search),W=+q.get('w')||1920,Hh=+q.get('h')||804;
const SS=+q.get('s')||1,RW=Math.round(W*SS),RH=Math.round(Hh*SS);
cv.width=W;cv.height=Hh;
const gl=cv.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false,alpha:false});gl.getExtension('EXT_color_buffer_float');gl.getExtension('OES_texture_float_linear');
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')};
let M=mk(RW,RH);const X=mk(W,Hh),PB=mk(RW,RH);
function prog(fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,PV],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);
 if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h)+'\n'+s.slice(0,60));gl.attachShader(p,h)}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);p.u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
 for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;p.u[a]=gl.getUniformLocation(p,a)}return p}
const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
function tex(f){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);return t}
function fbo(w,h){const t=tex(gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}}
// ノイズ: 近傍4値を1テクセルに詰める
let sd=1998;const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296};
const N=new Uint8Array(65536).map(()=>rnd()*256),P=new Uint8Array(262144);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const g=(a,b)=>N[((y+b)&255)*256+((x+a)&255)];P.set([g(0,0),g(1,0),g(0,1),g(1,1)],(y*256+x)*4)}
const nT=tex(gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,P);
const mT=tex(gl.LINEAR),xT=tex(gl.LINEAR),main=fbo(RW,RH),dn=[],upb=[];for(let i=0;i<7;i++){const w=Math.max(4,RW>>(i+1)),h=Math.max(4,RH>>(i+1));dn.push(fbo(w,h));upb.push(fbo(w,h))}
const st=fbo(RW>>2,RH>>2),cache={};const pp={};for(const k in POST)pp[k]=prog(POST[k]);
function draw(p,to,set,texs){gl.useProgram(p);gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.f:null);const w=to?to.w:W,h=to?to.h:Hh;gl.viewport(0,0,w,h);
 let i=0;for(const k in texs){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,texs[k]);if(p.u[k])gl.uniform1i(p.u[k],i);i++}
 set={uR:[w,h],...set};for(const k in set)if(p.u[k]){const v=set[k];Array.isArray(v)?gl['uniform'+v.length+'f'](p.u[k],...v):gl.uniform1f(p.u[k],v)}gl.drawArrays(gl.TRIANGLES,0,3)}
function up(t,ctx){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ctx.canvas);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)}
const hs=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};

// ---------- 2Dマット (原点中央, 高さ1, yは上向き) ----------
function begin(){M.setTransform(1,0,0,1,0,0);M.clearRect(0,0,RW,RH);M.setTransform(RH,0,0,-RH,RW/2,RH/2)}
function pine(x,y,h,k,far){const c=M;c.fillStyle=far?'#0c1626':'#060a12';const n=Math.round(15+h*20);
 c.fillRect(x-h*.012,y-h*.02,h*.024,h*.2);
 for(let i=0;i<n;i++){const f=i/n,yy=y+h*(.08+f*.9),w=h*.24*Math.pow(1-f,.85)*(.75+.5*hs(k+i));const d=h*.075;
  c.beginPath();c.moveTo(x,yy+d);for(let s=-1;s<2;s+=2){const m=6;const pts=[];for(let j=0;j<=m;j++){const r=j/m;pts.push([x+s*w*(1-r),yy-d*.45*(1-r)*(1.2)+(j%2?d*.3:0)*(1-r)])}
   if(s<0){for(const p of pts)c.lineTo(...p)}else{for(const p of pts.reverse())c.lineTo(...p);}}c.closePath();c.fill();
  c.save();c.globalAlpha=far?.35:.22;c.strokeStyle=far?'#41587d':'#6f88b3';c.lineWidth=h*.007;c.beginPath();c.moveTo(x+w*.1,yy+d*.35);c.quadraticCurveTo(x+w*.6,yy+d*.12,x+w*.97,yy-d*.42);c.stroke();c.globalAlpha*=.35;c.beginPath();c.moveTo(x-w*.1,yy+d*.35);c.quadraticCurveTo(x-w*.6,yy+d*.12,x-w*.95,yy-d*.42);c.stroke();c.restore()}}
function snowMatte(t,d){begin();const u=t/d,z=1+u*.09;M.save();M.translate(.1,-.1);M.scale(z,z);M.translate(-.1,.1);
 const gy=x=>-.335+.035*Math.sin(x*2.1+.6)+.012*Math.sin(x*6.3);
 for(let i=0;i<34;i++){const x=-1.5+i*.092+.05*hs(i);if(Math.abs(x-.42)<.17)continue;pine(x,gy(x)-.005,.10+.09*hs(i*3.3),i*40,true)}
 let g=M.createLinearGradient(0,-.28,0,-.55);g.addColorStop(0,'#5b6a88');g.addColorStop(.35,'#28334b');g.addColorStop(1,'#0a0f1c');M.fillStyle=g;M.beginPath();M.moveTo(-2,-1);for(let x=-2;x<=2;x+=.02)M.lineTo(x,gy(x));M.lineTo(2,-1);M.fill();
 // 雪に落ちる窓明かり
 const hx=.42,hy=gy(.42)-.012;let r=M.createRadialGradient(hx-.02,hy-.02,0,hx-.02,hy-.02,.2);r.addColorStop(0,`rgba(255,160,75,${.75*$(t,5.2,6.6)})`);r.addColorStop(1,'rgba(255,140,50,0)');M.save();M.translate(0,hy*.66);M.scale(1,.34);M.fillStyle=r;M.fillRect(hx-.4,hy-.3,.8,.31);M.restore();
 // 家
 M.fillStyle='#0b0d15';M.fillRect(hx-.062,hy-.004,.124,.056);
 M.fillStyle='#0d1019';M.beginPath();M.moveTo(hx-.085,hy+.045);M.lineTo(hx,hy+.122);M.lineTo(hx+.085,hy+.045);M.fill();
 M.fillStyle='#8ea3cb';M.beginPath();M.moveTo(hx-.09,hy+.043);M.lineTo(hx,hy+.126);M.lineTo(hx+.09,hy+.043);M.lineTo(hx+.083,hy+.055);M.quadraticCurveTo(hx+.03,hy+.115,hx,hy+.140);M.quadraticCurveTo(hx-.03,hy+.115,hx-.083,hy+.055);M.fill();
 M.fillStyle='#10131c';M.fillRect(hx+.034,hy+.09,.014,.045);M.fillStyle='#8ea3cb';M.fillRect(hx+.032,hy+.133,.018,.006);
 const on=$(t,5.2,6.6);M.fillStyle=`rgb(${L(16,255,on)},${L(20,196,on)},${L(32,112,on)})`;M.fillRect(hx-.038,hy+.012,.030,.026);M.fillRect(hx+.010,hy+.012,.026,.026);
 M.fillStyle='#0b0d15';for(const a of[-.0235,.0225])M.fillRect(hx+a-.0008,hy+.012,.0016,.026);M.fillRect(hx-.04,hy+.0245,.08,.0014);
 for(let i=0;i<14;i++){const a=(i/14+t*.045)%1;M.fillStyle=`rgba(120,135,170,${.10*(1-a)*Math.min(1,a*6)})`;M.beginPath();M.arc(hx+.041+a*a*.12+.006*Math.sin(i*5+t),hy+.14+a*.2,.006+a*.035,0,7);M.fill()}
 const w=[.1+(hx-.022-.1)*z,-.1+(hy+.025+.1)*z];M.restore();
 const z2=1+u*.22;M.save();M.scale(z2,z2);{const K=M;PB.setTransform(1,0,0,1,0,0);PB.clearRect(0,0,RW,RH);PB.setTransform(K.getTransform());M=PB;pine(-1.06,-.66,1.02,900);pine(1.15,-.66,.88,700);M=K;M.save();M.setTransform(1,0,0,1,0,0);M.filter=`blur(${3.2*RH/804}px)`;M.drawImage(PB.canvas,0,0);M.restore()}M.restore();return[...w,on]}
function bridgeMatte(t,d,hz){begin();const u=t/d,cx=L(-600,-500,u),cy=26,cz=L(-1050,-830,u);const f=1.25;const yaw=.0;
 const P3=(x,y,z)=>{const X=x-cx,Y=y-cy,Z=z-cz;return[X/Z*f,Y/Z*f+hz,Z]};const col=z=>{const a=Math.min(.86,1-Math.exp(-Math.max(z,0)/2600));return`rgb(${L(16,176,a)|0},${L(14,96,a)|0},${L(26,74,a)|0})`};
 // 橋は手前左から奥右へ。cは橋軸座標
 const ax=(s,o)=>[L(250,-560,(s+960)/3911)+o*.99,s-0],T0=0,T1=1991,E0=-960,E1=2951;const deck=s=>70+22*Math.sin(Math.PI*Math.min(1,Math.max(0,(s+960)/3911)));
 const cab=s=>s<T0?L(90,297,Math.pow((s-E0)/960,1.25)):s>T1?L(297,90,1-Math.pow(1-(s-T1)/960,1.25)):297-4*(297-100)*(s/1991)*(1-s/1991);
 const seg=(a,b,w,mn)=>{if(a[2]<25||b[2]<25)return;const z=(a[2]+b[2])/2;const pw=w/z*f,m=(mn||.9)/RH;M.strokeStyle=col(z);M.globalAlpha=Math.min(1,pw/m);M.lineWidth=Math.max(pw,m);M.beginPath();M.moveTo(a[0],a[1]);M.lineTo(b[0],b[1]);M.stroke();M.globalAlpha=1};
 const pt=(s,y,o)=>{const[x,z]=ax(s,o);return P3(x,y,z)};
 for(let s=E1;s>E0;s-=14.2)for(const o of[17,-17]){if(s-14>-960){const y=cab(s);if(y>deck(s)+4)seg(pt(s,deck(s),o),pt(s,y,o),.7,.8)}}
 const tower=s=>{for(const o of[18,-18]){const b=pt(s,0,o),c=pt(s,299,o*.86);seg(b,c,11)}
  const lv=[8,70,122,174,226,282];for(let i=0;i<5;i++){const y0=lv[i],y1=lv[i+1];if(i!=1||1){seg(pt(s,y0,18),pt(s,y1,-17),4);seg(pt(s,y0,-18),pt(s,y1,17),4)}seg(pt(s,y1,18),pt(s,y1,-18),6)}
  const b=pt(s,0,0);if(b[2]>25){M.fillStyle=col(b[2]);const w=48/b[2]*f;M.fillRect(b[0]-w,b[1]-.004,w*2,13/b[2]*f)}
  const top=pt(s,303,0);const bl=.5+.5*Math.sin(t*2.6+s);if(top[2]>25){M.fillStyle=`rgba(255,60,40,${bl})`;M.beginPath();M.arc(top[0],top[1],Math.max(.0018,3/top[2]*f),0,7);M.fill()}};
 tower(T1);for(const o of[17,-17])for(let s=E1;s>E0;s-=20){seg(pt(s,cab(s),o),pt(s-20,cab(s-20),o),2.2,1.3)}
 for(let s=E1;s>E0;s-=20){for(const o of[17,-17]){seg(pt(s,deck(s),o),pt(s-20,deck(s-20),o),3);seg(pt(s,deck(s)-14,o),pt(s-20,deck(s-20)-14,o),2.5);seg(pt(s,deck(s),o),pt(s-10,deck(s-10)-14,o),1.3);seg(pt(s-10,deck(s-10)-14,o),pt(s-20,deck(s-20),o),1.3)}
  const a=pt(s,deck(s),17),b=pt(s,deck(s),-17),c=pt(s-20,deck(s-20),-17),e=pt(s-20,deck(s-20),17);if(e[2]>25){M.fillStyle=col(a[2]);M.beginPath();M.moveTo(...a.slice(0,2));M.lineTo(...b.slice(0,2));M.lineTo(...c.slice(0,2));M.lineTo(...e.slice(0,2));M.fill()}}
 tower(T0)}
function cityMatte(t,d){begin();
 // 無人の交差点で瞬く信号と電線
 const u=t/d,z0=.35+t*.13,cy=.085+u*.03,f=.95,ph=-.085*f;for(let k=7;k>=0;k--){const zz=k+.78-0;const Z=zz-z0;if(Z<.12)continue;for(const s of[-1,1]){const x=s*.165/Z*f,Y=h=>(h-cy)/Z*f+ph;const a=Math.min(.8,1-Math.exp(-Z*.16));const c=`rgb(${L(14,150,a)|0},${L(15,115,a)|0},${L(20,95,a)|0})`;
  M.strokeStyle=c;M.lineWidth=Math.max(.0011,.0035/Z);M.beginPath();M.moveTo(x,Y(0));M.lineTo(x,Y(.17));M.lineTo(x-s*.085/Z*f,Y(.172));M.stroke();
  const lx=x-s*.085/Z*f,w=.030/Z*f;M.fillStyle=c;M.fillRect(lx-w/2,Y(.163),w,.012/Z*f*1.5);
  const on=Math.sin(t*Math.PI*1.0+k*.0)>0;const col=s>0?[255,60,36]:[255,176,40];if(on){M.fillStyle=`rgb(${col})`;M.beginPath();M.arc(lx+(s>0?w*.3:0),Y(.163)+.009/Z*f,.0065/Z*f,0,7);M.fill();}}}
}
function hillMatte(t,d,e){begin();const u=t/d,z=1.10-u*.10;M.scale(z,z);const gy=x=>-.335+.075*Math.exp(-Math.pow((x-.36)*1.5,2))-.10*Math.max(0,-x-.1)-.06*Math.max(0,x-.8)+.004*Math.sin(x*23)+.003*Math.sin(x*51);
 const rim=(a)=>`rgba(255,150,70,${a*e})`;
 M.fillStyle='#07070b';M.beginPath();M.moveTo(-2,-1);for(let x=-2;x<=2;x+=.008)M.lineTo(x,gy(x)+.003*hs(Math.round(x*125)));M.lineTo(2,-1);M.fill();
 M.lineWidth=.0011;for(let i=0;i<900;i++){const x=-1.4+2.8*hs(i*1.37),h=.008+.026*hs(i*2.9)*hs(i*.7),b=.010*Math.sin(t*1.8+x*7+hs(i))+.007;M.strokeStyle=i%5?'#08070b':rim(.30);M.beginPath();M.moveTo(x,gy(x)-.004);M.quadraticCurveTo(x,gy(x)+h*.6,x+b*h*40,gy(x)+h);M.stroke()}
 // 人物(後ろ姿)。身長 s
 const x=.36,s=.168,y=gy(x)-.003,wv=k=>Math.sin(t*2.3+k)*.012+Math.sin(t*3.9+k*2)*.006;M.save();M.translate(x,y);M.scale(s,s);M.fillStyle='#050508';
 const body=()=>{M.beginPath();M.moveTo(-.115,0);M.lineTo(-.045,0);M.lineTo(-.018,.40);M.lineTo(.018,.40);M.lineTo(.050,0);M.lineTo(.118,0);M.lineTo(.098,.45);M.lineTo(-.098,.45);M.fill();
  M.beginPath();M.moveTo(-.055,.845);M.bezierCurveTo(-.13,.83,-.165,.80,-.17,.70);M.lineTo(-.182,.42);M.lineTo(-.135,.40);M.lineTo(-.128,.33);M.quadraticCurveTo(0,.30,.14+wv(0)*2,.32+wv(1));M.lineTo(.20+wv(.5)*3,.36+wv(2));M.lineTo(.145,.46);M.lineTo(.182,.44);M.lineTo(.17,.70);M.bezierCurveTo(.165,.80,.13,.83,.055,.845);M.fill();
  M.fillRect(-.032,.83,.064,.06);M.beginPath();M.ellipse(0,.932,.060,.074,0,0,7);M.fill();M.beginPath();M.moveTo(-.064,.93);M.bezierCurveTo(-.075,1.03,.07,1.04,.068,.94);M.lineTo(.082+wv(3),.90);M.lineTo(.055,.885);M.lineTo(-.055,.885);M.fill()};
 body();M.globalCompositeOperation='source-atop';M.strokeStyle=rim(.85);M.lineWidth=.012;M.shadowBlur=0;M.beginPath();M.moveTo(-.182,.42);M.lineTo(-.17,.70);M.bezierCurveTo(-.165,.80,-.13,.83,-.055,.845);M.moveTo(-.060,.90);M.bezierCurveTo(-.085,1.03,.02,1.03,.03,1.01);M.stroke();M.restore()}

// ---------- 文字 ----------
const JP='Shippori',EN='Cormorant';
function txt(s,x,y,size,o){o={a:1,sp:.12,al:'left',f:JP,w:500,c:'246,240,228',b:0,...o};if(o.a<=.002)return;X.save();X.font=`${o.w} ${size*Hh}px ${o.f}`;X.letterSpacing=`${size*Hh*o.sp}px`;X.textBaseline='alphabetic';let px=W/2+x*Hh;const w=X.measureText(s).width-size*Hh*o.sp;if(o.al=='center')px-=w/2;if(o.al=='right')px-=w;
 if(o.b>.05)X.filter=`blur(${o.b*Hh/804}px)`;X.shadowColor=`rgba(0,0,0,${.65*o.a})`;X.shadowBlur=size*Hh*.5;X.fillStyle=`rgba(${o.c},${o.a})`;X.fillText(s,px,Hh/2-y*Hh);X.restore();return w/Hh}
const env=(t,a,b,i=1.1,o=.8)=>$(t,a,a+i)*(1-$(t,b-o,b));
function line(s,x,y,size,t,a,b,o={}){const e=env(t,a,b);txt(s,x,y,size,{...o,a:e*(o.a||1),b:(1-$(t,a,a+1.3))*9+$(t,b-.8,b)*5,sp:(o.sp??.12)+.012*(t-a)})}
function scrim(e){const g=X.createRadialGradient(0,0,0,0,0,1);for(let i=0;i<=8;i++)g.addColorStop(i/8,`rgba(0,0,0,${.72*e*Math.pow(1-$(i/8,0,1),1.2)})`);X.save();X.translate(W/2-.85*Hh,Hh*.87);X.scale(1.05*Hh,.45*Hh);X.fillStyle=g;X.fillRect(-1,-1,2,2);X.restore()}
function chapter(year,big,cap,t,a,b,side=-1){const F=window.FILM,x=side<0?-1.07:1.07,al=side<0?'left':'right',e=env(t,a,b);const age=year-F.birth;scrim(e);
 txt(String(year),x,-.245,.150,{f:EN,w:300,al,a:e*.96,sp:.03+.004*(t-a),b:(1-$(t,a,a+1.2))*12});
 if(age>0)txt(age+'歳の年',side<0?x+.355:x-.355,-.243,.030,{al,a:env(t,a+.5,b)*.9,sp:.22,c:'255,196,130'});
 X.fillStyle=`rgba(255,190,120,${e*.75})`;const lw=.42*$(t,a+.3,a+2)*Hh;X.fillRect(side<0?W/2+x*Hh:W/2+x*Hh-lw,Hh/2+.272*Hh,lw,Math.max(1,1.4*Hh/804));
 line(big,x,-.345,.047,t,a+.7,b,{al,sp:.10});line(cap,x,-.408,.0265,t,a+1.3,b,{al,sp:.14,a:.82})}
function text(T){X.setTransform(1,0,0,1,0,0);X.clearRect(0,0,W,Hh);const F=window.FILM;
 if(T<10){const q=`${F.name}　${F.birth}`,n=Math.floor(Math.max(0,(T-1.3)/.24)),a=$(T,.5,1.2)*(1-$(T,6.9,7.5));
  if(a>0){const y=.035;X.strokeStyle=`rgba(230,225,215,${a*.55})`;X.lineWidth=1.3*Hh/804;X.beginPath();X.moveTo(W/2-.36*Hh,Hh/2+.0*Hh);X.lineTo(W/2+.36*Hh,Hh/2);X.stroke();
   const w=txt(q.slice(0,n)||' ',-.35,y-.012,.05,{a})||0;if((T*1.8)%1<.55||(T>1.3&&T<3.6)){X.fillStyle=`rgba(255,190,120,${a})`;X.fillRect(W/2+(-.35+(n?w+.018:0))*Hh,Hh/2-.068*Hh,2.4*Hh/804,.052*Hh)}}
  line('この人物の記録は、見つかりませんでした。',0,-.075,.028,T,4.3,7.4,{al:'center',a:.85});line('ならば、その人が生きた時代を辿ろう。',0,-.012,.044,T,7.4,10.1,{al:'center'})}
 else if(T<22)chapterX(T);
 else if(T<34){if(T<28.6)chapter(F.birth,'世界最長の橋が、海峡をつないだ。','４月５日　明石海峡大橋 開通（当時、世界最長の吊り橋）',T,22.6,28.4);
  const e=env(T,28.9,34,1.6,.9);txt(F.name,0,.115,.150,{al:'center',a:e,sp:.42+.02*(T-29),w:700,c:'255,251,244',b:(1-$(T,28.9,30.8))*16});line('— ある二十八年の、時代の記憶 —',0,.305,.030,T,30.0,33.9,{al:'center',sp:.3,w:700,c:'255,250,242'})}
 else if(T<46)chapter(2009,'昼が、夜になった。','７月２２日　皆既日食　日本の陸地では４６年ぶり',T,38.6,45.2);
 else if(T<56)chapter(2010,'七年の旅を終え、光になって還った。','６月１３日　小惑星探査機「はやぶさ」 地球帰還',T,47.6,55.6);
 else if(T<68){chapter(2011,'忘れられない春が来た。','３月１１日　東日本大震災',T,57.4,62.9);line('それでも、灯は消えなかった。',0,.27,.047,T,63.3,67.8,{al:'center',sp:.16})}
 else if(T<78)chapter(2016,'十八歳が、未来を選べるようになった。','６月１９日　選挙権年齢、18歳以上へ',T,69,77.6);
 else if(T<88)chapter(2020,'街から、音が消えた。','春　新型コロナウイルス感染拡大',T,79.2,87.5);
 else if(T<104){chapter(F.now,'そして、いま。','',T,89.4,94.4);line('その物語は、まだどこにも書かれていない。',-1.07,-.40,.044,T,94.9,99.2);line('続きを書けるのは、本人だけだ。',-1.07,-.40,.044,T,99.5,103.8)}
 else{const e=env(T,104.8,113.6,1.6,1);txt(F.name,0,.045,.088,{al:'center',a:e,sp:.4,w:700,b:(1-$(T,104.8,106.4))*10});
  const s=`${F.birth} —`;const w=txt(s,-.02,-.075,.066,{f:EN,w:400,al:'center',a:env(T,106.2,113.6,1.2,1),sp:.08})||0;if((T*1.1)%1<.55&&T>107){X.fillStyle=`rgba(255,190,120,${1-$(T,112.8,113.5)})`;X.fillRect(W/2+(-.02+w/2+.03)*Hh,Hh/2+.026*Hh,2.4*Hh/804,.055*Hh)}
  line('公開情報に本人の記録を確認できなかったため、同じ時代の出来事をもとに構成しました。',0,-.335,.021,T,107.4,113.6,{al:'center',a:.7,sp:.1});line('本人の体験を描いたものではありません。映像と音楽はすべてコードで生成しています。',0,-.38,.021,T,107.4,113.6,{al:'center',a:.62,sp:.1})}}
function chapterX(T){if(T<16.4)chapter(window.FILM.birth,'長野に、世界が集まった冬。','２月７日　長野オリンピック開幕',T,10.9,16.2);scrim(env(T,16.6,21.6));line('その年、ひとつの灯がともった。',-1.07,-.345,.047,T,16.6,21.6)}

window.render=T=>{const i=TL.findIndex(s=>T<s[2]),[nm,a,b]=TL[i<0?9:i],t=T-a,d=b-a;let A=[0,0,0,0],E=1,wh=0,ray=0,sun=[.5,.5],stk=.10,G=[.0,.004,.012];const asp=W/Hh;
 const inn=x=>$(t,0,x),out=x=>1-$(t,d-x,d);let useM=false;
 if(nm=='dust'){E=inn(1)*out(.6)}
 if(nm=='snow'){const w=snowMatte(t,d);useM=true;A=[...w,0];E=1.5*inn(1.6)*out(.7);G=[0,.008,.03]}
 if(nm=='bridge'){const hz=-.13;bridgeMatte(t,d,hz);useM=true;A=[hz,0,0,0];E=L(.42,.66,$(t,0,7))*inn(1.3)*out(1);const f=1.25;sun=[.5+.17*f/asp,.5+hz+.052*f];ray=.4;G=[.012,.004,.02]}
 if(nm=='eclipse'){const x=t<5?L(.105,0,Math.pow(t/5,.8)):t<10?0:L(0,-.026,(t-10)/2);const dia=t<8?-$(t,3.9,4.6)*(1-$(t,4.9,6.0)):$(t,10.3,11.0);const tot=$(t,3.7,4.9)*(1-$(t,10.6,11.8));const br=t<5?L(.65,.9,t/5)*(1-$(t,3.7,4.7)):$(t,10.6,11.8)*.7;
  A=[x+(t<5?0.0035*(1-$(t,4.9,5.3)):0),tot,br,dia];E=L(.62,1.2,tot)*inn(1);wh=$(t,11.2,12)*.98;sun=[.5,.615];ray=.22*(1-tot);stk=.10+.16*Math.exp(-Math.pow((t-4.8)*2,2));G=[0,.006,.022]}
 if(nm=='reentry'){const T1=L(-.02,1.03,Math.max(0,(t-.9)/8.6));const br=Math.exp(-Math.pow((T1-.50)*4.6,2))*1.25+.65*Math.exp(-Math.pow((T1-.68)*12,2))+.16*$(T1,0,.2)*(1-$(T1,.85,1));A=[T1,br*(.9+.12*Math.sin(t*31)*Math.sin(t*17)),0,0];E=1.35*out(.9);wh=(1-$(t,0,.9))*.98;stk=.16;G=[0,.008,.02]}
 if(nm=='sea'){A=[L(-.0,1.05,$(t,4.8,9.8)),0,0,0];E=1.35*inn(1.6)*out(.9);stk=.07;G=[0,.008,.026]}
 if(nm=='city'&&a==68){E=1.35*inn(.9)*out(.8);stk=.14;G=[.004,.004,.024]}
 if(nm=='city'&&a==78){cityMatte(t,d);useM=true;A=[1,L(.05,.012,t/d),0,0];E=.80*inn(1.2)*out(.9);const f=.95;sun=[.5,.5+0*.085*f];ray=.35;stk=.05;G=[.0,.010,.022]}
 if(nm=='sunrise'){const e=$(t,.5,8.5);hillMatte(t,d,e);useM=true;A=[e,L(-.012,.078,$(t,.5,11)),0,0];E=L(.95,.60,e)*inn(1.6);const f=1.25;sun=[.5+.14*f/asp,.5+(A[1]+.055)*f];ray=.35*e;wh=$(t,15.0,16)*.97;G=[.012,.004,.022]}
 if(nm=='end'){wh=(1-$(t,0,1.6))*.97;E=out(.8)}
 if(useM)up(mT,M);text(T);up(xT,X);
 cache[nm]??=prog(SCENES[nm]);draw(cache[nm],main,{uT:t,uD:d,uA:A},{uN:nT,uM:mT});
 let src=main;for(let k=0;k<7;k++){draw(pp.down,dn[k],{uMode:k?0:1},{uS:src.t});src=dn[k]}
 let ac=dn[6];for(let k=5;k>=0;k--){draw(pp.up,upb[k],{},{uS:dn[k].t,uB:ac.t});ac=upb[k]}
 draw(pp.streak,st,{uMode:stk,uRay:ray,uSun:sun},{uS:dn[2].t});
 draw(pp.final,null,{uT:T,uE:E,uW:wh,uG:G,uMode:Math.min(1,1600/W)},{uS:main.t,uB:upb[0].t,uK:st.t,uX:xT});gl.finish()};
window.shot=async(T,q)=>{window.render(T);const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',q||.96));const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
window.ready=Promise.all([document.fonts.load('500 40px Shippori','中'),document.fonts.load('700 40px Shippori','中'),document.fonts.load('300 40px Cormorant','1')]).then(()=>gl.getError());
