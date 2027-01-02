// The metal, in GLSL. Letters (LV, LF) and drops (DV, DF) are poured into one distance field, with an
// optional sheet over the page (HF). RF relaxes that field into a puddle's height (a screened Poisson
// equation: the shape gravity and surface tension give a heavy liquid), WF ripples it, SF lights it.
import { BASE, E, PAD, TH, TW } from "./atlas";

export const VS = `#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);}`;
const POKE = `uniform vec4 poke;uniform vec2 pv;uniform sampler2D wv;uniform vec2 V;
vec2 warp(vec2 p){vec2 d=p-poke.xy;p-=pv*exp(-dot(d,d)/(poke.z*poke.z));
  vec2 e=vec2(6.,0.),q=p/V;q.y=1.-q.y;vec2 o=6./V;
  return p+poke.w*vec2(texture(wv,q+vec2(o.x,0)).r-texture(wv,q-vec2(o.x,0)).r,-(texture(wv,q+vec2(0,o.y)).r-texture(wv,q-vec2(0,o.y)).r));}`;
export const LV = `#version 300 es
layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec3 c;uniform vec2 V;out vec2 l;out vec2 pg;flat out vec4 A;flat out vec4 B;flat out vec3 C;
void main(){vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);float cur=a.w;vec2 lo=vec2(-.2,-1.05),hi=vec2(cur+.2,.46);l=mix(lo,hi,q);vec2 m=vec2(cur*.5,-.36);float s=sin(c.z),k=cos(c.z);vec2 p=a.xy+(m+mat2(k,s,-s,k)*(l-m))*a.z;pg=p;A=a;B=b;C=c;gl_Position=vec4(p.x/V.x*2.-1.,1.-p.y/V.y*2.,0.,1.);}`;
export const LF = `#version 300 es
precision highp float;uniform sampler2D at;uniform vec2 AS;in vec2 l;in vec2 pg;flat in vec4 A;flat in vec4 B;flat in vec3 C;out vec4 o;${POKE}
float sd(float tile,float adv,vec2 q){float x=q.x<0.?q.x:q.x>A.w?adv+q.x-A.w:q.x*adv/A.w;vec2 t=vec2(${PAD}.,${BASE}.)+vec2(x,q.y)*${E}.;t=clamp(t,vec2(1),vec2(${TW - 1}.,${TH - 1}.));
  float n=floor(AS.x/${TW}.);return texture(at,(t+vec2(mod(tile,n)*${TW}.,floor(tile/n)*${TH}.))/AS).r/${E}.;}
void main(){vec2 q=(warp(pg)-A.xy)/A.z;if(C.z!=0.){vec2 m=vec2(A.w*.5,-.36);float s=sin(C.z),k=cos(C.z);q=m+mat2(k,-s,s,k)*(q-m);}float d=mix(sd(B.x,B.z,q),sd(B.y,B.w,q),C.x)*A.z+C.y;float w=exp(min(d/max(.012*A.z,.8),9.));o=vec4(w,0.,w*A.z,0.);}`;
export const DV = `#version 300 es
layout(location=0)in vec4 a;layout(location=1)in vec2 b;uniform vec2 V;uniform float K;out vec2 p;flat out vec4 A;flat out vec2 B;
void main(){vec2 q=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;p=a.xy+q*(a.z*1.8+K*9.);A=a;B=b;gl_Position=vec4(p.x/V.x*2.-1.,1.-p.y/V.y*2.,0.,1.);}`;
export const DF = `#version 300 es
precision highp float;uniform float K;in vec2 p;flat in vec4 A;flat in vec2 B;out vec4 o;${POKE}
void main(){vec2 d=warp(p)-A.xy;float s=length(B);vec2 u=s>.001?B/s:vec2(1,0);d=vec2(dot(d,u)/(1.+s),dot(d,vec2(-u.y,u.x))*(1.+s*.6));float w=exp(min((A.z-length(d))/K,9.));o=vec4(0.,w,w*A.z*12.,0.);}`;
const PHI = `uniform sampler2D F;uniform float K,G;
vec3 phi(vec2 uv){vec4 f=texture(F,uv);float em=f.r+f.g<1e-5?0.:f.b/(f.r+f.g);float kl=max(.012*em,.8);float a=f.r<2e-5?-99.:log(f.r)*kl,b=f.g<2e-5?-99.:log(f.g)*K;float k=G;float h=clamp(.5+.5*(a-b)/k,0.,1.);float x=mix(b,a,h)+k*h*(1.-h);if(f.a>.5){float q=f.a-21.,k2=G*1.7,g=clamp(.5+.5*(x-q)/k2,0.,1.);x=mix(q,x,g)+k2*g*(1.-g);em=mix(78.,em,g);}return vec3(x,clamp(em*.13,2.5,46.),em);}`;
// a sheet of metal over the page: it floods out from a point, then tears (holes) and pulls back to a box
export const HF = `#version 300 es
precision highp float;uniform vec2 V,R;uniform vec4 fl,bx,ct,pl;uniform vec3 ho[16];uniform float er,t;out vec4 o;
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
void main(){vec2 uv=gl_FragCoord.xy/R,p=vec2(uv.x,1.-uv.y)*V,p0=p;p+=8.*vec2(sin(p.y*.0085+t*1.5)+.3*sin(p.y*.021-t*2.2),sin(p.x*.0075-t*1.3)+.3*sin(p.x*.019+t*1.9));
  float d=fl.z-length((p-fl.xy)*vec2(1.,fl.w));vec2 q=abs(p-bx.xy)-bx.zw;d=sm(d,60.-(length(max(q,0.))+min(max(q.x,q.y),0.)),70.);
  if(ct.z>1.){float r=min(60.,min(ct.z,ct.w));vec2 c=abs(p-ct.xy)-ct.zw+r;d=sm(d,length(max(c,0.))+min(max(c.x,c.y),0.)-r,46.);}
  if(pl.z>1.){float r=min(34.,min(pl.z,pl.w));vec2 c=abs(mix(p0,p,.14)-pl.xy)-pl.zw+r;d=-sm(-d,length(max(c,0.))+min(max(c.x,c.y),0.)-r,40.);}
  for(int i=0;i<16;i++)if(ho[i].z>0.)d=sm(d,length(p-ho[i].xy)-ho[i].z,46.);o=vec4(0,0,0,clamp(d-er,-20.,140.)+21.);}`;
export const RF = `#version 300 es
precision highp float;uniform sampler2D U;uniform vec2 S;uniform float h,sc;out vec4 o;${PHI}
void main(){vec2 uv=gl_FragCoord.xy/S;vec3 f=phi(uv);float c=clamp(.5+f.x/h,0.,1.);if(c<=0.){o=vec4(0);return;}
  vec2 q=uv+vec2(0,sc),e=1./S;float s=texture(U,q+vec2(e.x,0)).r+texture(U,q-vec2(e.x,0)).r+texture(U,q+vec2(0,e.y)).r+texture(U,q-vec2(0,e.y)).r;
  o=vec4(c*(s+h*h)/(4.+h*h/(f.y*f.y)),0,0,1);}`;
export const WF = `#version 300 es
precision highp float;uniform sampler2D U;uniform vec2 S,V;uniform vec4 hit;uniform float sc;out vec4 o;
void main(){vec2 uv=gl_FragCoord.xy/S+vec2(0,sc),e=1./S;vec2 c=texture(U,uv).rg;float s=texture(U,uv+vec2(e.x,0)).r+texture(U,uv-vec2(e.x,0)).r+texture(U,uv+vec2(0,e.y)).r+texture(U,uv-vec2(0,e.y)).r;
  float n=(c.r*2.-c.g+.34*(s-4.*c.r))*.972;vec2 p=vec2(uv.x,1.-uv.y)*V-hit.xy;n+=hit.w*exp(-dot(p,p)/(hit.z*hit.z));o=vec4(clamp(n,-3.,3.),c.r,0,1);}`;
export const SF = `#version 300 es
precision highp float;uniform sampler2D U,wv;uniform vec2 S,V,R,WS;uniform float t,h,pr,emb,dk;uniform vec4 ky,br;uniform vec3 kp;out vec4 o;${PHI}
float cub(vec2 uv){vec2 p=uv*S-.5,i=floor(p),f=p-i,f2=f*f,f3=f2*f;vec2 w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,a=w0+w1,b=w2+w3;vec2 A=(i-.5+w1/a)/S+0.,B=(i+1.5+w3/b)/S;
  return a.y*(a.x*texture(U,vec2(A.x,A.y)).r+b.x*texture(U,vec2(B.x,A.y)).r)+b.y*(a.x*texture(U,vec2(A.x,B.y)).r+b.x*texture(U,vec2(B.x,B.y)).r);}
float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
float bd(float x,float w){return smoothstep(w,0.,abs(x));}
// the room it reflects, as brightness only: bright above, a dark floor low on every rim, one window
float room(vec3 r,float k){float y0=r.y+.14*r.x,y=y0+k,x=r.x+k*.4,l=mix(.40,.84,smoothstep(-.50,.42,y0));
  l=mix(l,.0,smoothstep(-.26,-.48,y)*smoothstep(-.98,-.72,y));l=mix(l,.30,bd(y-.78,.20)*.7);l=mix(l,1.12,bd(y-.40,.16));
  return mix(l,.14,bd(y+.215-.17*sin(x*2.1+t*.22),.19)*.80);}
// what a wide sheet reflects: light falling off slowly, then one crisp edge
float wide(vec3 r,float k,float dk){ // dk: a darker room, so white text can sit on it
  float f=fract(r.y*.72+r.x*.34+k*.16+.74);float l=mix(mix(.04,.99,pow(smoothstep(.04,.86,f),1.2)),.04,smoothstep(.94,1.,f));l=mix(l,l*.30+.035,dk);return max(l,mix(.9,.36,dk)*bd(f-.075,.038));}
// the run button and the frosted bar it sits on. kp: how far it's pressed, how much it's hovered, how much of the bar is there
float rr(vec2 p,vec4 b,float r){r=min(r,min(b.z,b.w));vec2 w=abs(p-b.xy)-b.zw+r;return r-(length(max(w,0.))+min(max(w.x,w.y),0.));}
float kdi(vec2 p){return rr(p+.9*vec2(sin(p.y*.09+t*1.6),sin(p.x*.06-t*1.3)),ky,15.);}
// silver with cool shadows: slate in some places, indigo in others, and whites a touch lavender
vec3 tint(float l,float q){vec3 c=mix(vec3(.028,.030,.042),mix(vec3(.265,.295,.335),vec3(.225,.225,.405),q),smoothstep(0.,.30,l));c=mix(c,mix(vec3(.70,.725,.765),vec3(.695,.705,.80),q),smoothstep(.24,.60,l));c=mix(c,vec3(.94,.945,.972),smoothstep(.55,.86,l));return mix(c,vec3(1.03),smoothstep(.86,1.05,l));}
void main(){vec2 uv=gl_FragCoord.xy/R,p=vec2(uv.x,1.-uv.y)*V;vec3 f=phi(uv);
  vec2 q=1./V;float sd=min(14.,f.z*.05);vec3 fs=phi(uv+vec2(q.x*sd*.25,q.y*sd));float sh=sd<.2?0.:smoothstep(-sd*1.1,sd*.7,fs.x)*.20;sh*=smoothstep(-sd*2.3,-sd*1.7,f.x);
  if(f.x<-1.5){o=vec4(vec3(.08,.08,.09)*sh,sh);return;}
  vec2 gp=vec2(phi(uv+vec2(q.x,0)).x-phi(uv-vec2(q.x,0)).x,phi(uv+vec2(0,q.y)).x-phi(uv-vec2(0,q.y)).x)*.5;float gl=length(gp)+1e-4;
  float d=f.x/max(gl,.5),a=clamp(d*R.x/V.x+.5,0.,1.),L=f.y,e=exp(-max(d,.02)/L);
  vec2 rim=gp/gl*e/sqrt(2.*(1.-e)+1e-3);
  float u=cub(uv),z=h*.9;vec2 gu=vec2(cub(uv+vec2(z*q.x,0))-cub(uv-vec2(z*q.x,0)),cub(uv+vec2(0,z*q.y))-cub(uv-vec2(0,z*q.y)))/(2.*z);
  vec2 g=mix(rim,gu/sqrt(2.*u+.4),smoothstep(h*.3,h*1.9,d));
  vec2 w=1.5/WS,wg=vec2(texture(wv,uv+vec2(w.x,0)).r-texture(wv,uv-vec2(w.x,0)).r,texture(wv,uv+vec2(0,w.y)).r-texture(wv,uv-vec2(0,w.y)).r);
  vec2 c=vec2(p.x,-p.y)*.0062+vec2(t*.07,-t*.05);c+=.55*vec2(nz(c*.8+7.),nz(c*.8+31.));float s=.07;
  vec2 fl=vec2(nz(c+vec2(s,0))-nz(c-vec2(s,0)),nz(c+vec2(0,s))-nz(c-vec2(0,s)))/(2.*s);
  // on the sheet long slow swells carry the reflections, and the name stands up out of it
  vec4 f0=texture(F,uv);float sw=f0.a>.5?smoothstep(mix(4.,1.,dk),mix(70.,24.,dk),f0.a-21.):0.;vec2 swl=vec2(0);if(sw>0.){vec2 c2=p/V.y;swl=vec2(.42,.85)*.62*cos(dot(c2,vec2(1.5,3.1))+t*1.05+.4)+vec2(-.8,.55)*.40*cos(dot(c2,vec2(-2.7,1.9))+t*.8+2.1)+vec2(.9,.3)*.20*cos(dot(c2,vec2(4.1,1.3))-t*1.2+4.);
    if(emb>0.){float em=f0.b/(f0.r+f0.g+1e-6),kl=max(.012*em,.8);vec2 q3=q*2.;
      #define LD(o) (log(max(texture(F,uv+o).r,1e-5))*kl)
      float dl=LD(vec2(0));vec2 gd=vec2(LD(vec2(q3.x,0))-LD(-vec2(q3.x,0)),LD(vec2(0,q3.y))-LD(-vec2(0,q3.y)));float gn=length(gd);if(gn>1e-3)swl-=gd/gn*exp(-pow(abs(dl)/(em*.034),1.5))*emb*min(gn,1.);}}
  vec3 n=normalize(vec3(-g*1.02+fl*.21*smoothstep(0.,L,d)*(1.-.72*sw)-wg*1.5+swl*sw,.86));
  float ko=1.,ki=0.,kf=0.,bm=0.,kd=-99.,dk2=dk;if(kp.z>0.){dk2=dk*mix(1.,.45,smoothstep(br.y-150.,br.y+10.,p.y)*kp.z);bm=smoothstep(-.6,.6,rr(p,br,20.))*kp.z;}
  if(ky.z>1.){kd=kdi(p);if(kd>-40.){vec2 ge=vec2(kdi(p+vec2(1,0))-kdi(p-vec2(1,0)),kdi(p-vec2(0,1))-kdi(p+vec2(0,1)));ge/=length(ge)+1e-4;ki=smoothstep(-.6,.6,kd);
    // the rim is a thread of mercury: thick in places, thin in others, always on the move
    float rw=(3.4+4.2*nz(p*.034+vec2(t*.5,-t*.35))+1.6*kp.y)*(1.+.25*kp.x);kf=smoothstep(rw-.7,rw+.7,kd);float s3=clamp(kd/rw,0.,1.);
    vec3 nk=normalize(vec3(-ge*(1.-2.*s3)*1.35+.55*(vec2(nz(p*.045+t*.5),nz(p*.045+40.-t*.4))-.5)-wg*.5,.80));n=normalize(mix(n,nk,ki));sw*=1.-ki;
    ko=mix(1.-.42*exp(-max(-kd,0.)/mix(9.,3.,kp.x)),1.,ki);}}
  vec3 r=reflect(vec3(0,0,-1),n);
  // light splits where it turns: yellow on one side of a reflection, blue on the other. Some places more than others.
  float k=pr*(.35+1.1*smoothstep(.25,.75,nz(p*.006+vec2(t*.06,3.))))*(1.-sw*.45);
  float q2=smoothstep(.3,.7,nz(p*.005+vec2(9.,t*.05)));vec3 lq=vec3(room(r,k),room(r,k*.15),room(r,-k));if(sw>0.)lq=mix(lq,vec3(wide(r,k,dk2),wide(r,k*.25,dk2),wide(r,-k,dk2)),sw);vec3 col=vec3(tint(lq.r,q2).r,tint(lq.g,q2).g,tint(lq.b,q2).b);
  // warm light only shows as a thin amber edge coming out of the dark; in the lights it all but goes
  float lu=dot(col,vec3(.3,.5,.2)),wm=smoothstep(.0,.08,col.r-col.b);col=lu+(col-lu)*mix(1.1,mix(1.05,.24,smoothstep(.28,.66,lu)),wm);
  col=mix(col,vec3(lu)*vec3(.97,.985,1.05)+(col-lu)*mix(.44,.62,dk),sw);col*=mix(.82,1.,smoothstep(0.,.5,n.z));
  col=mix(col,mix(col,vec3(.955,.957,.968),.80),bm*(1.-ki));
  if(kf>0.){float q5=nz(p*.016+vec2(t*.35,-t*.2)),y5=(p.y-ky.y)/ky.w;vec3 fc=mix(vec3(.70,.70,.755),vec3(.90,.90,.93),clamp(.62-.34*y5+.5*(q5-.5),0.,1.))*(1.-.13*kp.x)+.05*kp.y;fc+=.10*exp(-max(kd-6.,0.)/2.2);col=mix(col,fc,kf*ki);}
  col*=ko;o=vec4(col*a,a)+vec4(vec3(.08,.08,.09)*sh,sh)*(1.-a);}`;
