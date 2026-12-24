// 桜の通学路。木は一度だけ描いて使い回す
let TREE=null;
function sakuraTree(seed,w,h){const g=mk(w,h);let k=seed;const r=()=>hs(k+=1.37);const tips=[];
 const br=(x,y,a,l,t,d)=>{const n=6;let px=x,py=y;for(let i=1;i<=n;i++){a+=(r()-.5)*.22;const nx=px+Math.cos(a)*l/n,ny=py-Math.sin(a)*l/n;g.strokeStyle=d<2?'#2b1d1c':'#3a2626';g.lineCap='round';g.lineWidth=Math.max(.8,t*(1-i/n*.35));g.beginPath();g.moveTo(px,py);g.lineTo(nx,ny);g.stroke();px=nx;py=ny;if(d>2)tips.push([px,py])}
  if(d<6){const m=d<1?4:2+(r()>.45);for(let i=0;i<m;i++)br(px,py,a+(r()-.5)*1.5+(Math.PI/2-a)*.04,l*(.66+.2*r()),t*.62,d+1)}};
 br(w/2,h,Math.PI/2+(r()-.5)*.2,h*.20,h*.050,0);
 for(let pass=0;pass<3;pass++)for(const[x,y]of tips)for(let i=0;i<5;i++){const a=r()*6.28,q=Math.sqrt(r())*h*.050,X0=x+Math.cos(a)*q,Y0=y+Math.sin(a)*q;const s=h*(.0032+.0042*r());const lit=Math.min(1,Math.max(0,.30+pass*.22+(.55-Y0/h)*.5+(r()-.5)*.35));
  g.fillStyle=`rgba(${L(158,253,lit)|0},${L(92,215,lit)|0},${L(112,217,lit)|0},.92)`;g.beginPath();g.ellipse(X0,Y0,s,s*(.6+.4*r()),a,0,7);g.fill()}
 return g.canvas}
function sakuraMatte(t,d){begin();const u=t/d;if(!TREE)TREE=[11,47,83,129].map(s=>sakuraTree(s,1700,1000));
 const hz=-.10,z0=u*5.2;
 // 校舎(遠景)
 M.save();const sc=1+u*.10;M.translate(0,hz);M.scale(sc,sc);M.fillStyle='#d9b49a';M.fillRect(-.30,-.004,.60,.150);M.fillStyle='#e6c5a8';M.fillRect(-.045,-.004,.09,.200);M.fillStyle='#b98d7c';for(let f=0;f<3;f++)for(let i=0;i<16;i++){const x=-.285+i*.0365;if(Math.abs(x+.012)<.052)continue;M.fillRect(x,.014+f*.046,.026,.024)}
 M.fillStyle='#fff3dd';M.beginPath();M.arc(0,.168,.016,0,7);M.fill();M.strokeStyle='#5a4038';M.lineWidth=.0022;M.beginPath();M.moveTo(0,.178);M.lineTo(0,.168);M.lineTo(-.007,.163);M.stroke();M.restore();
 // 並木
 for(let i=9;i>=0;i--)for(const s of[-1,1]){const z=1.6+i*1.75+(s>0?.8:0)-z0*.55;if(z<.75)continue;const x=s*(1.55+.12*hs(i*3+s))/z,h=3.1/z,y=hz-.62/z;const im=TREE[(i*2+(s>0?1:0))%4];const hz1=Math.min(.72,Math.max(0,(z-2)*.06));
  M.save();M.translate(x,y);M.rotate(.006*Math.sin(t*1.1+i*2+s));M.scale(h*(i%2?1:-1),-h);M.globalAlpha=$(z,.8,1.45);if(z<1.7)M.filter=`blur(${(1.7-z)*9*RH/804}px)`;M.drawImage(im,-.85,-1,1.7,1);M.filter='none';if(hz1>.02){M.globalCompositeOperation='source-atop'}M.restore()}
 // 子ども(後ろ姿, 黄色い帽子とランドセル)
 const cz=3.3+u*1.0,s=.62/cz*1.05,cx=.10,cy=hz-.62/cz+.004,w=t*5.2,sw=Math.sin(w)*.10,bob=Math.abs(Math.cos(w))*.012;M.save();M.translate(cx,cy);
 let g=M.createLinearGradient(0,0,0,-.5*s);g.addColorStop(0,'rgba(60,30,40,.55)');g.addColorStop(1,'rgba(60,30,40,0)');M.fillStyle=g;M.beginPath();M.moveTo(-.10*s,0);M.lineTo(.10*s,0);M.lineTo(.02*s,-.55*s);M.lineTo(-.30*s,-.55*s);M.fill();
 M.scale(s,s);M.translate(0,bob);M.lineCap='round';for(const q of[-1,1]){const k=Math.max(0,sw*q)*.7;M.strokeStyle='#d9a88c';M.lineWidth=.062;M.beginPath();M.moveTo(q*.055,.34);M.lineTo(q*.06,.09+k);M.stroke();M.strokeStyle='#f3ece2';M.lineWidth=.064;M.beginPath();M.moveTo(q*.06,.13+k);M.lineTo(q*.06,.07+k);M.stroke();M.strokeStyle='#2b3350';M.lineWidth=.075;M.beginPath();M.moveTo(q*.055,.035+k);M.lineTo(q*.068,.035+k);M.stroke()}
 M.fillStyle='#2f3a5c';M.fillRect(-.115,.30,.23,.13);M.fillStyle='#f0e4d6';M.beginPath();M.roundRect(-.135,.38,.27,.33,.05);M.fill();
 for(const q of[-1,1]){M.strokeStyle='#e6d6c6';M.lineWidth=.062;M.beginPath();M.moveTo(q*.135,.65);M.quadraticCurveTo(q*.20,.54,q*(.185),.42+sw*q*.4);M.stroke()}
 M.fillStyle='#1d1a22';M.beginPath();M.roundRect(-.135,.37,.27,.32,.045);M.fill();M.fillStyle='#2e2a35';M.beginPath();M.roundRect(-.125,.46,.25,.225,.04);M.fill();M.fillStyle='#c9a45a';M.fillRect(-.014,.435,.028,.03);
 M.fillStyle='#e0b397';M.fillRect(-.035,.68,.07,.05);M.fillStyle='#2a1c18';M.beginPath();M.ellipse(0,.80,.105,.105,0,0,7);M.fill();M.fillStyle='#f2c22e';M.beginPath();M.ellipse(0,.855,.112,.085,0,0,Math.PI);M.fill();M.beginPath();M.ellipse(0,.852,.150,.026,0,0,7);M.fill();M.restore();
 // 頭上の枝(手前のぼけ)
 M.save();M.filter=`blur(${7*RH/804}px)`;M.translate(-1.02+.03*u,.78);M.rotate(2.45+.012*Math.sin(t));M.scale(1.25,-1.25);M.drawImage(TREE[2],-.85,-1,1.7,1);M.restore()}
SCENES.sakura=COMMON+`
float petal(vec2 p,float sc,vec2 v,float sd,float soft){p=p*sc+v*uT*sc;p.x+=.25*sin(p.y*1.4+uT*.6+sd);vec2 i=floor(p),f=fract(p)-.5;float h=h2(i+sd);if(h<.66)return 0.;
 f-=.22*vec2(sin(h*40.),cos(h*70.));float a=h*50.+uT*(1.+2.*h);f=mat2(cos(a),-sin(a),sin(a),cos(a))*f;f.y/=.25+.75*abs(cos(uT*(1.6+h*2.)+h*30.));return smoothstep(.10+soft,.10-soft,length(f*vec2(1.,1.5)))*(.5+.5*h2(i+3.));}
void main(){vec2 fc=gl_FragCoord.xy,p=(fc-.5*uR)/uR.y;float hz=-.10,u=uT/uD;vec2 sp=vec2(-.12,.17);float g=length(p-sp);
 vec3 c=mix(vec3(1.05,.74,.52),vec3(.44,.58,.80),smoothstep(-.05,.62,p.y-hz));c+=vec3(1.,.62,.34)*(.030/(g*g+.06));
 if(p.y<hz){float d=hz-p.y,z=.62/d;vec2 w=vec2(p.x*z,z+u*2.9);float road=smoothstep(1.02,.98,abs(w.x));vec3 al=mix(vec3(.17,.15,.10),vec3(.30,.25,.23),road);al*=.8+.4*fbm(w*vec2(6.,3.),5);
  float dr=smoothstep(.52,.70,fbm(w*vec2(2.2,1.3)+3.,5)+.16*smoothstep(.55,1.1,abs(w.x)));float sm=mix(step(.62,n2(w*vec2(42.,30.))),.45,smoothstep(3.,9.,z));al=mix(al,vec3(.86,.55,.60),dr*sm*.9+.03);
  float lt=smoothstep(.40,.62,fbm(w*vec2(1.5,.9)+vec2(uT*.02,0),4));c=al*(vec3(.30,.27,.36)+lt*vec3(1.55,1.08,.72));c+=vec3(1.,.62,.36)*.35*exp(-pow((p.x-sp.x)*3.,2.))*lt;c=mix(c,vec3(1.05,.72,.54),1.-exp(-z*.055));}
 vec4 m=matte(fc);vec3 mc=m.rgb*(m.rgb/max(m.a,.01))*1.15;float back=exp(-g*g*4.);mc*=mix(vec3(.80,.76,.90),vec3(1.7,1.32,1.06),back);c=c*(1.-m.a)+mc;
 c+=vec3(1.,.66,.40)*(.05*exp(-g*2.6)+.09*exp(-abs(p.y-hz)*9.));
 for(int i=0;i<6;i++){float f=float(i);float s=petal(p,2.+f*2.2,vec2(.10+.02*f,.085+.01*f),f*19.,mix(.07,.02,f/5.));vec3 pc=mix(vec3(1.,.66,.72),vec3(1.5,1.1,1.02),exp(-g*3.));c=mix(c,pc,s*mix(.55,.92,f/5.));}
 o=vec4(c,1);}`;
