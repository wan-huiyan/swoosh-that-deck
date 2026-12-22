/* films.js: fifteen moving backgrounds, drawn live in code, so there is no video file to carry. Load after motion.js (styles: tricks.css).
     <canvas data-film="flow" aria-hidden="true"></canvas>   first in the slide, content in a .z above it
   Options: data-x / data-y (0 to 1, where the centre sits), data-r (size, some films), data-t0 (seconds in), data-still (the still frame's second).
   Quieter: style="opacity:.5". White on dark slides, dark on light ones. Each film runs only while its slide shows; reduced motion and
   print get one still frame. The randomness is seeded, so a film looks the same every time.
   Films: strata, topo, synapse, roots, murmur, ripple, crowd, startrails, attractor, flow, cloud, windows, weave, streams, orbits */
(function(){
  if(!window.__deck)return;
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=Math.PI*2,S=Math.sin,C=Math.cos,A=Math.abs;
  function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function gs(r){return Math.sqrt(-2*Math.log(1-r()))*C(TAU*r())}
  var PP=new Uint8Array(512);(function(){var p=[],r=rng(11),i,j,t;for(i=0;i<256;i++)p[i]=i;for(i=255;i>0;i--){j=r()*(i+1)|0;t=p[i];p[i]=p[j];p[j]=t}for(i=0;i<512;i++)PP[i]=p[i&255]})();
  function gd(h,x,y,z){h&=15;var u=h<8?x:y,v=h<4?y:(h===12||h===14?x:z);return((h&1)?-u:u)+((h&2)?-v:v)}
  function N(x,y,z){var X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;X&=255;Y&=255;Z&=255;var u=x*x*x*(x*(x*6-15)+10),v=y*y*y*(y*(y*6-15)+10),w=z*z*z*(z*(z*6-15)+10),a=PP[X]+Y,aa=PP[a]+Z,ab=PP[a+1]+Z,b=PP[X+1]+Y,ba=PP[b]+Z,bb=PP[b+1]+Z;
    function l(p,q,k){return p+k*(q-p)}
    return l(l(l(gd(PP[aa],x,y,z),gd(PP[ba],x-1,y,z),u),l(gd(PP[ab],x,y-1,z),gd(PP[bb],x-1,y-1,z),u),v),l(l(gd(PP[aa+1],x,y,z-1),gd(PP[ba+1],x-1,y,z-1),u),l(gd(PP[ab+1],x,y-1,z-1),gd(PP[bb+1],x-1,y-1,z-1),u),v),w)}
  function dot(g,x,y,r,a){if(a<=.004)return;g.globalAlpha=a>1?1:a;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  // soft round light, drawn once and stamped: far cheaper than a blur
  var glow=(function(){var c=document.createElement('canvas');c.width=c.height=64;var q=c.getContext('2d'),d=q.createRadialGradient(32,32,0,32,32,32);d.addColorStop(0,'rgba(255,255,255,1)');d.addColorStop(.25,'rgba(255,255,255,.38)');d.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=d;q.fillRect(0,0,64,64);return c})();
  function lamp(g,x,y,r,a){if(a<=.004)return;g.globalAlpha=a>1?1:a;g.drawImage(glow,x-r,y-r,r*2,r*2)}
  var F={};
  /* strata: layers of sediment settling */
  F.strata=function(W,H){var L=34,n=120;return function(g,t){for(var i=0;i<L;i++){var k=i/(L-1),y0=H*(.16+k*.98),amp=(1-k)*70+26;g.beginPath();
      for(var j=0;j<=n;j++){var x=j/n*W,u=j/n,y=y0+amp*(N(u*2.2+i*.045,i*.16,t*.035)*1.5+N(u*6+3,i*.3,t*.05)*.35);j?g.lineTo(x,y):g.moveTo(x,y)}
      g.lineTo(W,H+90);g.lineTo(0,H+90);g.closePath();g.globalAlpha=1;g.globalCompositeOperation='destination-out';g.fill();g.globalCompositeOperation='source-over';
      var b=.17+.42*Math.pow(.5+.5*S(i*.9-t*.32),4)+(i%6===0?.22:0);g.strokeStyle='#fff';g.lineWidth=i%6===0?1.7:1;g.globalAlpha=b;g.stroke();
      var sx=((t*.028+i*.137)%1.3-.15)*W;for(var q=0;q<26;q++){var xx=sx-q*7,uu=xx/W;if(uu<0||uu>1||i%3)continue;dot(g,xx,y0+amp*(N(uu*2.2+i*.045,i*.16,t*.035)*1.5+N(uu*6+3,i*.3,t*.05)*.35),1.8,(1-q/26)*.8)}}}};
  /* topo: contour lines drifting */
  F.topo=function(W,H){var cs=16*W/1920,nx=Math.ceil(W/cs)+1,ny=Math.ceil(H/cs)+1,f=new Float32Array(nx*ny);return function(g,t){var i,j,k;for(j=0;j<ny;j++)for(i=0;i<nx;i++){var x=i/32,y=j/32;f[j*nx+i]=N(x+t*.012,y,t*.035)*.75+N(x*2.1,y*2.1+3.7,t*.056)*.25+i/nx*.18}
      g.strokeStyle='#fff';for(k=0;k<14;k++){var v=-.42+k*.07,m=k%4===1;g.globalAlpha=m?.46:.19;g.lineWidth=m?1.7:1.3;g.beginPath();for(j=0;j<ny-1;j++)for(i=0;i<nx-1;i++){var a=f[j*nx+i],b=f[j*nx+i+1],c=f[(j+1)*nx+i+1],d=f[(j+1)*nx+i],A1=a>v,B1=b>v,C1=c>v,D1=d>v;if(A1===B1&&B1===C1&&C1===D1)continue;var X=i*cs,Y=j*cs,p=[];if(A1!==B1)p.push(X+cs*(v-a)/(b-a),Y);if(B1!==C1)p.push(X+cs,Y+cs*(v-b)/(c-b));if(D1!==C1)p.push(X+cs*(v-d)/(c-d),Y+cs);if(A1!==D1)p.push(X,Y+cs*(v-a)/(d-a));for(var q=0;q+3<p.length;q+=4){g.moveTo(p[q],p[q+1]);g.lineTo(p[q+2],p[q+3])}}g.stroke()}}};
  /* synapse: signals jumping between points */
  F.synapse=function(W,H){var r=rng(5),P=[],E=[],i,j;for(i=0;i<210;i++)P.push([r()*W*1.1-W*.05,r()*H*1.1-H*.05,.35+r()*.65,r()*TAU]);
    P.forEach(function(p,a){var b=[];P.forEach(function(q,c){if(c!==a)b.push([Math.hypot(p[0]-q[0],p[1]-q[1]),c])});b.sort(function(x,y){return x[0]-y[0]});b.slice(0,3).forEach(function(x){if(x[1]>a||r()<.3)E.push([a,x[1],(r()-.5)*90,(r()-.5)*90,r(),.05+r()*.07])})});
    return function(g,t){var Q=P.map(function(p){return[p[0]+S(t*.17+p[3])*16,p[1]+C(t*.13+p[3])*16]});g.strokeStyle=g.fillStyle='#fff';
      E.forEach(function(e){var a=Q[e[0]],b=Q[e[1]],mx=(a[0]+b[0])/2+e[2],my=(a[1]+b[1])/2+e[3],d=(P[e[0]][2]+P[e[1]][2])/2;g.globalAlpha=.34*d;g.lineWidth=.8+d*1.2;g.beginPath();g.moveTo(a[0],a[1]);g.quadraticCurveTo(mx,my,b[0],b[1]);g.stroke();
        var u=(t*e[5]*2.4+e[4]*7)%3;if(u<1)for(var k=0;k<9;k++){var v=u-k*.022;if(v<0)break;var w=1-v;dot(g,w*w*a[0]+2*w*v*mx+v*v*b[0],w*w*a[1]+2*w*v*my+v*v*b[1],2.6*(1-k/10),(1-k/9)*.95*d)}});
      Q.forEach(function(q,i){var d=P[i][2],b=.5+.5*S(t*.7+P[i][3]*3);lamp(g,q[0],q[1],(16+26*b)*d,.30*d*(.3+b));dot(g,q[0],q[1],1.4+2.4*d,.45+.5*d)})}};
  /* roots: roots growing down */
  F.roots=function(W,H){var r=rng(23),R=[];function grow(x,y,a,w,n,d,t0){var p=[[x,y]],i;for(i=0;i<n;i++){a+=(r()-.5)*.42+(1.45-a)*.035;x+=C(a)*9;y+=S(a)*9;p.push([x,y]);if(d<4&&i>5&&r()<(d?.085:.12))grow(x,y,a+(r()<.5?-1:1)*(.35+r()*.6),w*.62,n*(.35+r()*.4)|0,d+1,t0+i*.034)}R.push({p:p,w:w,t:t0,d:d,s:r()})}
    for(var i=0;i<11;i++)grow(W*(.30+.045*i),-10,1.57+(i-5)*.13+(r()-.5)*.2,5.2-A(i-5)*.35,90+r()*50|0,0,r()*.6);
    // finished stretches are kept on a hidden canvas, so each frame only draws what grew since the last one
    var K=document.createElement('canvas'),k,at=-1;K.width=W;K.height=H;k=K.getContext('2d');
    function upto(t){if(t<at){k.clearRect(0,0,W,H);R.forEach(function(q){q.n=0})}at=t;k.strokeStyle='#fff';k.lineCap='round';R.forEach(function(q){var L=q.p.length-1,m=Math.min(L,Math.max(0,(t-q.t)/.034|0)),i;for(i=q.n||0;i<m;i++){k.globalAlpha=[.62,.42,.30,.22,.16][q.d];k.lineWidth=Math.max(.6,q.w*(1-i/L*.8));k.beginPath();k.moveTo(q.p[i][0],q.p[i][1]);k.lineTo(q.p[i+1][0],q.p[i+1][1]);k.stroke()}q.n=Math.max(q.n||0,m)})}
    return function(g,t){upto(Math.min(t,16));g.globalAlpha=1;g.drawImage(K,0,0);R.forEach(function(q){var L=q.p.length-1,n=(t-q.t)/.034;if(n<1)return;if(n<L){var z=q.p[n|0];lamp(g,z[0],z[1],9,.8)}else if(q.d<3){var u=(t*.10+q.s)%1,y=q.p[(u*L)|0];lamp(g,y[0],y[1],11,.75*S(u*Math.PI))}})}};
  /* murmur: a flock turning */
  F.murmur=function(W,H,o){var r=rng(77),P=[];for(var i=0;i<4200;i++){var l=(r()+r()+r())/1.5-1;P.push([l*1.7,gs(r)*.55,gs(r)*.55,r()])}
    return function(g,t){g.fillStyle='#fff';for(var i=0;i<P.length;i++){var p=P[i],s=t*.30-p[0]*.55,th=(.34+.30*S(p[0]*2.1+t*.41))*(1-Math.min(.86,p[0]*p[0]*.30)),
        x=p[0]*.62+.10*S(s*1.3)+p[1]*th*.42+.10*S(p[1]*1.5+t*.5),y=.26*S(s)+.13*S(s*2.1+1.3)+p[1]*th*.62*C(s*1.1)+p[2]*th*.34+.05*S(p[2]*2+p[0]*3-t*.6),z=p[2]*th*C(s)+p[1]*th*S(s*1.1);
        var a=.18*S(t*.11),X=x*C(a)-y*S(a),Y=x*S(a)+y*C(a),f=1/(1-z*.35);dot(g,W*(o.x+X*.40*f),H*(o.y+Y*.60*f),(.85+p[3]*.9)*f,(.26+.52*p[3])*Math.min(1.15,.8+z*.8))}}};
  /* ripple: rings spreading over a dot field */
  F.ripple=function(W,H){var r=rng(9),D=[];for(var i=0;i<9;i++)D.push([.45+r()*.55,.06+r()*.9,r()*9,5.5+r()*4]);var gx=96,gy=54;
    return function(g,t){g.fillStyle='#fff';for(var j=0;j<=gy;j++)for(var i=0;i<=gx;i++){var x=i/gx,y=j/gy,h=0;for(var k=0;k<D.length;k++){var d=D[k],a=(t+d[2])%d[3],q=Math.hypot(x-d[0],(y-d[1])*.62),z=q-a*.115;if(z>.02||z<-.24)continue;h+=S(z*105)*Math.exp(-A(z+.06)*15)*Math.exp(-a*.34)*Math.exp(-q*1.6)*1.9}
        var b=A(h);dot(g,x*W,y*H+h*-11,1.05+b*2.5,.13+b*.95)}}};
  /* crowd: bokeh crowd drifting */
  F.crowd=function(W,H){var r=rng(7),n=2400,P=[];for(var i=0;i<n;i++){var g0=r()<.55?r()*4|0:-1,cx=[-.9,.2,1.1,-.2][Math.max(0,g0)],cy=[.25,-.35,.3,.5][Math.max(0,g0)];P.push(g0<0?[(r()-.5)*5,(r()-.5)*2.6,r()*6+.4,r()]:[cx+(r()-.5)*.9,cy+(r()-.5)*.6,r()*6+.4,r()])}
    return function(g,t){g.fillStyle='#fff';var cX=S(t*.045)*.9,cZ=t*.06%6,f=W*.47;for(var i=0;i<n;i++){var p=P[i],z=p[2]-cZ;if(z<.25)z+=6;var x=(p[0]-cX)/z*f+W/2,y=(p[1]+S(t*.08+p[3]*6)*.03)/z*f+H/2;if(x<-40||x>W+40||y<-40||y>H+40)continue;var nr=z<1.1,q=Math.max(.7,2.6/z),a=Math.min(1,.85/z)*(.45+p[3]*.55)*Math.min(1,(6.4-z)/1.2);if(nr){q*=2.6;a*=.35}dot(g,x,y,q,Math.min(.9,a))}}};
  /* startrails: a night sky turning */
  F.startrails=function(W,H,o){var r=rng(31),P=[];for(var i=0;i<430;i++)P.push([Math.pow(r(),.62)*W*.98+14,r()*TAU,.25+Math.pow(r(),3)*.75,.55+r()*1.3]);
    // stars share one turn of the sky, so the trails are drawn once per length step on a hidden square and that square is turned
    var Z=1700,Q=document.createElement('canvas'),q=Q.getContext('2d'),had=-1;Q.width=Q.height=Z*2*.8;
    function sky(len){had=len;q.setTransform(.8,0,0,.8,0,0);q.clearRect(0,0,Z*2,Z*2);q.strokeStyle='#fff';q.lineCap='butt';P.forEach(function(p){var l=len*p[3];for(var k=0;k<4;k++){q.globalAlpha=p[2]*[.22,.36,.56,.95][k];q.lineWidth=1+p[2]*1.7;q.beginPath();q.arc(Z,Z,p[0],p[1]+l*k/4,p[1]+l*(k+1)/4);q.stroke()}})}
    return function(g,t){var cx=W*o.x,cy=H*o.y,len=Math.min(1,.30+t*.055)*.95,st=Math.floor(len*28)/28;if(st!==had)sky(st);g.save();g.globalAlpha=1;g.translate(cx,cy);g.rotate(t*.022);g.drawImage(Q,-Z,-Z,Z*2,Z*2);g.strokeStyle='#fff';
        P.forEach(function(p){if(p[2]<=.6)return;var a=p[1]+st*p[3],e=p[1]+len*p[3];g.globalAlpha=p[2]*.95;g.lineWidth=1+p[2]*1.7;g.beginPath();g.arc(0,0,p[0],a-.004,e);g.stroke();lamp(g,C(e)*p[0],S(e)*p[0],9*p[2],.9)});g.restore()}};
  /* attractor: a looping dust orbit */
  F.attractor=function(W,H,o){var n=20000,P=new Float32Array(n*3),x=-5,y=0,z=0,i,a=1.4;function st(){for(var k=0;k<2;k++){var d=.0036,dx=-a*x-4*y-4*z-y*y,dy=-a*y-4*z-4*x-z*z,dz=-a*z-4*x-4*y-x*x;x+=dx*d;y+=dy*d;z+=dz*d}}
    for(i=0;i<900;i++)st();for(i=0;i<n;i++){st();P[i*3]=(x+2.6)/9;P[i*3+1]=(y+2.6)/9;P[i*3+2]=(z+2.6)/9}
    return function(g,t){g.fillStyle='#fff';var a=t*.12,ca=C(a),sa=S(a),b=.6+.25*S(t*.09),cb=C(b),sb=S(b),R=H*(o.r||.44),hd=(t*520)%n;for(var i=0;i<n;i++){var X=P[i*3]*ca-P[i*3+1]*sa,Y=P[i*3]*sa+P[i*3+1]*ca,Z=P[i*3+2],y2=Y*cb-Z*sb,z2=Y*sb+Z*cb,f=3.4/(3.4+z2),e=(hd-i+n)%n,h=e<1600?1-e/1600:0;g.globalAlpha=Math.min(1,.20*f*f+h*.75);var q=(1.1+h*1.4)*f;g.fillRect(W*o.x+X*R*f-q/2,H*o.y+y2*R*f-q/2,q,q)}}};
  /* flow: strands in a current */
  F.flow=function(W,H){var r=rng(28),P=[],M=26;for(var i=0;i<900;i++)P.push([r()*W*1.1-W*.05,r()*H*1.1-H*.05,r()*9,4+r()*5,.35+r()*.65]);function an(x,y,t){return S(x*.0019*1920/W+t*.05)*1.3+C(y*.0026*1080/H-t*.04)*1.1+S((x+y)*.0009+1.7)*.9-.35}
    return function(g,t){g.strokeStyle='#fff';g.lineCap='round';P.forEach(function(p){var a=(t+p[2])%p[3],k=a/p[3],x=p[0],y=p[1],s=5.2,hd=k*1.55*M,i,b=S(k*Math.PI)*p[4];g.lineWidth=.9+p[4]*.9;g.beginPath();g.moveTo(x,y);var st0=Math.max(0,hd-M),started=0;for(i=0;i<hd;i++){var q=an(x,y,t);x+=C(q)*s;y+=S(q)*s;if(i>=st0){started?g.lineTo(x,y):g.moveTo(x,y);started=1}}g.globalAlpha=b*.75;g.stroke();dot(g,x,y,1.3+p[4]*.9,b)});g.fillStyle='#fff'}};
  /* cloud: linked clusters turning, one picked out */
  F.cloud=function(W,H,o){var r=rng(31),P=[],L=[];[[-.55,-.15,.2],[.45,-.35,-.3],[.15,.5,.35],[-.2,.2,-.6],[.6,.2,.4]].forEach(function(c,k){for(var i=0;i<54;i++)P.push([c[0]+gs(r)*.18,c[1]+gs(r)*.14,c[2]+gs(r)*.18,k])});
    P.forEach(function(p,i){var b=[];P.forEach(function(q,j){if(j!==i&&q[3]===p[3])b.push([Math.pow(p[0]-q[0],2)+Math.pow(p[1]-q[1],2)+Math.pow(p[2]-q[2],2),j])});b.sort(function(a,c){return a[0]-c[0]});b.slice(0,3).forEach(function(e){if(e[1]>i&&e[0]<.034)L.push([i,e[1]])})});
    return function(g,t){var a=.6+t*.10,ca=C(a),sa=S(a),R=H*(o.r||.52),Q=P.map(function(p){var x=p[0]*ca+p[2]*sa,z=-p[0]*sa+p[2]*ca,f=2.6/(2.6+z);return[W*o.x+x*R*f,H*o.y+p[1]*R*f,z,f]}),pk=[17,75,130,190,240][(t/4.2|0)%5],u=t/4.2%1;g.strokeStyle=g.fillStyle='#fff';g.lineWidth=1;L.forEach(function(l){var h=l[0]===pk||l[1]===pk;g.globalAlpha=h?.8*S(u*Math.PI):.15*(Q[l[0]][3]+Q[l[1]][3])/2;g.beginPath();g.moveTo(Q[l[0]][0],Q[l[0]][1]);g.lineTo(Q[l[1]][0],Q[l[1]][1]);g.stroke()});
      Q.forEach(function(q,i){dot(g,q[0],q[1],2.6*q[3]+.7,Math.max(.2,Math.min(.9,.58-q[2]*.45)))});var q=Q[pk],e=S(u*Math.PI);dot(g,q[0],q[1],7,e);g.globalAlpha=e*.8;g.lineWidth=1.6;g.beginPath();g.arc(q[0],q[1],14+20*(1-Math.pow(1-u,3)),0,TAU);g.stroke()}};
  /* windows: a tower lighting up */
  F.windows=function(W,H){var r=rng(12),nx=46,ny=22,P=[];for(var j=0;j<ny;j++)for(var i=0;i<nx;i++)P.push([i,j,r(),r(),r()]);return function(g,t){var w=W/nx,h=H/ny;g.fillStyle='#fff';P.forEach(function(p){var b=Math.pow(.5+.5*S(t*(.16+p[2]*.3)+p[3]*40),9)*(p[4]>.45?1:.15),pr=Math.exp(-Math.pow(N(p[0]*.07,p[1]*.1,t*.06)*3.4-.5,2)*3);g.globalAlpha=.05+.10*pr+b*.62;g.fillRect(p[0]*w+w*.16,p[1]*h+h*.15,w*.68,h*.70);if(b>.4)lamp(g,(p[0]+.5)*w,(p[1]+.5)*h,w*1.7,b*.28)})}};
  /* weave: a cloth of two threads */
  F.weave=function(W,H){var nx=64,ny=44;return function(g,t){var P=[],i,j;for(j=0;j<=ny;j++)for(i=0;i<=nx;i++){var u=i/nx*2-1,v=j/ny*2-1,h=.20*S(u*3.1+t*.42)+.15*S(v*3.7-t*.33+u*1.3)+.10*S((u+v)*5.2+t*.55),x=u*1.75+v*.30,y=v*1.05-u*.12,z=h,c=C(.92),s=S(.92),Y=y*c-z*s,Z=y*s+z*c,f=2.5/(2.5+Z);P.push([W/2+x*W*.40*f,H/2+Y*W*.40*f,.5+h*1.35])}
      g.strokeStyle='#fff';g.lineWidth=1.25;function seg(a,b){var k=(P[a][2]+P[b][2])/2;g.globalAlpha=Math.max(.05,Math.min(.85,.10+k*k*k*.75));g.beginPath();g.moveTo(P[a][0],P[a][1]);g.lineTo(P[b][0],P[b][1]);g.stroke()}
      for(j=0;j<=ny;j++)for(i=0;i<=nx;i++){var q=j*(nx+1)+i;if(i<nx&&(i+j*2)%4!==3)seg(q,q+1);if(j<ny&&(i*2+j)%4!==1)seg(q,q+nx+1)}}};
  /* streams: many streams joining into one */
  F.streams=function(W,H){var r=rng(41),L=[];for(var i=0;i<64;i++){var y0=(i+.5)/64;L.push([y0*1.24-.12,(y0-.5)*.17+.50,.20+r()*.40,r()])}
    function Y(l,u,t){var k=Math.max(0,Math.min(1,(u-l[2]*.55)/(.62)));k=k*k*(3-2*k);return l[0]+(l[1]-l[0])*k+.018*S(u*7+l[3]*9+t*.35)*(1-k*.7)}
    return function(g,t){g.strokeStyle=g.fillStyle='#fff';L.forEach(function(l,i){g.beginPath();for(var k=0;k<=80;k++){var u=k/80;k?g.lineTo(u*W,Y(l,u,t)*H):g.moveTo(0,Y(l,0,t)*H)}g.globalAlpha=.13+.16*l[3];g.lineWidth=1.1;g.stroke();for(var m=0;m<2;m++){var a=(t*(.035+.03*l[3])+l[3]*5+m*.5)%1;for(var q=0;q<16;q++){var v=a-q*.0045;if(v<0)break;dot(g,v*W,Y(l,v,t)*H,2.1*(1-q/20),(1-q/16)*.85)}}})}};
  /* orbits: bodies on their own orbits */
  F.orbits=function(W,H,o){var r=rng(3),R=[];for(var i=0;i<9;i++)R.push([.13+i*.105,.34+.05*S(i*2.1),i*.31+.2,r()*TAU,(.34/Math.pow(1+i*.55,1.05))*(i%4===2?-1:1),1+(i*7%3)]);return function(g,t){var cx=W*o.x,cy=H*o.y;g.strokeStyle=g.fillStyle='#fff';lamp(g,cx,cy,H*.11,.55);dot(g,cx,cy,6,1);
      R.forEach(function(q){var A0=q[0]*W*.62,B0=A0*q[1],th=-.24+.10*S(q[2]),pt=function(a){var x=C(a)*A0,y=S(a)*B0;return[cx+x*C(th)-y*S(th),cy+x*S(th)+y*C(th)]};g.globalAlpha=.20;g.lineWidth=1.1;g.beginPath();g.ellipse(cx,cy,A0,B0,th,0,TAU);g.stroke();for(var m=0;m<q[5];m++){var a=q[3]+t*q[4]+m*TAU/q[5],dn=.72+.42*S(a);for(var k=0;k<26;k++){var z=pt(a-k*.020*(q[4]<0?-1:1));dot(g,z[0],z[1],2.0*(1-k/30),(1-k/26)*.42)}var z0=pt(a);lamp(g,z0[0],z0[1],24*dn,.5);dot(g,z0[0],z0[1],5.6*dn,.98)}})}};

  if(__deck.films)return;__deck.films=true;   // loaded twice: once is enough
  document.querySelectorAll('canvas[data-film]').forEach(function(cv){var mk=F[cv.dataset.film];if(!mk){console.error('no film '+cv.dataset.film);return}
    var W=cv.width=+cv.dataset.w||1600,H=cv.height=+cv.dataset.h||900,g=cv.getContext('2d'),draw,s=cv.closest('.slide'),raf=0,last=0,k=0,t0=0,T=cv.dataset.t0?+cv.dataset.t0:20,o={x:cv.dataset.x?+cv.dataset.x:.5,y:cv.dataset.y?+cv.dataset.y:.5,r:+cv.dataset.r||0};
    function fr(t){draw=draw||mk(W,H,o);g.globalAlpha=1;g.setLineDash([]);g.clearRect(0,0,W,H);g.fillStyle='#fff';draw(g,t);g.globalAlpha=1}
    cv.__frame=fr;
    function loop(ms){if(!t0)t0=ms;if(ms-last>24){last=ms;if(!(++k%20))ink();fr((ms-t0)/1000+T)}raf=requestAnimationFrame(loop)}
    function ink(){var m=(getComputedStyle(s).color.match(/[\d.]+/g)||[255,255,255]).map(Number),f=(m[0]*3+m[1]*6+m[2])/10<128?'invert(1)':'';if(cv.style.filter!==f)cv.style.filter=f}
    ink();fr(cv.dataset.still?+cv.dataset.still:T+6);
    var again=function(){ink();setTimeout(ink,120)};new MutationObserver(again).observe(document.documentElement,{attributes:true,attributeFilter:['data-mode']});matchMedia('(prefers-color-scheme: dark)').addEventListener('change',again);   // T with reduced motion: no loop to notice
    __deck.onEnter(s,function(){ink();cancelAnimationFrame(raf);if(still)return;t0=0;raf=requestAnimationFrame(loop)});
    __deck.onLeave(s,function(){cancelAnimationFrame(raf);raf=0})});
})();
