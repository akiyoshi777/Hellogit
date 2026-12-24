// 競技かるたの場面。レンズのぼけと動きのぶれは、1画素につき複数の光線で計算する
const KARUTA=['わかころもてはつゆにぬれつつ','ころもほすてふあまのかくやま','なかなかしよをひとりかもねむ','ふしのたかねにゆきはふりつつ','こゑきくときそあきはかなしき','しろきをみれはよそふけにける','みかさのやまにいてしつきかも','しつこころなくはなのちるらむ','わかみよにふるなかめせしまに','しるもしらぬもあふさかのせき','わかころもてにゆきはふりつつ','からくれなゐにみつくくるとは','はなそむかしのかににほひける','ものやおもふとひとのとふまて','くもかくれにしよはのつきかな','よしののさとにふれるしらゆき'];
function karutaAtlas(){const w=384,h=539,g=mk(w*8,h*2);KARUTA.forEach((s,i)=>{const x=(i%8)*w,y=(i>>3)*h;g.fillStyle='#17402b';g.fillRect(x,y,w,h);g.fillStyle='#efe6d0';g.fillRect(x+11,y+11,w-22,h-22);
 for(let k=0;k<500;k++){g.fillStyle=`rgba(${120+hs(k+i)*80|0},105,70,.10)`;g.fillRect(x+12+hs(k*1.3+i)*(w-40),y+12+hs(k*2.7+i)*(h-30),2+hs(k)*16,1)}
 g.fillStyle='#14110e';g.font='700 88px Shippori';g.textAlign='center';g.textBaseline='middle';[...s].forEach((c,n)=>{const col=n/5|0,r=n%5;g.fillText(c,x+w-78-col*113,y+76+r*97)})});return g}
SCENES.karuta=COMMON+`
uniform sampler2D uC;
vec3 face(vec2 uv,float id,float lod){vec2 c=vec2(mod(id,8.),floor(id/8.));vec2 q=(c+vec2(uv.x,1.-uv.y))/vec2(8.,2.);vec3 t=textureLod(uC,q,lod).rgb;return t*t;}
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
const float TB=9.;
float zrow(float i){return (i-2.5)*8.3+(i>2.5?1.2:-1.2);}
float slow(float t){float d=max(0.,t-TB);return .070*(1.-exp(-d*8.))+d*.017;}
vec3 fpos(int j,float s){float k=float(j);float r=floor(k/5.),c=mod(k,5.);vec3 p=vec3(43.5-2.6-5.3*c,.15,zrow(r));
 vec3 v=vec3(-150.+190.*h1(k+1.)+8.*c,85.+150.*h1(k+5.),-50.+230.*h1(k+9.));return p+v*s+vec3(0,-245.*s*s,0);}
mat3 frot(int j,float s){float k=float(j);return ry((h1(k+2.)-.5)*9.*s*3.)*rx((h1(k+4.)-.5)*52.*s)*rz((h1(k+6.)-.5)*34.*s);}
float pool(vec3 p){float a=p.x*.62+p.z*.78,b=p.x*.78-p.z*.62;float m=smoothstep(-30.,-20.,a)*smoothstep(44.,32.,a);
 float g=smoothstep(.06,.12,abs(fract(a/9.5)-.5))*smoothstep(.05,.10,abs(fract(b/15.)-.5));return m*mix(.35,1.,g);}
vec3 light(vec3 p,vec3 n,vec3 al){vec3 L=normalize(vec3(.52,.62,.58));float d=max(dot(n,L),0.);float t=max(dot(-n,L),0.);vec3 f=p-L*(p.y/L.y);
 return al*(vec3(1.75,1.30,.88)*(d+.35*t)*mix(.10,1.,pool(f))+vec3(.045,.055,.085)*(.6+.4*n.y));}
vec3 trace(vec3 ro,vec3 rd,float s,bool fly){float T=1e5;vec3 col=vec3(.006,.006,.008);
 if(rd.z>0.){float t=(250.-ro.z)/rd.z;vec3 p=ro+rd*t;float g=smoothstep(.02,.05,abs(fract(p.x/46.)-.5))*smoothstep(.03,.06,abs(fract(p.y/30.)-.5));float w=smoothstep(8.,14.,p.y)*smoothstep(150.,140.,p.y)*step(abs(fract(p.x/184.+.12)-.5),.40);
  col+=w*g*vec3(.62,.40,.21)*(.55+.45*exp(-pow((p.x-70.)/120.,2.)));}
 if(rd.y<0.){float t=-ro.y/rd.y;vec3 p=ro+rd*t;T=t;
  float wv=.5+.5*sin(p.x*14.);wv=mix(wv,.5,smoothstep(20.,70.,t));vec3 al=mix(vec3(.20,.175,.105),vec3(.30,.265,.165),wv*.6+.5*n2(p.xz*vec2(3.,.25)));al*=.8+.35*n2(vec2(floor(p.x*2.2),p.z*.05));
  float hem=smoothstep(2.2,2.,abs(p.z-34.));al=mix(al,vec3(.02,.03,.025),hem);float sh=1.;
  float sd=sign(p.x),ax=abs(p.x);for(int i=0;i<2;i++){float r=float(i)+clamp(floor((p.z+20.75+1.2*(p.z<0.?1.:-1.))/8.3-.5),0.,4.);float dz=p.z-zrow(r);float k=(43.5-ax)/5.3;float kf=floor(k);
   if(kf<0.||kf>4.)continue;float dx=(k-kf-.5)*5.3;float id=h2(vec2(kf+sd*11.,r*3.+1.));if(id<.10)continue;if(sd>0.&&r<2.5&&fly)continue;
   vec2 q=vec2(dx*sd,dz);if(r>2.5)q=-q;vec2 a=abs(q)-vec2(2.6,3.65);float e=max(a.x,a.y);if(e<0.){al=face(q/vec2(5.2,7.3)+.5,floor(id*997.)-16.*floor(floor(id*997.)/16.),clamp(log2(t*.055),0.,5.));sh=1.;}else sh*=1.-.65*exp(-e*4.);}
  if(fly)for(int j=0;j<15;j++){vec3 c=fpos(j,s);vec3 L=vec3(.52,.62,.58);vec2 g=c.xz-L.xz*(c.y/L.y)-p.xz;float w=3.+c.y*.12;sh*=1.-.75*exp(-dot(g,g)/(w*w))*smoothstep(80.,0.,c.y)*step(0.,c.y);}
  vec3 c=light(p,vec3(0,1,0),al)*sh;float F=pow(1.+rd.y,5.);c+=F*vec3(.20,.13,.07)*smoothstep(40.,160.,t);col=mix(vec3(.05,.035,.022),c,exp(-t*t*.00003));}
 if(fly)for(int j=0;j<15;j++){vec3 c=fpos(j,s);if(c.y<.1)continue;vec3 oc=ro-c;float b=dot(oc,rd);if(b*b-dot(oc,oc)+21.<0.)continue;mat3 R=frot(j,s);vec3 o=oc*R,d=rd*R;float t=-o.y/d.y;if(t<1.||t>T)continue;vec3 q=o+d*t;
  if(abs(q.x)<2.6&&abs(q.z)<3.65){T=t;bool top=d.y<0.;vec3 n=R*vec3(0,top?1.:-1.,0);vec3 al=top?face(vec2(.5-q.x/5.2,q.z/7.3+.5),mod(float(j)*7.+7.,16.),clamp(log2(t*.055),0.,5.)):vec3(.025,.105,.055)*(.8+.4*n2(q.xz*7.));
   vec3 L=normalize(vec3(.52,.62,.58));col=light(c,n,al);col+=pow(max(dot(reflect(rd,n),L),0.),24.)*vec3(.9,.65,.4)*.35;}}
 return col;}
void main(){vec2 p0=gl_FragCoord.xy;float a=smoothstep(0.,TB,uT),b=smoothstep(TB-.05,TB+3.2,uT),e=uT/uD;
 vec3 ro=mix(vec3(-6.,7.,-40.),vec3(17.,6.6,-41.),a)+vec3(-3.*b,2.*b,-6.*b-2.*max(0.,uT-TB)*.15);vec3 ta=mix(vec3(22.,0.,-13.),vec3(29.,1.,-12.),a)+vec3(-9.*b,14.*b,4.*b);
 float kick=exp(-max(0.,uT-TB)*7.)*step(TB,uT);ro+=kick*.5*vec3(sin(uT*90.),cos(uT*77.),0.);mat3 C=cam(ro,ta);float foc=mix(mix(33.,24.,a),36.,b);vec3 c=vec3(0);const int N=12;
 float rn=h2(p0+floor(uT*24.)*7.3);for(int i=0;i<N;i++){float f=float(i);float r=sqrt((f+.5)/float(N)),th=f*2.39996+rn*6.283;vec2 l=r*vec2(cos(th),sin(th));vec2 j=vec2(h1(f+rn*9.),h1(f*3.+rn*5.))-.5;
  vec2 p=(p0+j-.5*uR)/uR.y;vec3 d=normalize(vec3(p,1.45));vec3 fp=ro+C*(d*foc/d.z);vec3 o1=ro+C*vec3(l*mix(.75,.55,b),0.);float tm=uT+(f+rn)/float(N)*.021;bool fl=tm>=TB;c+=min(trace(o1,normalize(fp-o1),slow(tm),fl),vec3(5.));}
 c/=float(N);vec2 p=(p0-.5*uR)/uR.y;
 // 光の筋と塵
 float bm=smoothstep(-.35,.1,p.x*.55+p.y*.85-.15)*smoothstep(.75,.3,p.x*.55+p.y*.85-.15);c+=bm*vec3(.10,.068,.038)*(.35+.9*fbm(p*2.2+uT*.05,4));
 float s=0.;for(int i=0;i<5;i++){float f=float(i);s+=flakes(p+vec2(-.5,.25)*slow(uT)*2.,3.+f*3.5,vec2(.015,-.012),mix(.16,.06,f/4.),f*23.)*(.05+.05*f);}c+=s*vec3(1.,.72,.42)*(.15+bm);
 o=vec4(c,1);}`;
