const welcome=document.querySelector('#welcome')
const track=document.querySelector('#score'), effect=document.querySelector('#tickSound')
const controls=document.querySelectorAll('.sound')
const storeSections=document.querySelectorAll('body > header,body > main,body > footer')
storeSections.forEach(el=>el.inert=true)
track.volume=.34
effect.volume=.48
let silent=false
try{silent=localStorage.getItem('m2-muted')==='yes'}catch{}
function renderAudio(){
  for(const button of controls){
    const label=silent?'فعال کردن صدا':'قطع صدا'
    button.setAttribute('aria-label',label)
    button.title=label
    button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9H7L12 5V19L7 15H3Z '+(silent?'M16 10L21 15M21 10L16 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19')+'"/></svg>'
    if(welcome.contains(button))button.append(label)
  }
}
function playScore(){
  if(!silent && track.paused)track.play().catch(()=>{})
}
controls.forEach(button=>button.onclick=()=>{
  silent=!silent
  try{localStorage.setItem('m2-muted',silent?'yes':'no')}catch{}
  if(silent){track.pause();effect.pause()}else playScore()
  renderAudio()
})
renderAudio()
playScore()
document.addEventListener('click',e=>{
  if(silent||!e.target.closest('button,a,summary')||e.target.closest('.sound'))return
  playScore()
  effect.currentTime=0
  effect.play().catch(()=>{})
},true)
const silk=document.querySelector('#silk'), pen=silk.getContext('2d')
let introFrame,previous=0
function drawGold(ms){
  if(welcome.hidden)return
  if(!reduced.matches)introFrame=requestAnimationFrame(drawGold)
  if(ms && ms-previous<33)return
  previous=ms
  const w=silk.clientWidth,h=silk.clientHeight,d=Math.min(devicePixelRatio,1.5)
  if(silk.width!==Math.round(w*d)||silk.height!==Math.round(h*d)){
    silk.width=Math.round(w*d);silk.height=Math.round(h*d)
  }
  pen.setTransform(d,0,0,d,0,0)
  pen.clearRect(0,0,w,h)
  const time=ms*.00043
  for(let side=0;side<2;side++){
    pen.save()
    if(side){pen.translate(w,h);pen.rotate(Math.PI)}
    const glow=pen.createLinearGradient(0,0,w,0)
    glow.addColorStop(0,'#ffe7a9');glow.addColorStop(.38+.16*Math.sin(time),'#956128')
    glow.addColorStop(.73,'#ffe7aa');glow.addColorStop(1,'#c18640')
    pen.strokeStyle=glow
    for(let i=0;i<92;i++){
      const u=i/91,phase=time+side*2
      pen.globalAlpha=.16+.64*Math.pow(Math.sin(u*6+phase),6)
      pen.lineWidth=i%13===0?1.5:.6
      pen.beginPath()
      pen.moveTo(-2,h*(.12+u*.36))
      pen.bezierCurveTo(w*.27,h*(-.21+u*.3+.1*Math.sin(phase)),w*.64,h*(.3-u*.4+.09*Math.cos(phase)),w+2,h*(.02+u*.11))
      pen.stroke()
    }
    pen.restore()
  }
  pen.fillStyle='#ffde93'
  for(let i=0;i<165;i++){
    pen.globalAlpha=.42+.36*Math.sin(i+time*3)
    pen.beginPath();pen.arc(w*((i*.618)%1),h*((i*.377+100-(time*.021)%1)%1),.45+i%5*.25,0,Math.PI*2);pen.fill()
  }
}
function restartGold(){cancelAnimationFrame(introFrame);drawGold(0)}
reduced.addEventListener('change',restartGold)
window.addEventListener('resize',restartGold)
restartGold()
document.querySelector('#enter').onclick=()=>{
  welcome.inert=true
  storeSections.forEach(el=>el.inert=false)
  document.body.classList.remove('opening')
  welcome.classList.add('leaving')
  window.scrollTo({top:0,behavior:'instant'})
  document.querySelector('header .brand').focus({preventScroll:true})
  setTimeout(()=>{
    welcome.hidden=true
    cancelAnimationFrame(introFrame)
    window.removeEventListener('resize',restartGold)
    reduced.removeEventListener('change',restartGold)
  },reduced.matches?0:700)
}
