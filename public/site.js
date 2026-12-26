/* Groundswell. No libraries. The page scrolls natively: nothing here slows, holds or takes over the scroll. */
(()=>{
const $=i=>document.getElementById(i),R=document.documentElement,still=matchMedia('(prefers-reduced-motion: reduce)').matches,tall=matchMedia('(max-aspect-ratio: 4/5)'),TAU=Math.PI*2;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},see=(el,f,o)=>new IntersectionObserver(e=>f(e[e.length-1].isIntersecting,e[e.length-1]),o).observe(el);
const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:1500}):f=>setTimeout(f,60);
R.classList.add('live');
/* Speed guard. If a device cannot keep up while a drawing is on screen, every drawing drops a little in resolution. The
   pace is judged against the screen's own: an iPhone in Low Power Mode runs every page at 30 frames a second, and that is
   not a slow device. */
let Q=1,own=17;const refits=[],live=new Set(),active=(c,v)=>{v?live.add(c):live.delete(c)};const hand=innerWidth<760,dpr=(a,b)=>{const d=devicePixelRatio||1;return hand?Math.max(Math.min(d,2),Math.min(d,3)*Q):Math.max(Math.min(d,a),Math.min(d,b)*Q)};
if(!still){let p=0,sum=0,n=0,rest=[];const watch=t=>{const d=t-p;p=t;if(live.size&&d<250&&!document.hidden){sum+=d;if(++n===50){const a=sum/n;sum=n=0;if(a>Math.max(21,own*1.3)&&Q>.5){Q=Q>.8?.72:.5;refits.forEach(f=>f())}}}else{sum=n=0;if(d<60&&!document.hidden){rest.push(d);if(rest.length===30){rest.sort((a,b)=>a-b);own=Math.min(34,rest[12]);rest=[]}}}requestAnimationFrame(watch)};requestAnimationFrame(watch)}
/* Everything that follows the scroll is read once per frame, and only while the page is moving. */
const onS=[];let sq=false;const tick=()=>{sq=false;const y=scrollY,h=innerHeight;for(const f of onS)f(y,h)};const ask=()=>{if(!sq){sq=true;requestAnimationFrame(tick)}};addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
/* Header */
const bar=$('bar');let ly=scrollY;onS.push((y,h)=>{bar.classList.toggle('on',y>h*.8);if(Math.abs(y-ly)>6){bar.classList.toggle('up',y>ly&&y>h);ly=y}});
document.querySelector('.home').addEventListener('click',e=>{e.preventDefault();scrollTo({top:0,behavior:still?'auto':'smooth'});history.replaceState(null,'',location.pathname+location.search)});
/* Menu */
const menu=$('menu');$('mb').addEventListener('click',()=>{menu.classList.remove('out');menu.showModal();menu.focus();R.style.overflow='hidden';films.forEach(f=>f.v.pause())});
const shut=()=>{if(!menu.open||menu.classList.contains('out'))return;menu.classList.add('out');R.style.overflow='';films.forEach(play);setTimeout(()=>{menu.close();menu.classList.remove('out')},still?0:300)};
$('mx').addEventListener('click',shut);menu.addEventListener('cancel',e=>{e.preventDefault();shut()});menu.addEventListener('click',e=>{if(e.target===menu||e.target.closest('a'))shut()});
/* Films: the dusk sea at the top and the end, and the light under the surface. A still sits under each one, and a film
   plays only while it is on screen. */
const saver=navigator.connection&&navigator.connection.saveData;let held=still||saver;const hero=$('top');
const films=[...document.querySelectorAll('.film')].map(el=>{const v=el.querySelector('video');v.addEventListener('playing',()=>v.classList.add('ready'));return{el,v,vis:false}});
function play(f){if(held||!f.vis||menu.open&&!menu.classList.contains('out')){f.v.pause();return}const s=tall.matches?f.v.dataset.tall:f.v.dataset.wide;if(f.src!==s){f.src=s;f.v.classList.remove('ready');f.v.src=s}const p=f.v.play();p&&p.catch(e=>{if(e.name==='NotAllowedError'&&!held){held=true;const go=()=>{removeEventListener('touchend',go);removeEventListener('click',go);held=false;films.forEach(play)};addEventListener('touchend',go,{passive:true});addEventListener('click',go)}})}
tall.addEventListener('change',()=>{films.forEach(play);horizon()});
/* The dive. The dusk sea and the light under it fill the same pinned screen. The page moves from one to the other as it
   scrolls, so there is no edge anywhere: the sea sinks and darkens, and the light comes up through it. */
const [dusk,under]=films,uel=under.el,shade=$('shade'),deep=$('mission');let far=0;
const vis=(f,v)=>{if(v!==f.vis){f.vis=v;play(f)}};
onS.push((y,h)=>{if(!far)far=deep.offsetHeight;const p=cl(y/(h*.80)),on=y<h*1.02+far;hero.style.visibility=on?'':'hidden';if(!on){vis(dusk,false);vis(under,false);return}
  vis(dusk,p<1);vis(under,y>2&&y<h*2.3);const a=ss(.18,.92,p);uel.style.opacity=a;shade.style.opacity=ss(0,.55,p)*.62;
  if(!still){const e=1-(1-p)*(1-p);dusk.el.style.transform=`translate3d(0,${(-7*e).toFixed(2)}%,0) scale(${(1+.16*e).toFixed(4)})`;uel.style.transform=`translate3d(0,${(-7.5*ss(0,1,cl(y/(h*1.3)))).toFixed(2)}%,0)`}});
addEventListener('resize',()=>{far=0});
/* fetch the second film early, while the first screen is being read */
if(!held)addEventListener('load',()=>setTimeout(()=>{if(!under.src){under.src=tall.matches?under.v.dataset.tall:under.v.dataset.wide;under.v.preload='auto';under.v.src=under.src}},1200));
films.slice(2).forEach(f=>see(f.el,v=>{f.vis=v;play(f)},{rootMargin:'120px'}));
/* The horizon in the film is level and fixed. Find it on this screen and stand the name just above it. */
const HZ={wide:.3667,tall:.3135},LAMP={wide:.0336,tall:.0139}; /* highest point the buoy's lamp reaches above the horizon, as a share of the film's height */
function horizon(){const W=hero.clientWidth,H=hero.clientHeight,t=tall.matches,ar=t?1168/2096:1.6,fh=Math.max(H,W/ar),op=parseFloat(getComputedStyle(films[0].v).objectPosition.split(' ')[1]);hero.style.setProperty('--hz',((H-fh)*op/100+HZ[t?'tall':'wide']*fh).toFixed(1)+'px');hero.style.setProperty('--gap',(LAMP[t?'tall':'wide']*fh+8).toFixed(1)+'px')}
horizon();addEventListener('resize',horizon);
/* The buoy's lamp. Its place in every other frame of the film was measured once, so a small glow can ride on it. The glow
   comes on a few seconds after arrival, or as soon as the page moves, and then breathes. It is moved, never redrawn. */
const LP={"tall":[7150,4012,7129,4036,7117,4057,7115,4075,7123,4088,7134,4093,7141,4088,7139,4074,7124,4050,7103,4018,7081,3980,7068,3940,7072,3899,7097,3859,7140,3819,7192,3779,7240,3737,7271,3692,7276,3642,7252,3587,7204,3529,7144,3466,7088,3398,7051,3326,7043,3253,7065,3186,7113,3128,7175,3086,7235,3058,7280,3042,7304,3034,7304,3029,7284,3027,7251,3029,7214,3034,7182,3043,7160,3057,7152,3074,7153,3095,7159,3120,7165,3148,7168,3178,7168,3209,7168,3243,7172,3277,7183,3313,7201,3352,7224,3392,7246,3434,7261,3476,7264,3516,7252,3555,7228,3592,7199,3626,7171,3658,7154,3689,7154,3719,7169,3751,7195,3782,7221,3813,7237,3841,7236,3867,7215,3888,7178,3904,7134,3914,7096,3921,7077,3928,7084,3936,7118,3948,7169,3963,7224,3980,7269,3996,7293,4008,7289,4014,7261,4012,7216,4003,7167,3989,7127,3974,7105,3959,7102,3948,7115,3938,7136,3931,7153,3924,7159,3918,7152,3912,7136,3904,7118,3894,7107,3883,7108,3873,7123,3869,7147,3873,7173,3886,7192,3907,7199,3933,7191,3960,7173,3986],"wide":[7611,4794,7623,4812,7646,4833,7675,4856,7702,4879,7720,4898,7724,4907,7712,4904,7688,4887,7660,4861,7635,4822,7621,4771,7621,4704,7635,4624,7656,4534,7676,4440,7689,4346,7693,4253,7689,4160,7680,4071,7673,3984,7672,3900,7681,3820,7698,3744,7717,3673,7732,3605,7737,3541,7729,3483,7708,3435,7680,3399,7652,3378,7634,3373,7629,3381,7640,3399,7663,3427,7691,3463,7717,3505,7734,3552,7738,3598,7729,3644,7713,3689,7693,3734,7677,3780,7668,3827,7668,3876,7675,3925,7684,3975,7691,4024,7691,4074,7684,4125,7670,4175,7653,4223,7637,4271,7628,4319,7630,4366,7643,4414,7664,4463,7691,4512,7715,4559,7733,4602,7739,4640,7735,4672,7722,4700,7702,4726,7681,4750,7665,4772,7657,4792,7657,4809,7662,4825,7668,4839,7672,4851,7670,4859,7663,4863,7652,4862,7641,4857,7634,4849,7636,4836,7647,4819,7666,4796,7689,4769,7708,4741,7719,4715,7718,4694,7708,4678,7690,4666,7670,4659,7655,4657,7647,4660,7647,4667,7651,4678,7655,4692,7654,4708,7647,4725,7634,4742,7619,4759,7610,4776]};
{let go=still;setTimeout(()=>go=true,2600);onS.push(y=>{if(y>24)go=true});
films.filter(f=>f.el.querySelector('.lamp')).forEach(f=>{const g=f.el.querySelector('.lamp'),w=f.el.querySelector('.glint');let W,H,ox,oy,lit=0,last=0;const fit=()=>{W=f.el.clientWidth;H=f.el.clientHeight;[ox,oy]=getComputedStyle(f.v).objectPosition.split(' ').map(parseFloat)};fit();addEventListener('resize',fit);
  const put=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;if(go)lit=still?1:Math.min(1,lit+dt/1.5);const tl=tall.matches,P=tl?LP.tall:LP.wide,ar=tl?1168/2096:1.6,fw=Math.max(W,H*ar),fh=fw/ar,q=((f.v.currentTime||0)*12)%96,i=Math.floor(q),r=q-i,j=(i+1)%96,px=P[i*2]+(P[j*2]-P[i*2])*r,py=P[i*2+1]+(P[j*2+1]-P[i*2+1])*r,X=(W-fw)*ox/100+px/1e4*fw,Y=(H-fh)*oy/100+py/1e4*fh,b=lit*(still?.95:.82+.18*Math.sin(t*.00125)),s=fh*.17/200;
    g.style.transform=`translate(${X}px,${Y}px) scale(${s})`;g.style.opacity=b;w.style.transform=`translate(${X}px,${Y+fh*(tl?.062:.125)}px) scale(${s*.34},${s*.8})`;w.style.opacity=b*.8};
  if(still){put(0);return}const run=t=>{if(f.vis){menu.open?last=t:put(t);requestAnimationFrame(run)}else f.going=false};const kick=()=>{if(f.vis&&!f.going){f.going=true;requestAnimationFrame(run)}};see(f.el,()=>requestAnimationFrame(kick),{threshold:[0,.01]});onS.push(kick);kick()})}
/* First screen: the words lift away before the dive. */
{const b=document.querySelector('.hero-b'),n=$('name');onS.push((y,h)=>{y=Math.min(y,h*1.4);const p=cl(y/(h*.34));if(!still){b.style.transform=`translate3d(0,${(-p*70).toFixed(1)}px,0)`;n.style.transform=`translate3d(0,${(-cl(y/h)*h*.16).toFixed(1)}px,0)`}b.style.opacity=1-p;b.style.visibility=p<1?'':'hidden';n.style.opacity=1-ss(.10,.44,y/h)})}
/* small WebGL helpers */
/* Small matrix helpers for the two 3D scenes. */
const M4={mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o},persp(f,a,n,z){const t=1/Math.tan(f/2),r=1/(n-z);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(z+n)*r,-1,0,0,2*z*n*r,0])},
  look(e,c){const n=v=>{const l=Math.hypot(...v);return v.map(q=>q/l)},x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],z=n([e[0]-c[0],e[1]-c[1],e[2]-c[2]]),X=n(x([0,1,0],z)),Y=x(z,X);return new Float32Array([X[0],Y[0],z[0],0,X[1],Y[1],z[1],0,X[2],Y[2],z[2],0,-d(X,e),-d(Y,e),-d(z,e),1])}};
const prog=(g,v,f)=>{const s=(t,q)=>{const o=g.createShader(t);g.shaderSource(o,q);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.warn(g.getShaderInfoLog(o));return o},p=g.createProgram();g.attachShader(p,s(g.VERTEX_SHADER,v));g.attachShader(p,s(g.FRAGMENT_SHADER,f));g.linkProgram(p);return{p,a:n=>g.getAttribLocation(p,n),u:n=>g.getUniformLocation(p,n)}};
/* The moving light in the menu. It is drawn only while the menu is open. */
function rays(c){const force=true;const g=c.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true});if(!g)return{go(){}};
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.warn(g.getShaderInfoLog(o));return o},p=g.createProgram();
  g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  g.attachShader(p,sh(g.FRAGMENT_SHADER,`precision highp float;uniform vec2 R;uniform float t,q,G;
float h(float n){return fract(sin(n*127.1)*43758.5453);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fan(float a,float w,float s){return n2(vec2(a*w,t*s))*n2(vec2(a*w*2.17+9.,t*s*1.35+4.))*1.7;}
void main(){vec2 u=gl_FragCoord.xy/R;float asp=R.x/R.y;vec2 p=vec2((u.x-.5)*asp,1.-u.y);vec2 S=vec2(.16*asp,-.62+.05*sin(t*.52));vec2 d=p-S;float a=atan(d.x,d.y),L=length(d);a+=p.y*(.050*sin(p.y*2.6-t*.62)+.022*sin(p.y*5.3-t*.97+1.3));
 float b=fan(a,13.,.34)*.62+fan(a,29.,.46)*.42+fan(a,67.,.62)*.30;b=pow(max(b-.15,0.),1.75)*2.7*(.90+.16*sin(t*.52-p.y*1.8));
 float dep=p.y;float fall=exp(-dep*q)*smoothstep(1.,.72,dep)*smoothstep(-.02,.10,dep);float cone=exp(-a*a*2.6);
 vec3 col=mix(vec3(.52,.92,.96),vec3(.09,.47,.60),smoothstep(0.,.60,dep))*b*fall*cone*G;
 col=col/(1.+col*1.25);
 col+=vec3(.10,.34,.40)*exp(-L*L*1.1)*fall*.55;
 float m=0.;for(int i=0;i<3;i++){float k=float(i),z=26.+k*17.;vec2 w=vec2((u.x*asp),u.y)*z+vec2(cos(t*.62+k*.9+u.y*2.),sin(t*.62+k*.9+u.y*2.))*(.42+.12*k)*(.4+.6*u.y)+vec2(0.,-t*.035);vec2 id=floor(w),f=fract(w)-.5;float r=h2(id+k*31.);if(r>.86){vec2 o=(vec2(h2(id+7.),h2(id+13.))-.5)*.7;float s=.05+.09*h2(id+3.);m+=smoothstep(s,0.,length(f-o))*(.35+.65*sin(t*.6+r*90.)*.5+.3)*(.9-.22*k);}}
 col+=vec3(.55,.86,.86)*m*(.14+.8*b*cone)*fall*.55;
 col+=(h2(gl_FragCoord.xy+fract(t))-.5)/200.;col=clamp(col,0.,1.);float al=clamp(max(col.r,max(col.g,col.b))*1.15,0.,1.);gl_FragColor=vec4(col,al);}`));
  g.linkProgram(p);g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const i=g.getAttribLocation(p,'a');g.enableVertexAttribArray(i);g.vertexAttribPointer(i,2,g.FLOAT,false,0,0);const U=n=>g.getUniformLocation(p,n),uR=U('R'),ut=U('t'),uq=U('q'),uG=U('G');
  let on=false,last=0,clock=20,W=0;const fit=()=>{const r=c.getBoundingClientRect();if(!r.width)return;const d=Math.min(devicePixelRatio||1,1.5)*(hand?1:Q);const w=Math.round(r.width*d),hh=Math.round(r.height*d);if(c.width!==w||c.height!==hh){c.width=w;c.height=hh}W=w};
  const draw=()=>{g.viewport(0,0,c.width,c.height);g.uniform2f(uR,c.width,c.height);g.uniform1f(ut,clock);g.uniform1f(uq,force?1.5:2.5);g.uniform1f(uG,force?.60:.66);g.drawArrays(g.TRIANGLES,0,3)};
  const run=s=>{if(!on)return;clock+=Math.min(.05,Math.max(0,(s-last)/1000));last=s;draw();requestAnimationFrame(run)};fit();draw();addEventListener('resize',()=>{fit();draw()});
  const go=v=>{if(v){fit();draw()}if(still){return}if(v&&!on){on=true;last=performance.now();requestAnimationFrame(run)}else on=v};if(!force)new IntersectionObserver(e=>go(e[e.length-1].isIntersecting)).observe(c);return{go}}
const mr=rays($('mrays'));$('mb').addEventListener('click',()=>mr.go(true));menu.addEventListener('close',()=>mr.go(false));
/* groundswell: ribbons drawn on the graphics card, some behind the letters and some in front. */
const word=$('word'),wcv=word.querySelector('canvas'),gl=wcv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});
if(gl){R.classList.add('gl');const T='groundswell',SEG=180;
  const COM=`precision highp float;uniform vec2 R;uniform float t,fs,sm;const float TAU=6.2831853;
  float sw(float u){return R.y*mix(.040,.030,sm)*sin(u*TAU*.8-t*.40);}`;
  const VR=COM+`attribute vec2 a;attribute vec4 l;attribute vec3 c;uniform float ex;varying float d,h,z;varying vec3 k;
  float ang(float u){return u*TAU*l.y+l.z-t*l.w+l.x*.34;}
  vec2 P(float u){float g=ang(u),r=R.y*mix(.38,.35,sm)*(l.w<0.?.66:1.);return vec2(u*R.x,R.y*.5+sw(u)*1.3+l.x*r*cos(g)+sin(u*TAU*1.3+t*.22)*r*.10);}
  void main(){float u=a.x*1.06-.03;vec2 p=P(u),q=P(u+.002);vec2 n=normalize(q-p);n=vec2(-n.y,n.x);z=sin(ang(u))*l.x;h=c.x*.5+ex;float w=h+1.;d=a.y*w;p+=n*d;k=vec3(c.y,c.z,0.);gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0.,1.);}`;
  const FR=`precision highp float;varying float d,h,z;varying vec3 k;uniform float pass,sm;
  void main(){float a=clamp(h+.5-abs(d),0.,1.),f=smoothstep(-.07,.07,z);vec3 c=k.x>1.5?vec3(.961,.706,.09):k.x>.5?vec3(.29,.65,.72):vec3(.514,.784,.765);float dp=abs(z);
  if(sm>.5&&k.x<1.5){if(pass<.5)a*=.24+.34*dp;else a=0.;}else if(pass<.5)a*=(1.-f)*(k.x>1.5?.8:.20+.34*dp);else if(pass<1.5)a*=f*smoothstep(.02,.2,dp);else a*=f*(k.x>1.5?1.:.42+.58*dp);
  a*=k.y;gl_FragColor=pass>.5&&pass<1.5?vec4(0.,0.,0.,a):vec4(c*a,a);}`;
  const VT=COM+`attribute vec2 a;varying vec2 v;void main(){v=a;float u=a.x;gl_Position=vec4(a.x*2.-1.,1.-(a.y*R.y+sw(u))/R.y*2.,0.,1.);}`;
  const FT=`precision highp float;varying vec2 v;uniform sampler2D x;void main(){float a=texture2D(x,v).a;vec3 c=mix(vec3(1.),vec3(.80,.885,.90),smoothstep(.36,.64,v.y));gl_FragColor=vec4(c*a,a);}`;
  const pg=(v,f)=>{const p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(([k,s])=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)});gl.linkProgram(p);p.u=n=>gl.getUniformLocation(p,n);p.a=n=>gl.getAttribLocation(p,n);return p};
  const pr=pg(VR,FR),pt=pg(VT,FT),bR=gl.createBuffer(),bT=gl.createBuffer(),tx=gl.createTexture();let n=0,W=0,H=0,D=1,small=false,on=false,clock=0,last=0,TV=0;
  const build=()=>{const v=[],add=(q,tw,ph,sp,w,kind,al)=>{const L=[q,tw,ph,sp],C=[w,kind,al];const pt=(i,s)=>v.push(i/SEG,s,...L,...C);if(v.length){const e=v.slice(-9);v.push(...e);pt(0,-1)}for(let i=0;i<=SEG;i++){pt(i,-1);pt(i,1)}};
    const N=small?12:20,tw=small?.66:.84;for(let i=0;i<N;i++){const q=i/(N-1)*2-1;add(q,tw,1.1,.15,small?1:1.25,0,1)}const M=small?4:6;for(let i=0;i<M;i++)add(i/(M-1)*2-1,small?.86:1.12,3.4,-.12,small?1.3:1.9,1,1);add(.84,small?.86:1.18,.2,.17,small?2.1:3,2,1);
    n=v.length/9;gl.bindBuffer(gl.ARRAY_BUFFER,bR);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
    const g=[];for(let i=0;i<=120;i++)g.push(i/120,0,i/120,1);TV=g.length/2;gl.bindBuffer(gl.ARRAY_BUFFER,bT);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g),gl.STATIC_DRAW)};
  const text=()=>{const o=document.createElement('canvas');o.width=wcv.width;o.height=wcv.height;const x=o.getContext('2d');x.scale(D,D);x.fillStyle='#fff';const tr=-.045,f=s=>`700 ${s}px "TeX Gyre Heros"`;let s=100;x.font=f(s);const wd=()=>{let p=0;const a=[];for(let i=0;i<T.length;i++){const w=x.measureText(T.slice(0,i+1)).width-x.measureText(T.slice(0,i)).width;a.push(p);p+=w+s*tr}return[a,p-s*tr]};let[a,w]=wd();s=100*W*(small?.90:.84)/w;x.font=f(s);[a,w]=wd();for(let i=0;i<T.length;i++)x.fillText(T[i],(W-w)/2+a[i],H*.5+s*.27);
    gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,o);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)};
  const fit=()=>{const r=wcv.getBoundingClientRect(),d=dpr(1.25,2);if(!r.width||(W===r.width&&H===r.height&&D===d))return;W=r.width;H=r.height;D=d;small=W<700;wcv.width=Math.round(W*D);wcv.height=Math.round(H*D);build();text()};
  const draw=()=>{gl.viewport(0,0,wcv.width,wcv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);
    const base=p=>{gl.useProgram(p);gl.uniform2f(p.u('R'),wcv.width,wcv.height);gl.uniform1f(p.u('t'),clock);gl.uniform1f(p.u('sm'),small?1:0)};
    const rib=(ps,ex)=>{base(pr);gl.bindBuffer(gl.ARRAY_BUFFER,bR);[['a',2,0],['l',4,8],['c',3,24]].forEach(([k,m,o])=>{const i=pr.a(k);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,m,gl.FLOAT,false,36,o)});gl.uniform1f(pr.u('pass'),ps);gl.uniform1f(pr.u('ex'),ex*D);gl.uniform1f(pr.u('fs'),D);gl.drawArrays(gl.TRIANGLE_STRIP,0,n)};
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);rib(0,D>1.5?.35:0);
    base(pt);gl.bindBuffer(gl.ARRAY_BUFFER,bT);const i=pt.a('a');gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,2,gl.FLOAT,false,0,0);gl.bindTexture(gl.TEXTURE_2D,tx);gl.drawArrays(gl.TRIANGLE_STRIP,0,TV);
    gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA);rib(1,small?1.1:2);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);rib(2,D>1.5?.35:0)};
  /* the clock moves by at most one ordinary frame, so a busy moment never makes the lines jump */
  const run=s=>{if(!on)return;if(menu.open){last=s;requestAnimationFrame(run);return}clock+=Math.min(.034,Math.max(0,(s-last)/1000));last=s;draw();requestAnimationFrame(run)};refits.push(()=>{W=0;fit();draw()});
  document.fonts.load('700 40px "TeX Gyre Heros"').then(()=>{W=0;fit();clock=5;draw()});let z;addEventListener('resize',()=>{clearTimeout(z);z=setTimeout(()=>{fit();draw()},80)});
  wcv.addEventListener('webglcontextlost',()=>R.classList.remove('gl'));
  if(!still)new IntersectionObserver(e=>{const v=e[e.length-1].isIntersecting;active(wcv,v);if(v&&!on){on=true;last=performance.now();requestAnimationFrame(run)}else on=v},{rootMargin:'60px'}).observe(word)}
/* A pinned screen that follows the scroll. It reports one number, 0 to n, that moves exactly with the page in both
   directions. The drawing eases towards it, so a wheel's steps turn into one smooth motion and nothing is ever held. */
function pinned(pin,n,f){let was=-1;onS.push((y,h)=>{const r=pin.getBoundingClientRect();const v=cl(-r.top/(r.height-h))*n;if(v!==was){was=v;f(v)}});
  return k=>{const r=pin.getBoundingClientRect(),y=Math.round(scrollY+r.top+(r.height-innerHeight)*k/n);scrollTo({top:y,behavior:'instant'})}}
/* The coast. Real elevation and sea floor, lit once by a low sun. It is drawn only while the camera is moving. */
{const AT=[[.0743,.2082],[.2514,.3009],[.5796,.2405],[.5623,.3641],[.5298,.4442],[.5135,.4442],[.5298,.4699],[.5663,.4756],[.6151,.5155],[.7512,.7423]],AR3=6/7,map=$('map'),cv=map.querySelector('.g3'),li=[...$('city').children],cn=$('cn'),ct=$('ct'),first=[cn.textContent,ct.textContent],phone=innerWidth<760;
  /* camera stops: [target u, target v, distance, bearing, tilt] */
  const KEY=[[.47,.50,phone?1.02:.80,.10,.98],[.13,.27,.40,.34,.56],[.255,.325,.36,.30,.52],[.565,.30,.42,.22,.60],[.555,.385,.36,.28,.55],[.53,.445,.31,.34,.54],[.515,.455,.29,.42,.53],[.528,.475,.29,.46,.53],[.562,.482,.30,.50,.53],[.612,.525,.31,.54,.53],[.745,.735,.34,.34,.52]];
  /* a phone visits six cities, from Hawthorne down the coast to San Diego; a computer visits all ten */
  if(phone){li.splice(0,4).forEach(e=>e.remove());AT.splice(0,4);KEY.splice(1,4);[...$('cp').children].slice(6).forEach(e=>e.remove());$('cpin').style.setProperty('--n',6)}
  const pins=AT.map(()=>{const e=document.createElement('i');e.className='pinm';map.querySelector('.pins').append(e);return e});
  let cur=-1,at=KEY[0].slice(),goal=at.slice(),soft=1,going=false,last=0;const g=cv.getContext('webgl',{alpha:false,antialias:true});let ready=false,P,N=0,V=null,hts=[],U;
  /* names change at most a few times a second, so a fast pass never flickers through the list */
  const cp=[...$('cp').children];let held2=0,wait=0;const show=k=>{if(k===cur)return;const now=performance.now();clearTimeout(wait);if(now-held2<170){wait=setTimeout(()=>show(k),170);return}held2=now;cur=k;cp.forEach((e,i)=>e.classList.toggle('on',i<=k));li.forEach((e,i)=>{e.classList.toggle('on',i===k);e.firstElementChild.setAttribute('aria-pressed',i===k)});pins.forEach((e,i)=>e.classList.toggle('on',i===k));const b=k<0?null:li[k].firstElementChild;cn.textContent=b?b.textContent:first[0];ct.textContent=b?b.dataset.t:first[1];if(!still)for(const e of[cn,ct]){e.classList.remove('sw1');void e.offsetWidth;e.classList.add('sw1')}};
  /* the camera's path: it lingers a little at each city and never quite stops */
  const path=t=>{const i=Math.min(KEY.length-2,Math.floor(t)),f=t-i,q=f*f*(3-2*f),e=f*.35+q*.65,A=KEY[i],B=KEY[i+1];return A.map((v,j)=>v+(B[j]-v)*e+(j===2?Math.sin(Math.PI*e)*Math.hypot(B[0]-A[0],B[1]-A[1])*.18:0))};
  const pic=async u=>{const r=await fetch(u);const b=await r.blob();return window.createImageBitmap?createImageBitmap(b):new Promise((k,j)=>{const i=new Image();i.onload=()=>k(i);i.onerror=j;i.src=URL.createObjectURL(b)})};
  const start=async()=>{if(!g||!g.getExtension('OES_element_index_uint'))return;const [hm,tx]=await Promise.all([pic('assets/img/height.png'),pic(phone||g.getParameter(g.MAX_TEXTURE_SIZE)<4096?'assets/img/relief-s.jpg':'assets/img/relief.jpg')]);
    const W=hm.width,H=hm.height,k=document.createElement('canvas');k.width=W;k.height=H;const kx=k.getContext('2d');kx.drawImage(hm,0,0);const d=kx.getImageData(0,0,W,H).data,st=phone?2:1,w=(W-1)/st+1,h=(H-1)/st+1,v=new Float32Array(w*h*3),ex=3600*2.9/455900;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=(j*w+i)*3,q=d[(j*st*W+i*st)*4]/255;v[o]=i/(w-1);v[o+1]=q*q*ex;v[o+2]=j/(h-1)}
    hts=AT.map(a=>{const q=d[(Math.round(a[1]*(H-1))*W+Math.round(a[0]*(W-1)))*4]/255;return q*q*ex});
    const ix=new Uint32Array((w-1)*(h-1)*6);let n=0;for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){const a=j*w+i;ix[n++]=a;ix[n++]=a+w;ix[n++]=a+1;ix[n++]=a+1;ix[n++]=a+w;ix[n++]=a+w+1}N=n;
    P=prog(g,'attribute vec3 a;uniform mat4 m;uniform vec3 e;varying vec2 u;varying float f;void main(){vec3 p=vec3(a.x,a.y,a.z*.857143);u=a.xz;f=distance(p,e);gl_Position=m*vec4(p,1.);}',
     'precision highp float;varying vec2 u;varying float f;uniform sampler2D s;uniform vec2 fg;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 c=texture2D(s,u).rgb;c=pow(c,vec3(1.04))*1.16;vec3 far=vec3(.055,.105,.145);float z=smoothstep(fg.x,fg.y,f);c=mix(c,far+vec3(.10,.055,.03)*z,z*.92);float ed=smoothstep(0.,.07,u.x)*smoothstep(1.,.93,u.x)*smoothstep(0.,.05,u.y)*smoothstep(1.,.93,u.y);c=mix(vec3(.0235,.090,.133),c,ed);c+=(h(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(c,1.);}');U={m:P.u('m'),e:P.u('e'),fg:P.u('fg')};
    g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,v,g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,ix,g.STATIC_DRAW);await new Promise(r=>idle(r));
    g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,tx);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
    const po=q=>(q&(q-1))===0,af=g.getExtension('EXT_texture_filter_anisotropic');if(po(tx.width)&&po(tx.height)){g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);af&&g.texParameterf(g.TEXTURE_2D,af.TEXTURE_MAX_ANISOTROPY_EXT,8)}else g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
    g.enable(g.DEPTH_TEST);g.useProgram(P.p);const ia=P.a('a');g.enableVertexAttribArray(ia);g.vertexAttribPointer(ia,3,g.FLOAT,false,0,0);ready=true;fit();draw(performance.now());R.classList.add('g3on');kick()};
  const fit=()=>{const r=map.getBoundingClientRect(),d=dpr(1,2),w=Math.round(r.width*d),h=Math.round(r.height*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}V={w:r.width,h:r.height}};
  const draw=s=>{const dt=Math.min(.05,Math.max(0,(s-last)/1000));last=s;{soft+=(1-soft)*(1-Math.exp(-dt*1.6));const f=still?1:1-Math.exp(-dt*9*soft);at=at.map((v,i)=>v+(goal[i]-v)*f)}const k=at,asp=V.w/V.h,ds=k[2]*(asp<1?1.12:1),b=k[3],e=k[4],T=[k[0]+(asp<1?-.02:0),.004,k[1]*AR3-ds*.05],E=[T[0]-Math.sin(b)*Math.cos(e)*ds,T[1]+Math.sin(e)*ds,T[2]+Math.cos(b)*Math.cos(e)*ds],m=M4.mul(M4.persp(.62,asp,.02,4),M4.look(E,T));
    g.viewport(0,0,cv.width,cv.height);g.clearColor(.0235,.09,.133,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniformMatrix4fv(U.m,false,m);g.uniform3f(U.e,...E);g.uniform2f(U.fg,ds*1.12,ds*2.6);g.drawElements(g.TRIANGLES,N,g.UNSIGNED_INT,0);
    AT.forEach((a,i)=>{const X=a[0],Y=hts[i],Z=a[1]*AR3,q=j=>m[j]*X+m[4+j]*Y+m[8+j]*Z+m[12+j],w=q(3);pins[i].style.transform=w>0?`translate3d(${((q(0)/w*.5+.5)*V.w).toFixed(1)}px,${((.5-q(1)/w*.5)*V.h).toFixed(1)}px,0)`:'translate3d(-99px,-99px,0)'})};
  const run=s=>{draw(s);if(at.some((v,i)=>Math.abs(v-goal[i])>2e-4))requestAnimationFrame(run);else{going=false;active(cv,false)}},kick=()=>{if(ready&&!going){if(still){draw(0);return}going=true;active(cv,true);last=performance.now();requestAnimationFrame(run)}};
  const load=()=>{if(load.d)return;load.d=1;start().catch(()=>{})};addEventListener('load',()=>setTimeout(()=>idle(load),900));see(map,v=>v&&load(),{rootMargin:'1200px'});
  const again=()=>{if(ready){fit();draw(performance.now())}};addEventListener('resize',again);refits.push(again);cv.addEventListener('webglcontextlost',()=>R.classList.remove('g3on'));
  /* the map's own words are gone before the next section reaches them */
  const sd=$('sandiego').querySelector('.wrap'),tx0={o:-1},tx=[map.querySelector('.th'),map.querySelector('.tc'),map.querySelector('.pins')];onS.push((y,h)=>{const t=sd.getBoundingClientRect().top;const o=ss(.80,1.12,t/h);if(o===tx0.o)return;tx0.o=o;tx.forEach(e=>{e.style.opacity=o;e.style.visibility=o?'':'hidden'})});
  const seen=pinned($('cpin'),li.length,t=>{goal=path(t);show(Math.round(t)-1);kick()});li.forEach((e,k)=>e.firstElementChild.addEventListener('click',()=>{soft=.28;seen(k+1)}))}
/* The frontiers: one cloud of points per field. As the page scrolls, a line of light passes down the drawing and leaves
   the next machine behind it. It moves with the scroll, both ways, so nothing scatters or shakes. */
{const cv=$('cloud'),g=cv.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true}),rows=[...$('tl').children],td=$('td');let shape=()=>{};
if(g){const small=innerWidth<760,N=small?14000:17000;let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  let jump=false;const S=[],todo=[],make=f=>todo.push(()=>{const a=new Float32Array(N*4);for(let i=0;i<N;i++){const p=f(i/N,i);a[i*4]=p[0];a[i*4+1]=p[1];a[i*4+2]=p[2];a[i*4+3]=p[3]||0}const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,a,g.STATIC_DRAW);S.push(b)});
  const cyl=(A,B,r,u,v)=>{const d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=Math.hypot(...d),n=d.map(q=>q/l),h=Math.abs(n[1])<.9?[0,1,0]:[1,0,0];let a=[n[1]*h[2]-n[2]*h[1],n[2]*h[0]-n[0]*h[2],n[0]*h[1]-n[1]*h[0]];const la=Math.hypot(...a);a=a.map(q=>q/la);const b=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]],c=Math.cos(u*TAU)*r,s=Math.sin(u*TAU)*r;return[0,1,2].map(k=>A[k]+d[k]*v+a[k]*c+b[k]*s)};
  /* 1. a tokamak: sixteen D shaped coils, a central column, and plasma winding inside */
  make((f,i)=>{if(f<.46){const n=16,k=i%n,q=k/n*TAU,t=rnd()*TAU,e=rnd(),w=(rnd()-.5)*.055,R0=.60+.40*Math.cos(t+.36*Math.sin(t)),y=.66*Math.sin(t),th=1+.075*(e<.5?1:-1)*(e<.92?1:rnd()),R1=.60+(R0-.60)*th;return[R1*Math.cos(q)-w*Math.sin(q),y*th,R1*Math.sin(q)+w*Math.cos(q),0]}
    if(f<.86){const l=i%26,ph=rnd()*TAU*3,q=ph,t=ph*1.6667+l/26*TAU,r=.20*(.72+.28*((l%3)/2)),k=1+.0*l;return[(.62+r*Math.cos(t))*Math.cos(q)*k,r*1.55*Math.sin(t),(.62+r*Math.cos(t))*Math.sin(q)*k,1]}
    if(f<.95){const q=Math.floor(rnd()*20)/20*TAU;return[.145*Math.cos(q),(rnd()-.5)*1.36,.145*Math.sin(q),0]}
    const q=rnd()*TAU,s=Math.floor(rnd()*4),r=[1.04,1.04,.86,.86][s],y=[.36,-.36,.60,-.60][s];return[r*Math.cos(q),y+(rnd()-.5)*.02,r*Math.sin(q),0]});
  /* 2. a flying wing */
  make((f,i)=>{const sp=1.28,s=rnd()*2-1,z=Math.abs(s),le=.62-z*.92,te0=z<.30?-.40+z*.95:z<.62?-.115-(z-.30)*.95:-.419+(z-.62)*.30,te=Math.min(le-.02,te0),ch=le-te;let c=rnd();const m=i%10;let S1=s,zz=z;if(m<3){c=[0,.0,1,1,.30,.62][i%6];}else if(m<6){zz=Math.round(z*17)/17;S1=Math.sign(s)*zz}
    const L=.62-zz*.92,T0=zz<.30?-.40+zz*.95:zz<.62?-.115-(zz-.30)*.95:-.419+(zz-.62)*.30,T=Math.min(L-.02,T0),C=L-T,x=L-c*C,body=Math.exp(-zz*zz*26),th=(.060*(1-zz*.86)+.115*body)*Math.sqrt(Math.max(0,c))*(1-c)*2.2,up=rnd()<.62?1:-.55,coc=body>.72&&c>.12&&c<.30?1:0;return[S1*sp,th*up-.02,-(x-.05)*sp,coc&&rnd()<.8?1:0]});
  /* 3. a double helix */
  make((f,i)=>{const tn=3.1,H=1.0;if(f<.66){const st=i%2,q=rnd(),a=q*TAU*tn+st*2.45,r=.36,o=rnd()*TAU,w=.036*Math.sqrt(rnd());return[r*Math.cos(a)+w*Math.cos(o),(q-.5)*2*H,r*Math.sin(a)+w*Math.sin(o),0]}
    const n=32,k=Math.floor(rnd()*n),q=(k+.5)/n,a=q*TAU*tn,b=a+2.45,v=rnd(),w=.012;return[.36*(Math.cos(a)*(1-v)+Math.cos(b)*v)+(rnd()-.5)*w,(q-.5)*2*H+(rnd()-.5)*w*1.6,.36*(Math.sin(a)*(1-v)+Math.sin(b)*v)+(rnd()-.5)*w,v<.5===(k%2===0)?1:0]});
  /* 4. a six axis arm */
  {const J=[[0,-.86,0],[0,-.40,0],[-.42,.38,0],[.38,.62,.06],[.70,.34,.10],[.76,.12,.11]],seg=[[J[0],[0,-.74,0],.36,.10],[[0,-.74,0],J[1],.20,.12],[[0,-.40,-.17],[0,-.40,.17],.17,.09],[J[1],J[2],.105,.20],[[-.42,.38,-.15],[-.42,.38,.15],.145,.08],[J[2],J[3],.080,.17],[[.38,.62,-.07],[.38,.62,.19],.105,.06],[J[3],J[4],.055,.08],[[.70,.34,.02],[.70,.34,.18],.066,.03],[J[4],J[5],.042,.03]];let acc=0;const cs=seg.map(s=>acc+=s[3]);
   make((f,i)=>{const q=rnd()*acc*1.05;if(q>acc){const s=i%2?1:-1,v=rnd();return[.76+s*.055+(rnd()-.5)*.018+(v>.6?-s*.018*(v-.6)*4:0),.12-v*.15,.11+(rnd()-.5)*.03,1]}const k=cs.findIndex(c=>q<=c),s=seg[k];let u=rnd(),v=rnd(),r=s[2];if(i%4===0)v=[0,1,.5,.12,.88][i%5];else if(i%4===1)u=Math.round(u*14)/14;else if(i%11===0){r*=Math.sqrt(rnd());v=v<.5?0:1}const p=cyl(s[0],s[1],r,u,v);return[p[0],p[1],p[2],[2,4,6].includes(k)&&(v===0||v===1)?1:0]})}
  /* 5. the sea, with one buoy on it */
  make((f,i)=>{if(f<.82){const n=74,r=Math.floor(rnd()*n)/n,X=(rnd()*2-1)*1.45,Z=(r*2-1)*1.15;return[X,-.30,Z,-1]}if(f<.95){const u=Math.floor(rnd()*22)/22*TAU,v=rnd()*Math.PI*.62,q=.25;return i%3?[q*Math.sin(v)*Math.cos(u),-.23+q*Math.cos(v),q*Math.sin(v)*Math.sin(u),1]:[q*Math.sin(v)*Math.cos(rnd()*TAU),-.23+q*Math.cos(Math.round(v*5)/5),q*Math.sin(Math.round(v*5)/5)*Math.sin(rnd()*TAU),1]}const v=rnd();return[(rnd()-.5)*.014,.02+v*.52,(rnd()-.5)*.014,v>.95?1:0]});
  const P=prog(g,`attribute vec4 a;attribute float r;uniform mat4 m;uniform float t,px,dd,ln,sd;varying float am,sh;
void main(){vec3 p=a.xyz;if(a.w<-.5)p.y+=.075*sin(p.x*3.1+p.z*1.2-t*.9)+.045*sin(p.x*1.7-p.z*4.1+t*.7)+.018*sin(p.x*9.+p.z*7.-t*1.7);
vec4 o=m*vec4(p,1.);gl_Position=o;float y=o.y/o.w,z=o.w/dd,cut=smoothstep(-.012,.012,(y-ln)*sd),lit=exp(-abs(y-ln)*26.);
am=clamp(max(a.w,0.)+lit*.85,0.,1.);sh=clamp(1.3-(z-1.)*1.9,.14,1.25)*cut*(1.+lit*.7);gl_PointSize=px*(1.+.5*r)*(1.+.3*max(a.w,0.))*(1.+lit*.35)/z;}`,
  `precision mediump float;varying float am,sh;void main(){vec2 d=gl_PointCoord-.5;float a=smoothstep(.5,.08,length(d));vec3 c=mix(vec3(.60,.84,.86),vec3(1.,.74,.24),am);float o=a*min(sh,1.);gl_FragColor=vec4(c*o,o);}`);
  const rb=new Float32Array(N);for(let i=0;i<N;i++)rb[i]=rnd();const br=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,br);g.bufferData(g.ARRAY_BUFFER,rb,g.STATIC_DRAW);const ia=P.a('a'),ir=P.a('r'),U={};'m t px dd ln sd'.split(' ').forEach(k=>U[k]=P.u(k));
  let from=0,to=0,k=1,want=0,pos=0,on=false,going=false,last=0,clock=0,W=0,H=0;const at=(i,b,c)=>{g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,c,g.FLOAT,false,0,0)};
  const fit=()=>{const r=cv.getBoundingClientRect(),d=dpr(1,2);W=r.width;H=r.height;const w=Math.round(W*d),h=Math.round(H*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}};
  /* per field: tilt, turning speed, resting angle, swing, half width, half height */
  const F=[[.36,.20,.3,.62,1.03,.78],[.92,.11,.12,.34,1.27,.86],[.0,.28,0,.7,.52,1.12],[.12,.17,-.35,.55,.80,.88],[.26,.07,.35,.5,1.10,.62]];
  const one=(q,ln,sd)=>{if(!S[q])return;const f=F[q],asp=W/H,tn=Math.tan(.31),ds=Math.max(f[4]/(tn*asp),f[5]/tn)*1.03+f[4]*.35,yaw=f[2]+Math.sin(clock*f[1]*1.4)*f[3],ey=[Math.sin(yaw)*Math.cos(f[0])*ds,Math.sin(f[0])*ds,Math.cos(yaw)*Math.cos(f[0])*ds],m=M4.mul(M4.persp(.62,asp,.1,30),M4.look(ey,[0,0,0]));at(ia,S[q],4);g.uniformMatrix4fv(U.m,false,m);g.uniform1f(U.dd,ds);g.uniform1f(U.ln,ln);g.uniform1f(U.sd,sd);g.drawArrays(g.POINTS,0,N)};
  const draw=s=>{const dt=Math.min(.05,Math.max(0,(s-last)/1000));last=s;clock+=still?0:dt;pos+=(want-pos)*(still?1:1-Math.exp(-dt*7));if(Math.abs(want-pos)<.0005)pos=want;
    if(jump){k=Math.min(1,k+(still?1:dt/1.1));if(k>=1){jump=false;pos=want}}else{const i=Math.min(F.length-1,Math.floor(pos+1e-6)),f=pos-i;from=i;to=Math.min(F.length-1,i+1);k=cl((f-.30)/.70);if(to===i)k=0}const e=k*k*k*(k*(k*6-15)+10),ln=1.12-2.24*e;
    g.viewport(0,0,cv.width,cv.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.useProgram(P.p);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);at(ir,br,1);g.uniform1f(U.t,clock+3);g.uniform1f(U.px,Math.max(1.5,Math.min(cv.width,cv.height)/(small?300:330)));
    if(k<=0)one(from,-3,1);else if(k<1){one(from,ln,-1);one(to,ln,1)}else one(to,-3,1)};
  const run=s=>{if(!on){going=false;return}menu.open?last=s:draw(s);requestAnimationFrame(run)};
  const build=()=>{const j=todo.shift();if(!j)return;j();if(S.length===1||still){fit();draw(performance.now())}idle(build)};addEventListener('load',()=>setTimeout(()=>idle(build),1500));see(cv,v=>{if(v&&!S.length)build()},{rootMargin:'900px'});
  see(cv,v=>{on=v&&!still;active(cv,on);if(on&&!going){going=true;fit();last=performance.now();requestAnimationFrame(run)}});const again=()=>{fit();draw(performance.now())};addEventListener('resize',again);refits.push(again);
  shape=(q,cut)=>{if(cut&&!still){from=jump?to:Math.round(pos);to=q;want=pos=q;k=0;jump=from!==to}else want=q;if(still){pos=q;draw(0)}}}
  /* the list works with or without the drawing */
  const tp=[...$('tp').children];let shown=-1;const go=k=>{if(k===shown)return;shown=k;tp.forEach((e,i)=>e.classList.toggle('on',i<=k));rows.forEach((q,n)=>{q.classList.toggle('on',n===k);q.firstElementChild.setAttribute('aria-pressed',n===k)});td.innerHTML=rows[k].querySelector('p').innerHTML;if(!still){td.classList.remove('sw1');void td.offsetWidth;td.classList.add('sw1')}};go(0);
  /* the last stretch of the pin rests on the last machine */
  let quiet=0;const n=rows.length,seen=pinned($('tpin'),n-.55,t=>{const q=Math.min(n-1,t);if(performance.now()<quiet)return;shape(still?Math.round(q):q);go(Math.round(q-.12))});rows.forEach((e,k)=>e.firstElementChild.addEventListener('click',()=>{quiet=performance.now()+1300;shape(k,true);go(k);seen(k+.02)}))}
/* The form. One field, then one optional question. Set FORM_URL to the address that should receive it. */
const FORM_URL='';
{const f=$('ask'),em=$('em'),m=$('msg'),bt=f.querySelector('button span');let mail='';const send=d=>FORM_URL?fetch(FORM_URL,{method:'POST',body:new URLSearchParams(d),headers:{Accept:'application/json'}}).then(r=>{if(!r.ok)throw 0}):Promise.resolve();
  em.addEventListener('input',()=>{f.classList.remove('bad');em.removeAttribute('aria-invalid')});
  let about='invitation';const note=$('jp'),n0=note.textContent,jh=note.previousElementSibling,h0=jh.textContent;const to=p=>{if(about===p)return;about=p;jh.textContent=p==='partner'?'Become a partner.':h0;note.textContent=p==='partner'?'Leave your email and we will write back with what partnering looks like.':n0;bt.textContent=p==='partner'?'Become a partner':'Request an invitation'};$('pt').addEventListener('click',()=>to('partner'));document.querySelectorAll('.ask,.hero .btn,.mf .btn').forEach(b=>b.addEventListener('click',()=>to('invitation')));
  f.addEventListener('submit',async e=>{e.preventDefault();if(!mail&&!em.checkValidity()){f.classList.add('bad');em.setAttribute('aria-invalid',true);m.textContent='That email address does not look complete.';em.focus();return}
    try{if(!mail){const v=em.value.trim();m.textContent='Sending.';await send({email:v,about});mail=v;em.type='text';em.inputMode='text';em.required=false;em.autocomplete='off';em.value='';em.name='work';em.placeholder=hand?'What are you working on?':'What are you working on, or who should we meet?';f.querySelector('label').textContent='What are you working on, or who should we meet? Optional.';bt.textContent='Send';m.textContent='Got it. One more, if you like.';em.focus()}
      else{await send({email:mail,about,work:em.value.trim()});f.hidden=true;m.textContent=FORM_URL?'Thank you. We will write back to you personally.':'This is a preview, so nothing was sent.'}}catch(_){m.textContent='That did not go through. Please try again.'}})}
/* Words that light up as they are read, and headings that arrive once. */
const lit=$('lit');if(!still){lit.innerHTML=lit.textContent.trim().split(/\s+/).map(w=>`<span class="w">${w}</span>`).join(' ');const ws=[...lit.children];let n0=0;
onS.push((y,h)=>{const r=lit.getBoundingClientRect();if(r.top>h||r.bottom<-h*.5)return;const p=cl((h*.86-r.top)/(r.height+h*.30)),n=Math.round(p*ws.length);for(;n0<n;n0++)ws[n0].classList.add('up');for(;n0>n;)ws[--n0].classList.remove('up')});
document.querySelectorAll('main h2:not(.word),.sdg h3').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight*.95){e.classList.add('rv');see(e,v=>v&&e.classList.add('in'),{rootMargin:'0px 0px -8% 0px'})}})}
document.fonts.ready.then(horizon);tick();
})();
