// Render only while the campaign is visible, at up to 30 fps.
const canvas=$('.hero canvas'), ctx=canvas.getContext('2d'), motion=$('#motion')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let running=!reduced.matches,visible=false,raf,last=0,t=0,w,h,points
function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight
  const scale=Math.min(2,devicePixelRatio)
  canvas.width=w*scale;canvas.height=h*scale
  ctx.setTransform(scale,0,0,scale,0,0)
  points=Array.from({length:Math.round(w*.43)},()=>({
    x:Math.random(),y:Math.random(),speed:Math.random()*7+3,
    phase:Math.random()*6.28,r:.45+Math.random()**4*1.65
  }))
  paint()
}
function paint(){
  ctx.clearRect(0,0,w,h)
  for(const p of points){
    const y=((p.y*h-t*p.speed)%h+h)%h
    const x=p.x*w+14*Math.sin(t*.25+p.phase)
    const bright=.55+.4*Math.sin(p.phase+t*.9)
    ctx.globalAlpha=bright*Math.min(1,y/45,(h-y)/45)
    ctx.fillStyle=p.r>1.3?'#ffe5a0':'#dbac57'
    ctx.beginPath();ctx.arc(x,y,p.r,0,Math.PI*2);ctx.fill()
    if(p.r>1.55){
      ctx.globalAlpha*=.12
      ctx.beginPath();ctx.arc(x,y,p.r*3,0,Math.PI*2);ctx.fill()
    }
  }
}
function tick(now){
  if(now-last>=32){t+=Math.min(.08,(now-last)/1000);last=now;paint()}
  raf=requestAnimationFrame(tick)
}
function update(){
  cancelAnimationFrame(raf)
  motion.textContent=running?'Ⅱ':'▶'
  motion.setAttribute('aria-label',running?'توقف ذرات طلایی':'پخش ذرات طلایی')
  if(visible && running && !document.hidden)raf=requestAnimationFrame(tick)
}
motion.onclick=()=>{running=!running;update()}
reduced.onchange=()=>{running=!reduced.matches;update()}
document.addEventListener('visibilitychange',update)
new ResizeObserver(resize).observe(canvas)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas)
update()

