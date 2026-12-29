(function(){
var LIME='#D2F908', still=matchMedia('(prefers-reduced-motion:reduce)').matches, NS='http://www.w3.org/2000/svg';
document.documentElement.classList.add('js');

// the language switch keeps the reader at the same section
document.querySelectorAll('.lang a').forEach(function(a){a.addEventListener('click',function(){
  var at=[].filter.call(document.querySelectorAll('main>section[id]'),function(e){return e.getBoundingClientRect().top<innerHeight/2}).pop();
  a.hash=at&&at.id!=='top'?at.id:'';
})});

// star rows
document.querySelectorAll('.stars').forEach(function(row){
  var n=innerWidth<700?11:25;
  for(var i=0;i<n;i++){var s=document.createElementNS(NS,'svg'),u=document.createElementNS(NS,'use');
    u.setAttribute('href','#star');s.appendChild(u);s.style.setProperty('--i',i);s.style.setProperty('--s',Math.pow(Math.sin(i*.22),2).toFixed(2));row.appendChild(s);}
});

// draggable windows (mouse and pen only, so touch keeps scrolling)
var top=5;
document.querySelectorAll('.win').forEach(function(w){
  var x=0,y=0,sx,sy;
  w.addEventListener('pointerdown',function(e){
    if(e.pointerType==='touch'||e.button||e.target.closest('button'))return;
    sx=e.clientX-x;sy=e.clientY-y;w.setPointerCapture(e.pointerId);w.classList.add('drag');w.style.zIndex=++top;
  });
  w.addEventListener('pointermove',function(e){
    if(!w.classList.contains('drag'))return;
    x=e.clientX-sx;y=e.clientY-sy;w.style.setProperty('--x',x+'px');w.style.setProperty('--y',y+'px');
  });
  function end(){w.classList.remove('drag')}
  w.addEventListener('pointerup',end);w.addEventListener('pointercancel',end);
});

// reel
var v=document.getElementById('reel'),play=document.getElementById('play'),snd=document.getElementById('sound'),held=still;
function label(){play.textContent=play.dataset[v.paused?'off':'on'];snd.textContent=snd.dataset[v.muted?'off':'on']}
function go(){var p=v.play();if(p)p.catch(function(){})}
play.onclick=function(){if(v.paused){held=false;go()}else{held=true;v.pause()}};
snd.onclick=function(){v.muted=!v.muted;if(!v.muted){held=false;go()}label()};
['play','pause','volumechange'].forEach(function(e){v.addEventListener(e,label)});label();
new IntersectionObserver(function(es){if(!es[0].isIntersecting)v.pause();else if(!held)go()},{threshold:.25}).observe(v);

var bars=document.querySelector('.bars');
new IntersectionObserver(function(es,o){if(es[0].isIntersecting){bars.classList.add('on');o.disconnect()}},{threshold:.6}).observe(bars);

// dollar prices: the page ships with a recent rate, then takes today's
(function(){
  var ru=document.documentElement.lang==='ru',path='v1/currencies/usd.min.json';
  function show(d){
    var r=d&&d.usd&&d.usd.kzt;if(!(r>200&&r<1500))throw 0; // ignore a broken answer
    document.querySelectorAll('[data-kzt]').forEach(function(e){
      e.textContent='$'+e.dataset.kzt.split(' ').map(function(k){var v=k/r,st=v<1000?5:10;return(Math.round(v/st)*st).toLocaleString('en-US').replace(',',ru?'\u00a0':',')}).join('–')});
    var day=new Date(d.date+'T12:00:00');
    if(!isNaN(day))document.getElementById('fx-date').textContent=day.toLocaleDateString(ru?'ru-RU':'en-US',ru?{day:'2-digit',month:'2-digit',year:'numeric'}:{day:'numeric',month:'long',year:'numeric'});
  }
  function get(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json()}).then(show)}
  get('https://latest.currency-api.pages.dev/'+path).catch(function(){return get('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/'+path)}).catch(function(){});
})();

// service illustrations play only while their panel is on screen
if(!still){var live=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('live',e.isIntersecting)})});
  document.querySelectorAll('.panel').forEach(function(p){live.observe(p)})}

// canvases draw only while on screen
function scene(id,draw){
  var c=document.getElementById(id),g=c.getContext('2d'),on=false,raf;
  function size(){var d=Math.min(devicePixelRatio||1,2);c.width=c.clientWidth*d;c.height=c.clientHeight*d}
  function frame(t){g.clearRect(0,0,c.width,c.height);g.save();draw(g,c.width,c.height,still?2600:t);g.restore();if(on&&!still)raf=requestAnimationFrame(frame)}
  size();frame(0);
  new ResizeObserver(function(){size();if(!on||still)frame(performance.now())}).observe(c);
  new IntersectionObserver(function(es){var n=es[0].isIntersecting;if(n&&!on){on=true;raf=requestAnimationFrame(frame)}else if(!n){on=false;cancelAnimationFrame(raf)}}).observe(c);
}
scene('knot',function(g,w,h,t){
  var N=130,a=t*.00035,b=.5+Math.sin(t*.0002)*.35,R=w*.128,k=w*.112,P=[];
  for(var i=0;i<N;i++){var u=i/N*Math.PI*2,x=Math.sin(u)+2*Math.sin(2*u),y=Math.cos(u)-2*Math.cos(2*u),z=-Math.sin(3*u),
    X=x*Math.cos(a)-y*Math.sin(a),Y=x*Math.sin(a)+y*Math.cos(a);
    P.push([X,Y*Math.cos(b)-z*Math.sin(b),Y*Math.sin(b)+z*Math.cos(b)]);}
  P.sort(function(p,q){return p[2]-q[2]});
  g.translate(w/2,h/2);g.lineWidth=Math.max(1,w/260);g.strokeStyle=LIME;g.fillStyle='#000';
  P.forEach(function(p){g.beginPath();g.arc(p[0]*k,p[1]*k,R,0,7);g.fill();g.stroke()});
});
function star(g,x,y,r,a){
  g.beginPath();
  for(var i=0;i<4;i++){var p=a+i*Math.PI/2,q=p+Math.PI/2,m=p+Math.PI/4;
    if(!i)g.moveTo(x+Math.cos(p)*r,y+Math.sin(p)*r);
    g.quadraticCurveTo(x+Math.cos(m)*r*.16,y+Math.sin(m)*r*.16,x+Math.cos(q)*r,y+Math.sin(q)*r);}
  g.closePath();
}
scene('film',function(g,w,h,t){
  var T=t*.0007;g.strokeStyle=LIME;g.fillStyle=LIME;g.lineWidth=Math.max(1,w/420);
  for(var i=17;i>=0;i--){var u=T-i*.13,x=w/2+Math.cos(u)*w*.24,y=h/2+Math.sin(2*u)*h*.17;
    star(g,x,y,h*(.31-i*.009),u*1.6);if(i)g.stroke();else{g.fill()}}
});
scene('globe',function(g,w,h,t){
  var R=w*.46,a=t*.00016,tilt=.42,roll=-.28;
  g.translate(w/2,h/2);g.rotate(roll);g.strokeStyle=LIME;g.lineWidth=Math.max(1.5,w/320);
  function pt(la,lo){var x=Math.cos(la)*Math.sin(lo),y=Math.sin(la),z=Math.cos(la)*Math.cos(lo);
    return[x*R,-(y*Math.cos(tilt)-z*Math.sin(tilt))*R,y*Math.sin(tilt)+z*Math.cos(tilt)]}
  function line(f){var d=false;g.beginPath();for(var i=0;i<=72;i++){var p=f(i/72);if(p[2]>=0){d?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);d=true}else d=false}g.stroke()}
  for(var m=0;m<24;m++)(function(lo){line(function(s){return pt((s-.5)*Math.PI,lo)})})(m*Math.PI/12+a);
  for(var l=-5;l<=5;l++)(function(la){line(function(s){return pt(la,s*Math.PI*2)})})(l*Math.PI/12);
  g.lineWidth*=1.6;g.beginPath();g.arc(0,0,R,0,7);g.stroke();
  // the star swings across the visible side at Kazakhstan's latitude
  var p=pt(.84,Math.sin(a*1.6+.6)*.9);g.fillStyle='#fff';star(g,p[0],p[1],w*.07,-roll);g.fill();
});

// About: the logo's pixels rebuild themselves from idea to launch
(function(){
  var W=30,H=15,HOLD=3400,FLY=900;
  function parse(a){var o=[],w=a[0].length,dx=0,dy=(H-a.length)/2;
    a.forEach(function(r,y){for(var x=0;x<w;x++)if(r[x]!=='.')o.push([x+dx,y+dy,r[x]])});return o}
  function code(){var a=[],x,y,g=[];for(y=0;y<13;y++){g.push([]);for(x=0;x<30;x++)g[y].push('.')}
    function put(x,y,c){for(var k=0;k<3;k++)g[y][x+k]=c}
    for(y=0;y<13;y++){var d=Math.abs(6-y);put(d,y,'#');put(27-d,y,'#');put(16-Math.round(y*.5),y,'o')}
    return parse(g.map(function(r){return r.join('')}))}
  var shapes=[parse([
    '....#####....','..##ooooo##..','.#ooooooooo#.','.#oo#ooo#oo#.','#ooo#o#o#ooo#','#oooo#o#oooo#','#oooo#o#oooo#','.#ooo#o#ooo#.',
    '.#ooo#o#ooo#.','..#oo#o#oo#..','...#######...','...#.....#...','...#######...','...#.....#...','....#####....']),
    code(),parse([
    '##########################','#.o.#.#..................#','##########################','#........................#','#..########....oooooooo..#',
    '#..########....oooooooo..#','#..............oooooooo..#','#..######......oooooooo..#','#..............oooooooo..#','#..ooooo.......oooooooo..#',
    '#..ooooo.......oooooooo..#','#........................#','##########################']),parse([
    '......######................','.......######...............','........######..............','..ff.....##########.........','ffff..################......',
    '..ffff######oo#########.....','ffffff#####oooo##########...','..ffff######oo#########.....','ffff..################......','..ff.....##########.........',
    '........######..............','.......######...............','......######................'])];
  var N=Math.max.apply(0,shapes.map(function(s){return s.length})),P=[],now=0,start=0,last=-1e9,mouse=null,skip=false;
  function rnd(i){var v=Math.sin(i*127.1+3.7)*43758.5;return v-Math.floor(v)}
  // order by column, with some noise, so the pixels stream across instead of teleporting
  shapes=shapes.map(function(s){return s.map(function(p,i){return[p,p[0]+rnd(i)*7]}).sort(function(a,b){return a[1]-b[1]}).map(function(q){return q[0]})});
  function goal(k,i){var s=shapes[k];return s[Math.floor(i*s.length/N)]}
  if(still)now=3;
  for(var i=0;i<N;i++){var g=goal(now,i);P.push({a:g,b:g,d:rnd(i+9)*450,c:rnd(i+50)-.5,x:0,y:0})}
  var c=document.getElementById('morph'),names=c.parentNode.parentNode.querySelectorAll('span');
  function mark(){names.forEach(function(n,i){n.className=i===now?'on':''})}mark();
  c.addEventListener('pointermove',function(e){if(e.pointerType!=='touch')mouse=[e.offsetX/c.clientWidth,e.offsetY/c.clientHeight]});
  c.addEventListener('pointerleave',function(){mouse=null});
  if(!still)c.addEventListener('click',function(){skip=true});
  scene('morph',function(g,w,h,t){
    var pad=w/c.clientWidth*20,u=Math.min((w-2*pad)/W,(h-2*pad)/H),top=(h-u*H)/2; // the canvas is 20px larger on each side so flying pixels aren't cut
    if(t-last>1000)start=t-FLY-450;last=t; // back on screen: finish the current shape first
    if(!still&&(t-start>HOLD||skip&&t-start>FLY+450)){skip=false;now=(now+1)%4;start=t;P.forEach(function(p,i){p.a=p.b;p.b=goal(now,i)});mark()}
    var fly=now===3?Math.sin(t*.004)*.5+.5:0,beat=Math.floor(t/110);
    P.forEach(function(p,i){
      var k=still?1:Math.max(0,Math.min(1,(t-start-p.d)/FLY)),e=k<.5?4*k*k*k:1-Math.pow(2-2*k,3)/2,arc=Math.sin(Math.PI*e)*p.c*9,
        x=p.a[0]+(p.b[0]-p.a[0])*e+arc*.4,y=p.a[1]+(p.b[1]-p.a[1])*e+arc,q=e<.5?p.a[2]:p.b[2],px=0,py=0;
      x+=fly*e;
      if(mouse){var dx=x+.5-(mouse[0]*w-pad)/u,dy=y+.5-(mouse[1]*h-top)/u,m=Math.sqrt(dx*dx+dy*dy)||.01;if(m<4){px=dx/m*(4-m)*1.1;py=dy/m*(4-m)*1.1}}
      p.x+=(px-p.x)*.16;p.y+=(py-p.y)*.16;
      if(q==='f'&&k===1&&!still&&rnd(p.b[0]*31+p.b[1]*7+beat)<.3)return;
      g.fillStyle=q==='#'?'#000':q==='f'&&p.b[0]>3?'#000':LIME;
      g.fillRect(pad+(x+p.x)*u,top+(y+p.y)*u,u*.88,u*.88);
    });
  });
})();
})();
