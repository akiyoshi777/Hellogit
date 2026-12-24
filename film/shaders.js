// 各シーンのGLSL。uT=シーン内秒, uD=シーン長, uM=2Dマット(乗算済みα)
const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D uN, uM; uniform vec2 uR; uniform float uT, uD; uniform vec4 uA;
out vec4 o;
#define sat(x) clamp(x,0.,1.)
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*f*(f*(f*6.-15.)+10.);
 vec4 v=texelFetch(uN,ivec2(i)&255,0);return mix(mix(v.x,v.y,f.x),mix(v.z,v.w,f.x),f.y);}
vec3 nd(vec2 x){vec2 i=floor(x),f=x-i;vec2 u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);
 vec4 v=texelFetch(uN,ivec2(i)&255,0);float k1=v.y-v.x,k2=v.z-v.x,k3=v.x-v.y-v.z+v.w;
 return vec3(v.x+k1*u.x+k2*u.y+k3*u.x*u.y,du*(vec2(k1,k2)+k3*u.yx));}
const mat2 M2=mat2(.8,-.6,.6,.8);
float fbm(vec2 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*n2(p);p=M2*p*2.03+7.3;a*=.5;}return s;}
mat3 cam(vec3 ro,vec3 ta){vec3 w=normalize(ta-ro),u=normalize(cross(w,vec3(0,1,0)));return mat3(u,cross(u,w),w);}
float stars(vec2 p,float d){vec2 g=p*d,i=floor(g),f=fract(g)-.5;float h=h2(i);if(h<.86)return 0.;
 vec2 c=vec2(h2(i+3.1),h2(i+9.7))*.6-.3;float r=length(f-c);float b=pow((h-.86)/.14,6.)*3.+.12;
 return b*exp(-r*r*90.)*(.75+.25*sin(uT*(2.+5.*h2(i+1.7))+h*90.));}
vec4 matte(vec2 fc){return texture(uM,fc/uR);}
// 前景に焦点を置いた雪・塵。layersごとに大きさとボケが変わる
float flakes(vec2 p,float sc,vec2 v,float rad,float seed){p=p*sc+v*uT*sc;vec2 i=floor(p),f=fract(p);
 float h=h2(i+seed);vec2 c=vec2(.5)+.3*vec2(sin(uT*.8+h*40.),cos(uT*.6+h*70.));
 return step(.45,h)*smoothstep(rad,rad*.25,length(f-c))*(.3+.7*h2(i+seed+5.));}
vec3 waterN(vec2 p,float d,float amp){float e=.02+d*.003;vec3 s=vec3(0);float a=1.;vec2 q=p;
 float hx=0.,hz=0.;for(int i=0;i<6;i++){vec3 n=nd(q+uT*vec2(.35,.22)*(1.+float(i)*.35));
  float fade=1./(1.+d*d*.00012*float((i+1)*(i+1)));hx+=a*n.y*fade;hz+=a*n.z*fade;q=q*1.83+13.7;q=M2*q;a*=.72;}
 return normalize(vec3(-hx*amp,1.,-hz*amp));}
`;
const SCENES = {};

// 0: 闇に漂う塵とひとすじの光
SCENES.dust = COMMON+`void main(){vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y;vec3 c=vec3(.004,.005,.008);
 float beam=exp(-pow((p.x+.45*(p.y+.2)-.05)*2.2,2.))*(.5+.5*p.y+.2)*smoothstep(0.,4.,uT);
 beam*=.6+.8*fbm(p*2.5+vec2(uT*.05,-uT*.03),4);c+=beam*vec3(.045,.055,.08);
 for(int i=0;i<4;i++){float f=float(i);float d=flakes(p,3.+f*3.5,vec2(.012+.01*f,-.02-.004*f),mix(.2,.06,f/3.),f*17.);
  c+=d*mix(vec3(1.,.72,.42),vec3(.6,.75,1.),h1(f))*(.03+.05*f)*(.25+2.*beam);}
 o=vec4(c*smoothstep(0.,2.5,uT),1);}`;

// 1: 長野の冬山
SCENES.snow = COMMON+`
const vec3 L=normalize(vec3(.62,.36,.55));
float H(vec2 p,int n){p*=.34;float a=0.,b=1.;vec2 d=vec2(0);for(int i=0;i<n;i++){vec3 k=nd(p);d+=k.yz;a+=b*k.x/(1.+dot(d,d));b*=.5;p=M2*p*2.;}
 return a*2.5-1.15;}
float HH(vec2 p,int n){float r=smoothstep(3.,14.,p.y);return H(p,n)*mix(.25,1.25,r)-mix(.9,0.,r);}
vec3 sky(vec3 rd){float y=max(rd.y,0.);vec3 c=mix(vec3(.05,.072,.125),vec3(.007,.011,.028),sat(y*2.6));
 float m=max(dot(rd,L),0.);c+=vec3(.30,.38,.55)*(.10*pow(m,8.)+.35*pow(m,90.));
 vec2 s=rd.xy/rd.z;c+=stars(s,60.)*vec3(.8,.9,1.)*.9*(1.-pow(m,30.))+stars(s+4.,110.)*.4;
 float cl=fbm(s*vec2(2.,7.)+uT*.02,5);c=mix(c,vec3(.07,.10,.17)+.2*pow(m,12.),smoothstep(.5,.85,cl)*.55);
 float d=acos(min(m,1.));c+=vec3(1.5,1.6,1.75)*smoothstep(.026,.0245,d)*(.7+.4*fbm(s*45.,3));return c;}
void main(){vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y;float u=uT/uD;
 vec3 ro=vec3(-1.2+u*.9,1.05,-2.+u*1.1);mat3 C=cam(ro,ro+vec3(.12,.075,1.));vec3 rd=C*normalize(vec3(p,1.35));
 vec4 m=matte(gl_FragCoord.xy);bool vis=m.a<.999;vec3 c=vis?sky(rd):vec3(0);float t=.5;bool hit=false;
 if(vis)for(int i=0;i<150;i++){vec3 q=ro+rd*t;float h=q.y-HH(q.xz,5);if(h<.0012*t){hit=true;break;}t+=h*.42;if(t>34.||q.y>3.6)break;}
 if(hit){vec3 q=ro+rd*t;float e=.0022*t;vec2 g=vec2(HH(q.xz+vec2(e,0),10)-HH(q.xz-vec2(e,0),10),HH(q.xz+vec2(0,e),10)-HH(q.xz-vec2(0,e),10));
  vec3 n=normalize(vec3(-g.x,2.*e,-g.y));float sh=1.,s=.06;if(dot(n,L)>0.)for(int i=0;i<26;i++){vec3 r=q+L*s;float h=r.y-HH(r.xz,4);sh=min(sh,9.*h/s);s+=clamp(h,.05,.4);if(sh<.01||s>7.)break;}sh=sat(sh);
  float df=sat(dot(n,L));float snow=smoothstep(.42,.66,n.y+.22*fbm(q.xz*7.,4)-.08);
  vec3 al=mix(vec3(.05,.055,.07),vec3(.8,.86,.95),snow);
  // 谷を埋める針葉樹林
  float fo=smoothstep(.1,-.45,q.y)*smoothstep(.35,.6,fbm(q.xz*3.,4)+.12);al=mix(al,vec3(.035,.045,.055),fo*.9);
  vec3 lin=df*sh*vec3(.80,.86,1.)*1.7+(.5+.5*n.y)*vec3(.035,.06,.125);
  vec3 col=al*lin;float fg=1.-exp(-pow(t*.036,1.5));float low=exp(-max(q.y+.7,0.)*2.6)*sat(t*.09)*.55;
  c=mix(col,vec3(.045,.065,.11)+.12*pow(sat(dot(rd,L)),6.)*vec3(.6,.75,1.),sat(fg+low));}
 c=c*(1.-m.a)+m.rgb*m.rgb*1.6;
 // 窓の灯
 vec2 w=uA.xy;float r=length((p-w)*vec2(1.,1.2));c+=vec3(1.,.48,.14)*(.013/(r*r*16.+.016)*.22+.05*exp(-r*5.))*uA.z;
 float s=0.;for(int i=0;i<7;i++){float f=float(i);s+=flakes(p+vec2(.03*sin(uT*.5+f),0),2.2+f*3.1,vec2(-.035-.008*f,.17-.012*f),mix(.13,.075,f/6.),f*31.)*mix(.10,.42,f/6.);}
 c+=s*(vec3(.36,.44,.6)+vec3(.9,.4,.1)*exp(-r*5.)*uA.z);o=vec4(c,1);}`;

// 2: 夜明けの吊り橋
SCENES.bridge = COMMON+`
const vec3 S=normalize(vec3(.17,.052,1.));
vec3 sky(vec3 rd,bool hi){float y=max(rd.y,.0);float m=sat(dot(rd,S));
 vec3 c=mix(vec3(.95,.42,.20),vec3(.42,.30,.42),smoothstep(0.,.16,y));c=mix(c,vec3(.10,.15,.32),smoothstep(.08,.5,y));
 c*=.5+.5*pow(m,3.);c+=vec3(1.,.48,.18)*(.55*pow(m,14.)+1.1*pow(m,160.));
 vec2 q=rd.xz/(y+.10);float d=fbm(q*vec2(.55,1.)+vec2(uT*.03,0),hi?7:4);float d2=fbm(q*vec2(.55,1.)+vec2(uT*.03,0)+S.xz*.16,hi?5:3);
 float a=smoothstep(.44,.78,d)*smoothstep(.0,.09,y);float lit=sat((d-d2)*3.5+.5);
 vec3 cc=mix(vec3(.17,.14,.24),vec3(1.25,.55,.30),lit*(.35+.65*pow(m,2.)));c=mix(c,cc,a*.85);
 c+=vec3(9.,5.4,2.6)*smoothstep(.99955,.9998,m);return c;}
void main(){vec2 fc=gl_FragCoord.xy,p=(fc-.5*uR)/uR.y;float hz=uA.x;vec3 rd=normalize(vec3(p.x,p.y-hz,1.25));vec3 c;
 if(rd.y>0.)c=sky(rd,true);else{float t=22./max(-rd.y,.0007);vec2 w=rd.xz*t+vec2(0,uT*9.);
  vec3 n=waterN(w*.03,t*.045,.19);vec3 r=reflect(rd,n);r.y=abs(r.y)+.004;r=normalize(r);float F=.03+.97*pow(1.-sat(dot(n,-rd)),5.);
  F=min(F,.82);c=sky(r,false)*F+vec3(.012,.03,.05);
  float g=pow(sat(dot(r,S)),700.);c+=vec3(3.6,1.7,.7)*g;
  vec2 mp=vec2(p.x+n.x*.10,2.*hz-p.y+n.z*.22-.004);vec4 m=matte((mp*uR.y+.5*uR));c=mix(c,c*.22+m.rgb*.1,m.a*.62);
  c=mix(c,vec3(.62,.30,.20)*(.55+.45*pow(sat(dot(rd,S)),4.)),smoothstep(1500.,9000.,t)*.7);}
 // 遠い島影
 float isl=hz+.018+.035*fbm(vec2(p.x*2.2+3.,1.),6)*smoothstep(-1.3,-.2,p.x)*smoothstep(1.4,.5,p.x);
 if(p.y>hz&&p.y<isl)c=mix(c,vec3(.34,.19,.20),.75);
 if(p.y>hz-.0){vec4 m=matte(fc);c=c*(1.-m.a)+m.rgb;}
 c+=vec3(.55,.24,.12)*.35*exp(-abs(p.y-hz)*22.);
 o=vec4(c,1);}`;

// 3: 皆既日食  uA.x=月のずれ
SCENES.eclipse = COMMON+`
const vec2 SC=vec2(.0,.115);const float R=.118;
vec3 sun(vec2 p,float tot,bool hi){vec2 q=p-SC;float r=length(q),a=atan(q.y,q.x);vec2 mo=vec2(uA.x,uA.x*.35);
 vec3 c=vec3(0);float cv=smoothstep(R*1.03+.0015,R*1.03-.0015,length(q-mo));
 vec2 dir=q/max(r,1e-4);float st=0.,am=.55;vec2 k=dir*3.;for(int i=0;i<5;i++){st+=am*n2(k+vec2(float(i)*9.,r*(1.6+float(i))-uT*.02));k*=2.1;am*=.55;}
 float pole=.5+.5*cos(2.*a+.5);float x=max(r-R,0.)/R;
 float co=exp(-x*3.2)*1.6+.55*exp(-x*(1.05-.35*pole*st))*pow(st,2.6)*2.6+.05/(1.+x*x*2.2);
 co*=1.+.5*pow(st,3.);c+=vec3(.82,.9,1.)*co*tot*step(R*.98,r);
 c+=vec3(1.4,.16,.22)*tot*exp(-x*70.)*smoothstep(.55,.8,n2(vec2(a*7.,3.)))*2.;
 float disc=smoothstep(R+.0012,R-.0012,r);c+=disc*vec3(13.,9.4,6.)*(1.-.4*r*r/(R*R));
 c*=1.-cv;c+=cv*vec3(.001,.0012,.002)*(.6+.8*fbm((q-mo)*22.,4));return c;}
vec3 sky(vec2 p,float tot,float br,bool hi){float y=max(p.y+.30,0.);
 vec3 day=mix(vec3(.36,.42,.5),vec3(.07,.14,.30),sat(y*1.4))*.55;
 vec3 ngt=mix(vec3(.62,.27,.10),vec3(.045,.06,.13),smoothstep(0.,.17,y));ngt=mix(ngt,vec3(.010,.016,.042),smoothstep(.1,.6,y));
 vec3 c=mix(day,ngt,tot);float cl=fbm(vec2(p.x*1.7+uT*.012,y*9.),hi?6:3);c=mix(c,c*vec3(.35,.33,.4),smoothstep(.42,.75,cl)*exp(-y*6.)*.9);
 if(hi)c+=tot*(stars(p,26.)+.5*stars(p+3.,60.))*smoothstep(.15,.4,y)*vec3(.8,.9,1.);
 c*=1.-sat(tot*3.)*smoothstep(R*1.03+.0015,R*1.03-.0015,length(p-SC-vec2(uA.x,uA.x*.35)));c+=sun(p,tot,hi);float g=length(p-SC);c+=br*vec3(1.,.85,.65)*(.010/(g*g+.012)+.05);vec2 dp=p-SC-normalize(vec2(1.,.35))*R*sign(uA.w);float dd=dot(dp,dp);c+=abs(uA.w)*vec3(1.,.93,.82)*(.0016/(dd+.00005)+.006*exp(-dd*30.));return c;}
void main(){vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y;float tot=uA.y,br=uA.z;vec3 c;
 if(p.y>-.30)c=sky(p,tot,br,true);else{float d=-.30-p.y;float t=.55/max(d,.0012);vec2 w=vec2(p.x*t,t);
  vec3 n=waterN(w*1.3,t*.8,.2);vec2 r=vec2(p.x+n.x*.16*(1.+d*2.),-.30+d*1.9+abs(n.z)*.38);
  r.y=min(r.y,-.05);c=sky(r,tot,br,false)*mix(.62,.20,sat(d*4.))+vec3(.002,.006,.012);c=min(c,vec3(6.));
  float gl=exp(-p.x*p.x*(30.-90.*d))*pow(sat(n.z*2.2+.5),7.);c+=gl*(tot*vec3(.30,.36,.46)*.5+br*vec3(1.6,1.2,.8));}
 // 岬
 float hx=smoothstep(.42,1.3,p.x);float ld=-.30+.13*hx*(.55+.8*fbm(vec2(p.x*7.,2.),6));
 if(p.y<ld&&p.x>.42&&p.y>-.30-.035*hx)c=vec3(.004,.004,.006)*(1.+4.*(1.-tot));
 o=vec4(c,1);}`;

// 4: はやぶさ帰還
SCENES.reentry = COMMON+`
vec2 path(float t){return vec2(-1.25+2.0*t,.47-.47*t-.10*t*t);}
void main(){vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y;float u=uT/uD;float y=p.y+.36;
 vec2 q=M2*p+vec2(uT*.0015,0);vec3 c=mix(vec3(.022,.035,.05),vec3(.004,.007,.018),sat(y*1.6));
 float band=exp(-pow((q.y-.02)*3.6,2.));float dn=fbm(q*4.+3.,7),dd=fbm(q*vec2(5.,9.)+11.,7);
 vec3 mw=mix(vec3(.10,.12,.22),vec3(.34,.24,.18),exp(-pow(q.y*7.,2.)))*band*(.25+1.5*dn*dn);
 mw*=1.-.88*smoothstep(.42,.68,dd)*exp(-pow((q.y-.01)*8.,2.));c+=mw*.62;
 float s=stars(q,34.)*1.1+stars(q+5.,75.)*.9+stars(q+9.,150.)*(.35+1.2*band);c+=s*mix(vec3(.7,.85,1.),vec3(1.,.8,.6),n2(q*50.))*sat(y*4.);
 // 本体・破片・尾
 float T=uA.x;float br=uA.y;vec2 h=path(T);vec2 dir=normalize(path(T+.01)-h),nn=vec2(-dir.y,dir.x);vec3 f=vec3(0);
 if(T>0.){vec2 d=p-h;float al=-dot(d,dir),pe=dot(d,nn);
  float bend=.05*al*al;pe-=bend*.6;float tail=al>0.?exp(-al*(3.2-1.6*br)):exp(al*160.);float wd=.0022+.018*al*(al>0.?1.:0.);
  float tn=.5+1.1*n2(vec2(al*26.+uT*5.,pe*70.))*n2(vec2(al*9.+uT*2.,1.));
  f+=tail*exp(-pe*pe/(wd*wd))*vec3(1.,.55,.25)*(1.1+3.*br)*tn;
  f+=tail*exp(-pe*pe/(wd*wd*14.))*vec3(.25,.42,.40)*.35*(.4+br);
  f+=vec3(1.,.86,.66)*(.00042/(dot(d,d)+.00003))*(.35+1.6*br);
  for(int i=0;i<26;i++){float k=float(i);float born=.30+.42*h1(k+2.);float age=T-born;if(age<0.)continue;
   float lag=age*(.12+.55*h1(k*3.1));vec2 fp=path(T-lag)+nn*(h1(k*7.7)-.5)*age*.24;vec2 e=p-fp;float a2=-dot(e,dir),p2=dot(e,nn);
   float life=exp(-age*(2.5+5.*h1(k*5.3)));float fl=.6+.8*h1(k+floor(uT*24.));
   f+=life*fl*vec3(1.,.62+.2*h1(k),.35)*(.00010/(dot(e,e)+.000012)+(a2>0.?1.6*exp(-a2*14.)*exp(-p2*p2/(.000006+.0001*a2)):0.));}
  // 先を行くカプセル
  vec2 cp=path(T+.055*smoothstep(.25,.6,T))-nn*.012;vec2 e=p-cp;f+=vec3(1.,.95,.9)*.00006/(dot(e,e)+.000008)*smoothstep(.25,.4,T);}
 c+=f;
 // 大地
 float l=br*exp(-pow((p.x-h.x)*.9,2.));float g1=-.335+.035*fbm(vec2(p.x*1.6+8.,0.),6),g2=-.375+.03*fbm(vec2(p.x*3.+u*.05,4.),7);
 c+=vec3(.6,.4,.22)*l*.05*exp(-max(p.y-g1,0.)*7.);
 if(p.y<g1)c=vec3(.010,.011,.016)+l*vec3(.05,.028,.016);
 if(p.y<g2){float d=(g2-p.y);vec2 w=vec2(p.x/(d+.05),1./(d+.05));float b=fbm(w*vec2(2.5,1.6),6);
  c=vec3(.006,.006,.008)+l*vec3(.30,.135,.06)*(.25+.9*b)*smoothstep(0.,.02,d)*(.5+d*3.);
  float sb=smoothstep(.60,.70,n2(w*vec2(2.6,1.1)+5.));c*=1.-.45*sb;}
 o=vec4(c,1);}`;

// 5: 夜の海と灯籠
SCENES.sea = COMMON+`
vec3 sky(vec3 rd,bool hi){float y=max(rd.y,0.);vec3 c=mix(vec3(.035,.055,.10),vec3(.006,.012,.032),sat(y*3.));
 c+=vec3(.05,.055,.07)*exp(-y*22.);vec2 s=rd.xy/rd.z;if(hi)c+=(stars(s,42.)*1.3+stars(s+3.,90.)*.6)*sat(y*9.)*vec3(.8,.9,1.);
 float cl=fbm(rd.xz/(y+.12)*.6+uT*.01,hi?6:3);c=mix(c,vec3(.018,.026,.05),smoothstep(.48,.75,cl)*.7);return c;}
void main(){vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y;vec3 ro=vec3(uT*.05,1.15,uT*.16);vec3 rd=normalize(vec3(p.x,p.y-.10,1.3));
 vec3 c,wp=vec3(0),r=vec3(0);float t=1e5;bool wat=rd.y<-.0004;vec3 n=vec3(0,1,0);
 if(wat){t=-ro.y/rd.y;wp=ro+rd*t;n=waterN(wp.xz*1.1,t*.9,.115);r=reflect(rd,n);r.y=abs(r.y);float F=.03+.97*pow(1.-sat(dot(n,-rd)),5.);
  c=sky(normalize(r),false)*min(F,.8)*1.1+vec3(.0015,.004,.008);}else c=sky(rd,true);
 vec3 W=vec3(1.,.44,.13);float on=uA.x;
 for(int i=0;i<54;i++){float k=float(i);float z=2.8+46.*pow(h1(k*1.7+.3),1.7);float x=(h1(k*3.3+.9)-.5)*(3.+z*1.75);
  if(i==0){x=.75;z=4.3;}
  vec3 L=vec3(x+uT*.045*(h1(k)-.3),.16+.018*sin(uT*1.1+k*2.),z+uT*.11);float lit=smoothstep(0.,.18,on-h1(k*9.1)*.82);if(i==0)lit=1.;
  lit*=.82+.18*sin(uT*7.*h1(k+3.)+k)*n2(vec2(uT*3.,k));vec3 v=L-ro;if(v.z<.4)continue;vec2 sp=v.xy/v.z*1.3+vec2(0,.10);float s=1.3/v.z;
  vec2 d=(p-sp)/s;float rot=.05*sin(uT*.9+k);d=mat2(cos(rot),-sin(rot),sin(rot),cos(rot))*d;
  float ww=.105-.012*d.y*6.;float px=1.5/(uR.y*s);float b=smoothstep(px,-px,max(abs(d.x)-ww,abs(d.y)-.145));
  float fr=smoothstep(.007+px,.007,abs(abs(d.x)-ww+.004))+smoothstep(.007+px,.007,abs(abs(d.y)-.141));
  vec3 lc=W*(.22+1.7*exp(-dot(d-vec2(0,-.05),d-vec2(0,-.05))*95.))*lit+W*.006;lc*=.88+.2*n2(d*70.+k*9.);lc*=1.-.8*sat(fr);
  float fog=exp(-v.z*.018);c=mix(c,lc,b*fog);
  float g=dot(d,d);c+=W*lit*fog*(.0045/(g+.03)+.002*exp(-g*1.2))*(1.-b);
  if(wat){vec3 a=L-wp;float ta=max(dot(a,r),0.);vec3 cl=a-r*ta;float dd=dot(cl*vec3(1.,.42,1.),cl*vec3(1.,.42,1.));
   c+=W*lit*.85*exp(-dd*75.)*fog*step(0.,a.z+.4)*(1.-b);c+=W*lit*.010*exp(-dot(a.xz,a.xz)*2.6)*(1.-b);}
 }
 o=vec4(c,1);}`;

// 6/7: 都市  uA.x: 0=夜の空撮 1=無人の夜明け
SCENES.city = COMMON+`
const float W=.31;
float hh(vec2 c){float a=h2(c+17.),b=n2(c*.13+5.);float h=.35+1.5*a*a+2.6*pow(b,3.)*(.4+a);if(uA.x<.5&&h2(c+77.)>.965)h+=1.6;if(uA.x>.5)h=1.1+2.2*a;else h*=mix(.42,1.,smoothstep(1.,5.,abs(c.x+.5)));return h;}
vec3 sky(vec3 rd){float y=max(rd.y,0.);if(uA.x<.5){vec3 c=mix(vec3(.105,.062,.066),vec3(.008,.013,.032),smoothstep(0.,.34,y));
  float cl=fbm(rd.xz/(y+.18)*.9+uT*.02,6);return c+smoothstep(.4,.9,cl)*vec3(.06,.035,.04)*exp(-y*3.);}
 vec3 S=normalize(vec3(.0,.085,1.));float m=sat(dot(rd,S));vec3 c=mix(vec3(.80,.56,.42),vec3(.20,.30,.44),smoothstep(0.,.42,y));
 c+=vec3(1.,.62,.32)*(.55*pow(m,10.)+1.3*pow(m,300.));float cl=fbm(rd.xz/(y+.2)*1.1+uT*.01,6);return mix(c,vec3(.95,.72,.6),smoothstep(.45,.85,cl)*.35);}
vec3 shade(vec3 ro,vec3 rd,out float T,int N,out vec3 np){vec2 c=floor(ro.xz),s=sign(rd.xz),iv=1./max(abs(rd.xz),1e-5);
 vec2 tm=(s*(c-ro.xz)+max(s,0.))*iv;T=1e5;vec3 col=sky(rd);np=vec3(0);float tg=rd.y<0.?-ro.y/rd.y:1e5;
 for(int i=0;i<N;i++){float h=hh(c);vec2 ct=c+.5;vec3 bc=vec3(ct.x,h*.5,ct.y),bs=vec3(W,h*.5,W);
  vec2 v=h2(c+31.)*vec2(.05,.05);bs.xz-=v;vec3 m=1./rd,n=m*(ro-bc),k=abs(m)*bs;vec3 a=-n-k,b=-n+k;float tn=max(max(a.x,a.y),a.z),tf=min(min(b.x,b.y),b.z);
  if(tn<tf&&tn>0.&&tn<tg){T=tn;vec3 q=ro+rd*T;np=-sign(rd)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz);float id=h2(c+3.);
   if(abs(np.y)>.5){col=uA.x<.5?vec3(.010,.011,.016)+.02*n2(q.xz*30.)*vec3(.6,.7,1.):vec3(.2);
    if(uA.x<.5&&h>2.){vec2 e=abs(abs(q.xz-ct)-bs.xz+.03);float r=dot(e,e);col+=vec3(3.,.10,.05)*exp(-r*2600.)*(.5+.5*sin(uT*3.+id*3.));}}
   else{vec2 uv=abs(np.x)>.5?q.zy:q.xy;vec2 g=vec2(mix(24.,40.,id),mix(17.,24.,h2(c+9.)));vec2 w=uv*g*(uA.x>.5?2.2:1.),wi=floor(w),wf=fract(w);
    float fw=T*g.y*(uA.x>.5?3.4:1.6)/uR.y;float aa=sat(fw*1.4);float vert=step(.6,h2(c+41.));
    float ms=smoothstep(.10-fw,.10+fw,wf.x)*smoothstep(.90+fw,.90-fw,wf.x)*smoothstep(.22-fw,.22+fw,wf.y)*smoothstep(.86+fw,.86-fw,wf.y);
    ms=mix(ms,.5,aa);float hs=h2(wi+c*7.1+np.xz*13.);float fl=h2(vec2(wi.y,c.x*3.+c.y));
    float dens=uA.x<.5?.20+.34*fl:uA.y;float on=mix(step(hs,dens),dens,sat(aa*1.5-.5));
    vec3 tint=mix(vec3(1.,.60,.27),mix(vec3(1.,.85,.62),vec3(.62,.82,1.),id),step(.42,h2(c+55.)));
    if(uA.x<.5){col=mix(vec3(.013,.015,.022),vec3(.022,.018,.02),id)*(1.+1.5*exp(-q.y*2.));col+=on*ms*tint*(.12+.75*pow(h2(wi*1.7+c),2.))*.75;
     col+=vec3(1.,.42,.16)*.30*exp(-q.y*5.);
     // 看板の光
     if(h2(c+88.)>.93&&q.y<h*.55&&q.y>h*.38&&abs(np.z)>.5){vec3 nc=.5+.5*cos(6.28*(h2(c+91.)+vec3(0,.33,.67)));col=nc*(.5+.9*n2(uv*vec2(14.,9.)+uT*.8));}}
    else{vec3 al=mix(vec3(.17,.18,.2),vec3(.30,.27,.24),id);vec3 rf=sky(reflect(rd,np));float lit=np.x!=0.?.75:.35;
     col=al*lit*(.35+.5*sat(q.y*.6))*vec3(.9,.95,1.1);col=mix(col,rf*.42+al*.05,ms*.7);col+=on*ms*vec3(1.,.66,.35)*1.1;
     col*=mix(.55,1.,sat(q.y*3.));}}
   break;}
  if(tm.x<tm.y){if(tm.x>tg)break;tm.x+=iv.x;c.x+=s.x;}else{if(tm.y>tg)break;tm.y+=iv.y;c.y+=s.y;}
  if(ro.y+rd.y*min(tm.x,tm.y)>5.2&&rd.y>0.)break;}
 if(T>9e4&&tg<9e4){T=tg;vec3 q=ro+rd*T;np=vec3(0,1,0);vec2 f=fract(q.xz)-.5;
  if(uA.x<.5){float sx=.5-abs(f.x),sz=.5-abs(f.y);col=vec3(.012,.011,.013);
   float lamp=pow(.5+.5*cos(q.x*25.13),6.)+pow(.5+.5*cos(q.z*25.13),6.);col+=vec3(1.,.48,.17)*(.12+.28*lamp)*(smoothstep(.2,.08,sx)+smoothstep(.2,.08,sz));
   // 車列: 進行方向で白と赤
   vec2 lx=vec2(fract(q.x+.5)-.5,fract(q.z+.5)-.5);float big=.004+T*.0011;
   for(int a=0;a<2;a++){float l=a==0?lx.x:lx.y,z=a==0?q.z:q.x;float row=floor((a==0?q.x:q.z)+.5);float sd=sign(l);
    float zz=z*7.-sd*uT*(2.2+h1(row+3.)*1.2)+row*3.7;float ci=floor(zz),cf=fract(zz)-.5;float has=step(.36,h2(vec2(ci,row+float(a)*50.)));
    float d1=abs(abs(l)-.045),d2=abs(cf)/7.;float g=exp(-(d1*d1+d2*d2*.35)/(big*big*6.))*has;
    bool away=(a==0)?sd>0.:sd>0.;col+=g*(away?vec3(2.6,.12,.05):vec3(2.4,2.,1.5))*min(1.,.012/big*1.);}}
  else{vec2 l=vec2(fract(q.x+.5)-.5,fract(q.z+.5)-.5);col=vec3(.045,.048,.055)*(.7+.6*fbm(q.xz*40.,3));float fw=T*2./uR.y;
   float curb=smoothstep(.15,.155,abs(l.x))*smoothstep(.15,.155,abs(l.y));col=mix(col,vec3(.12,.12,.125),curb);
   float dash=smoothstep(.004+fw,.004,abs(l.x))*step(.5,fract(q.z*9.))*step(.24,abs(l.y));float cw=step(.165,abs(l.y))*step(abs(l.y),.225)*step(abs(l.x),.14)*step(.5,fract(l.x*30.));
   float w=max(dash,cw);col=mix(col,vec3(.34),w*.8/(1.+T*.08));}}
 return col;}
vec3 render(vec2 fc){vec2 p=(fc-.5*uR)/uR.y;float u=uT/uD;vec3 ro,rd;mat3 C;
 if(uA.x<.5){ro=vec3(.02,2.95-u*.75,uT*.60);C=cam(ro,ro+vec3(.10-.10*u,-.40+.12*u,1.));rd=C*normalize(vec3(p.x*cos(.05*u)+p.y*.04,p.y,1.15));}
 else{ro=vec3(.0,.085+u*.03,.35+uT*.13);C=cam(ro,ro+vec3(0,.085,1.));rd=C*normalize(vec3(p,.95));}
 if(abs(rd.x)<1e-4)rd.x=1e-4;float T;vec3 n;vec3 c=shade(ro,rd,T,64,n);
 if(uA.x>.5){if(T<9e4&&n.y>.5&&rd.y<0.){vec3 q=ro+rd*T;float pd=smoothstep(.42,.62,fbm(q.xz*5.,4));vec3 nn=normalize(vec3((n2(q.xz*60.)-.5)*.05*(1.-pd),1.,(n2(q.xz*60.+9.)-.5)*.05*(1.-pd)));
   vec3 r=reflect(rd,nn);r.y=abs(r.y)+1e-4;float T2;vec3 n3;vec3 rc=shade(q+vec3(0,.001,0),r,T2,26,n3);float F=.05+.95*pow(1.-sat(-rd.y),5.);rc=mix(rc,vec3(.80,.58,.45),1.-exp(-T2*.05));c=mix(c,rc,F*mix(.38,.92,pd));}
  float m=sat(dot(rd,normalize(vec3(0,.085,1.))));vec3 fg=mix(vec3(.46,.48,.52),vec3(1.05,.70,.45),pow(m,6.));
  float a=1.-exp(-min(T,60.)*.075);if(T<9e4)c=mix(c,fg,a);else c=mix(c,fg,.45*exp(-max(rd.y,0.)*6.));}
 else{float a=1.-exp(-min(T,60.)*min(T,60.)*.0035);if(T<9e4)c=mix(c,vec3(.092,.056,.062),a);}
 return c;}
void main(){vec3 c=.5*(render(gl_FragCoord.xy+vec2(.25,-.25))+render(gl_FragCoord.xy+vec2(-.25,.25)));
 vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y;
 if(uA.x>.5){vec4 m=matte(gl_FragCoord.xy);c=c*(1.-m.a)+m.rgb;
 float s=0.;for(int i=0;i<3;i++)s+=flakes(p,4.+float(i)*4.,vec2(.02,.03),.05,float(i)*7.);c+=s*vec3(.3,.2,.12)*.25;}
 else{// 雨粒の名残(レンズ上のボケ)
  for(int i=0;i<16;i++){float k=float(i);vec2 b=vec2((h1(k*2.1)-.5)*2.5,(h1(k*5.7)-.5)*1.05)+.01*vec2(sin(uT*.3+k),-uT*.4*h1(k));float r=.018+.035*h1(k*8.);float d=length(p-b);
   vec3 bc=mix(vec3(1.,.5,.2),vec3(.4,.6,1.),h1(k*4.4));c+=bc*.035*smoothstep(r,r*.93,d)*(.5+.7*smoothstep(r*.5,r,d));}}
 o=vec4(c,1);}`;

// 8: 雲海の日の出
SCENES.sunrise = COMMON+`
vec3 S;
float H(vec2 p,int n){float a=.5,s=0.;p=p*.23+vec2(uT*.012,-uT*.006);for(int i=0;i<n;i++){s+=a*n2(p);p=M2*p*2.07+1.7+uT*.008*float(i);a*=.47;}
 return s*s*2.5;}
float fuji(vec2 p){float r=length(p-vec2(-7.6,30.));return 7.6*exp(-r*.205)-1.25-.55*smoothstep(.75,.0,r)*1.3+.22*(fbm(p*1.3,4)-.5)*smoothstep(0.,3.,r);}
vec3 sky(vec3 rd){float y=max(rd.y,0.),m=sat(dot(rd,S)),e=uA.x;vec3 c=mix(vec3(.96,.43,.17),vec3(.46,.33,.42),smoothstep(0.,.17,y));c=mix(c,vec3(.09,.17,.40),smoothstep(.08,.55,y));
 c*=mix(.28,1.,e)*(.55+.45*pow(m,2.));c+=e*vec3(1.,.55,.22)*(.5*pow(m,12.)+1.5*pow(m,220.));
 float cl=fbm(rd.xz/(y+.14)*vec2(.5,1.4)+uT*.008,7);c=mix(c,vec3(1.3,.58,.38)*mix(.3,1.,e)*(.4+.6*m),smoothstep(.5,.82,cl)*.6*smoothstep(.02,.16,y));
 c+=(1.-e)*stars(rd.xy/rd.z,40.)*smoothstep(.12,.4,y);c+=vec3(16.,10.,5.)*smoothstep(.99950,.9997,m)*e;return c;}
void main(){vec2 fc=gl_FragCoord.xy,p=(fc-.5*uR)/uR.y;float u=uT/uD;S=normalize(vec3(.14,uA.y,1.));
 vec3 ro=vec3(u*.7,3.1+u*.35,u*1.);mat3 C=cam(ro,ro+vec3(0.,-.055,1.));vec3 rd=C*normalize(vec3(p,1.25));vec4 m=matte(fc);bool vis=m.a<.999;vec3 c=vis?sky(rd):vec3(0);float e=uA.x;
 float t=1.;bool hit=false;bool mt=false;if(vis&&rd.y<.17)for(int i=0;i<130;i++){vec3 q=ro+rd*t;float a=q.y-H(q.xz,5),b=q.y-fuji(q.xz);float h=min(a,b);if(h<.003*t){hit=true;mt=b<a;break;}t+=h*(mt?.3:.55)+.004;if(t>75.)break;}
 if(hit){vec3 q=ro+rd*t;vec3 col;float x=.004*t+.01;
  if(mt){vec3 n=normalize(vec3(fuji(q.xz-vec2(x,0))-fuji(q.xz+vec2(x,0)),2.*x,fuji(q.xz-vec2(0,x))-fuji(q.xz+vec2(0,x))));
   float sn=smoothstep(3.5,4.6,q.y+1.6*(fbm(q.xz*vec2(3.,3.),5)-.5));col=mix(vec3(.05,.06,.10),vec3(.42,.42,.55),sn)*(.30+.7*e)*(.55+1.9*sat(dot(n,S)));}
  else{float h0=H(q.xz,8);vec3 n=normalize(vec3(H(q.xz-vec2(x,0),8)-H(q.xz+vec2(x,0),8),2.*x,H(q.xz-vec2(0,x),8)-H(q.xz+vec2(0,x),8)));
   float d=sat(dot(n,S)*1.3+.12);float occ=sat(h0*.75+.15);float th=exp(-max(H(q.xz+S.xz*.5,5)-h0,0.)*3.);
   col=mix(vec3(.13,.15,.27),vec3(.30,.27,.38),occ)*(.4+.6*e);col+=e*vec3(1.25,.60,.32)*d*th*occ*1.25;}
  float m=sat(dot(rd,S));vec3 fg=mix(vec3(.42,.32,.40),vec3(1.1,.55,.27),pow(m,5.))*mix(.33,1.,e);c=mix(col,fg,1.-exp(-pow(t*.021,1.5)));}
 c=c*(1.-m.a)+m.rgb;
 o=vec4(c,1);}`;
SCENES.end = COMMON+`void main(){vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y;vec3 c=vec3(.003,.003,.005);
 for(int i=0;i<4;i++){float f=float(i);c+=flakes(p,3.+f*3.5,vec2(.01,-.03-.006*f),mix(.2,.06,f/3.),f*17.)*vec3(1.,.6,.3)*(.008+.012*f);}
 c+=vec3(1.,.5,.2)*.012*exp(-dot(p,p)*3.);o=vec4(c,1);}`;

// ---------- ポスト ----------
const PV=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
const PH=`#version 300 es
precision highp float;uniform sampler2D uS,uB,uK,uX;uniform vec2 uR,uSun;uniform float uT,uRay,uE,uW,uMode;uniform vec3 uG;out vec4 o;
`;
const POST={
down:PH+`void main(){vec2 u=gl_FragCoord.xy/uR,d=1./vec2(textureSize(uS,0));vec3 c=vec3(0);
 for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec3 s=texture(uS,u+vec2(i,j)*d*1.3).rgb;c+=min(s,vec3(14.))*(i==0?2.:1.)*(j==0?2.:1.);}c/=16.;
 if(uMode>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.35,1.4,l);}o=vec4(c,1);}`,
up:PH+`void main(){vec2 u=gl_FragCoord.xy/uR,d=1./vec2(textureSize(uB,0));vec3 c=vec3(0);
 for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture(uB,u+vec2(i,j)*d).rgb*(i==0?2.:1.)*(j==0?2.:1.);o=vec4(texture(uS,u).rgb+c/16.*.95,1);}`,
streak:PH+`void main(){vec2 u=gl_FragCoord.xy/uR;vec3 c=vec3(0);float w=0.;for(int i=-28;i<29;i++){float k=exp(-abs(float(i))*.11);c+=texture(uS,u+vec2(float(i)*.0085,0)).rgb*k;w+=k;}
 vec3 r=vec3(0);if(uRay>0.){vec2 d=(uSun-u)/36.;vec2 q=u;float a=1.;for(int i=0;i<36;i++){q+=d*.92;r+=texture(uS,q).rgb*a;a*=.955;}r=r/36.*uRay;}
 o=vec4(c/w*vec3(.35,.55,1.)*uMode+r,1);}`,
final:PH+`float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 u=gl_FragCoord.xy/uR;vec2 q=u-.5;vec2 wv=.0006*vec2(sin(uT*3.1)+sin(uT*7.3),cos(uT*4.3));vec2 v=.5+(q+wv)*.992;
 float r2=dot(q*vec2(1.,.6),q*vec2(1.,.6));vec2 ca=q*r2*.011;
 vec3 c=vec3(texture(uS,v+ca).r,texture(uS,v).g,texture(uS,v-ca).b);
 c+=texture(uB,v).rgb*.042+texture(uK,v).rgb;c*=uE;c*=mix(1.,.40,smoothstep(.04,.36,r2));
 c=aces(c*1.12);c=pow(c,vec3(1./2.2));
 float l=dot(c,vec3(.3,.6,.1));c=mix(c,c*c*(3.-2.*c),.62);c=mix(vec3(l),c,1.06);c+=uG*(1.-l)*(1.-l)*.3*min(uE,1.);
 vec4 tx=texture(uX,u);c=c*(1.-tx.a)+tx.rgb;c=mix(c,vec3(1.,.985,.96),uW);
 vec2 g=floor(gl_FragCoord.xy*uMode);float s=floor(uT*24.);float gr=h(g+s*17.3)+h(g*1.0+s*31.7+91.)-1.;c+=gr*.034*(1.-.55*l);
 o=vec4(c,1);}`};
