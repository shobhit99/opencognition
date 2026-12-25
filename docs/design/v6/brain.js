/* The brain. Each branch grows from the nearest existing one, so later attempts build on earlier ones. */
const HALF=new Path2D('M15 4.2C12.6 2.300 8.900 3.300 8.100 6.300C5.100 6.700 3.500 9.700 4.700 12.300C1.900 13.900 1.500 18 4 20.100C3.500 23.200 5.900 25.700 8.800 25.500C9.900 28.700 13 29.400 15 27.700Z');
const FOLD=new Path2D('M8.3 6.500C8.600 8.600 9.900 9.700 11.600 9.700M15.500 15H11.500C9.400 15 8 16.300 8 18.300M9 25.300C9 23 10.300 21.600 12.300 21.600M4.700 12.300C6.200 13 7.600 12.900 8.700 12.100M4 20.100C5.200 20.700 6 20.500 6.700 19.900');
let rs=7;const rnd=()=>(rs=rs*16807%2147483647)/2147483647;
function grow(){const t=document.createElement('canvas').getContext('2d'),ok=(x,y)=>{if(!t.isPointInPath(HALF,x,y))return false;t.lineWidth=.95;return !t.isPointInStroke(FOLD,x,y)},A=[];t.lineCap='round';
 while(A.length<3400){const x=rnd()*13.500+1.700,y=rnd()*27+2.500;if(!ok(x,y))continue;/* extra points along edges and folds, so the shape reads */if(A.length>2000&&[[.5,0],[-.5,0],[0,.5],[0,-.5]].every(([a,b])=>ok(x+a,y+b)))continue;A.push({x,y,d:1e9,n:0})}
 const N=[{x:14.500,y:17.200,p:-1,w:0,k:[]},{x:14.500,y:13.200,p:0,w:0,k:[]}],S=.2,see=(a,i)=>{const n=N[i],d=(a.x-n.x)**2+(a.y-n.y)**2;if(d<a.d){a.d=d;a.n=i}};N[0].k.push(1);let L=A.filter(a=>{see(a,0);see(a,1);return true});
 for(let k=0;k<420&&L.length;k++){const pull=new Map;for(const a of L){const n=N[a.n],d=Math.sqrt(a.d)||1,v=pull.get(a.n)||[0,0];v[0]+=(a.x-n.x)/d;v[1]+=(a.y-n.y)/d;pull.set(a.n,v)}const from=N.length;
  for(const[i,v]of pull){const n=N[i],l=Math.hypot(...v)||1,b=Math.atan2(v[1]/l,v[0]/l)+Math.sin(n.x*1.700+n.y*.9)*.5;for(const o of[0,.5,-.5,1,-1,1.500,-1.500]){const g=b+o+(rnd()-.5)*.3,x=n.x+Math.cos(g)*S,y=n.y+Math.sin(g)*S;if(!ok(x,y)||n.k.some(c=>(N[c].x-x)**2+(N[c].y-y)**2<.014))continue;n.k.push(N.length);N.push({x,y,p:i,w:0,k:[]});break}}
  if(N.length==from||N.length>7000)break;for(const a of L)for(let i=from;i<N.length;i++)see(a,i);L=L.filter(a=>a.d>.05)}
 for(let i=N.length-1;i>0;i--){N[i].w||=1;N[N[i].p].w+=N[i].w}N.forEach(n=>n.tip=!n.k.length);return N}
let BR=null;
function brain(B,o){BR??=(()=>{const T=grow();return{T,tips:T.map((n,i)=>n.tip?i:-1).filter(i=>i>0)}})();const{T,tips}=BR,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function draw(m){inks();const w=B.clientWidth,h=B.clientHeight,d=Math.min(devicePixelRatio||1,2);if(B.width!=w*d||B.height!=h*d){B.width=w*d;B.height=h*d}const c=B.getContext('2d'),s=Math.min(w/29,h/28);c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.lineCap='round';c.strokeStyle=C.ink;
 for(const f of[1,-1]){c.setTransform(d*f*s,0,0,d*s,d*(w/2-f*15.6*s),d*(h/2-16.100*s));for(let b=0;b<6;b++){const lo=[1,3,9,40,160,600][b],hi=[3,9,40,160,600,1e9][b];c.lineWidth=[.055,.075,.105,.15,.21,.28][b];c.globalAlpha=[.55,.66,.78,.88,.95,1][b];c.beginPath();for(let i=1;i<m;i++){const n=T[i];if(n.w>=lo&&n.w<hi){const p=T[n.p];c.moveTo(p.x,p.y);c.lineTo(n.x,n.y)}}c.stroke()}
  const now=still?0:performance.now()/1000;c.fillStyle=C.acc;for(let k=0;k<16;k++){const u=now/3.200+k/16+(f<0?.4:0),r=Math.floor(u),i=tips[(k*131+r*977+(f<0?53:0))%tips.length];if(i>=m)continue;const n=T[i];c.globalAlpha=still?1:Math.sin((u-r)*Math.PI);c.beginPath();c.arc(n.x,n.y,.17,0,7);c.fill()}}c.globalAlpha=1}
const t0=performance.now(),dur=3800;let lastT=0;const put=m=>{draw(m);o.textContent=`${m.toLocaleString('en')} branches, each grown from an earlier one`};
if(still){put(T.length);return()=>draw(T.length)}
(function loop(t){if(!B.isConnected)return;requestAnimationFrame(loop);const u=Math.max(0,Math.min(1,(performance.now()-t0)/dur));if(document.hidden||u==1&&t-lastT<66||B.getBoundingClientRect().bottom<0)return;lastT=t;put(Math.ceil(T.length*(.02+.98*(1-(1-u)**2))))})(0);return()=>{}}
