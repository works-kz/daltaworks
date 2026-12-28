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

// canvases draw only while on screen
function scene(id,draw){
  var c=document.getElementById(id),g=c.getContext('2d'),on=false,raf;
  function size(){var d=Math.min(devicePixelRatio||1,2);c.width=c.clientWidth*d;c.height=c.clientHeight*d}
  function frame(t){g.clearRect(0,0,c.width,c.height);g.save();draw(g,c.width,c.height,still?2600:t);g.restore();if(on&&!still)raf=requestAnimationFrame(frame)}
  size();frame(0);
  addEventListener('resize',function(){size();if(!on||still)frame(0)});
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
})();
