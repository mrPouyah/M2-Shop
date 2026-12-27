const $ = selector => document.querySelector(selector)
const panel = $('dialog')
const paths = {
  bookmark:'M5 3H19V22L12 17L5 22Z',
  heart:'M12 21 3 12C-2 5 7 -1 12 6C17 -1 26 5 21 12Z',
  bag:'M4 7H20L21 22H3ZM8 9V6A4 4 0 0 1 16 6V9',
  search:'M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10M16 16L22 22',
  menu:'M2 6H22M2 12H22M2 18H22'
}
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const num=n=>n.toLocaleString('fa-IR')
const price=n=>num(n)+' تومان'
$('#featuredTag').innerHTML=`${catalog[0].name}<small>${price(catalog[0].price)}</small>`
const groups=[...new Set(catalog.map(p=>p.group))]
const children=g=>[...new Set(catalog.filter(p=>p.group===g).map(p=>p.sub))]
const saved=new Set(), bag=[], selected=catalog.map(()=>0)
const color=p=>p.colors[selected[p.id]]
function photo(p,c=selected[p.id]){
  const {sheet,tile,label}=p.colors[c]
  return `<span class="photo sheet${sheet}" role="img" aria-label="${p.name}، ${label}" style="--x:${tile%3*50}%;--y:${tile>2?100:0}%"></span>`
}
function gallery(p,large=false){
  return `<div class="gallery" data-id="${p.id}">
    <button class="frame" aria-label="${large?'رنگ بعدی':'مشاهدهٔ '+p.name}">${photo(p)}</button>
    <div class="colors"><span aria-live="polite">${color(p).label}</span>
    ${p.colors.map(({hex,label},i)=>`<button style="--swatch:${hex}" aria-label="${label}" aria-pressed="${selected[p.id]===i}" onclick="choose(${p.id},${i})"></button>`).join('')}</div>
  </div>`
}
function choose(id,i,dx=0){
  if(selected[id]===i)return
  selected[id]=i
  const p=catalog[id]
  if(panel.open && panel.classList.contains('product')){
    panel.querySelectorAll('.tones button').forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
  }
  document.querySelectorAll(`.gallery[data-id="${id}"]`).forEach(g=>{
    const frame=g.querySelector('.frame')
    frame.innerHTML=photo(p)
    g.querySelector('.colors span').textContent=color(p).label
    g.querySelectorAll('.colors button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      frame.animate([{opacity:.55},{opacity:1}],{duration:320,easing:'ease-out'})
  })
}
function bindGallery(root){
  root.querySelectorAll('.frame').forEach(frame=>{
    const id=Number(frame.parentElement.dataset.id)
    let start,dragged=false
    const cycle=dx=>choose(id,(selected[id]+(dx>0?1:-1)+catalog[id].colors.length)%catalog[id].colors.length,dx)
    frame.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0)return
      start=e
      dragged=false
      frame.setPointerCapture(e.pointerId)
    }
    frame.onpointercancel=()=>{start=null}
    frame.onpointerup=e=>{
      if(!start||start.pointerId!==e.pointerId)return
      const dx=e.clientX-start.clientX
      dragged=Math.abs(dx)>28 && Math.abs(dx)>Math.abs(e.clientY-start.clientY)
      start=null
      if(dragged)cycle(dx)
    }
    frame.onkeydown=e=>{
      if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();cycle(e.key==='ArrowRight'?1:-1)}
    }
    frame.onclick=e=>{
      if(dragged&&e.detail){dragged=false;return}
      if(panel.open)cycle(1)
      else detail(id)
    }
  })
}
const likes=new Set()
function like(id,b){
  if(likes.has(id))likes.delete(id)
  else likes.add(id)
  b.setAttribute('aria-pressed',likes.has(id))
  b.classList.toggle('saved',likes.has(id))
}
const garmentLines = [
 'M17 7L13 10 6 14 3 35 9 37 13 22V42H35V22L39 37 45 35 42 14 35 10 31 7V4H17ZM17 7Q24 13 31 7M24 10V42M13 38H35M16 33L20 29M32 33L28 29M27 17H33',
 'M17 5Q24 12 31 5L41 11 46 36 40 38 34 19V42H14V19L8 38 2 36 7 11ZM17 5Q24 19 31 5M14 37H34M18 17V34M30 17V34M22 16Q28 21 22 25T22 34M26 16Q20 21 26 25T26 34',
 'M18 5H30L40 10 45 39 39 40 34 19 36 43H26L24 40 22 43H12L14 19 9 40 3 39 8 10ZM18 5L14 13 19 14 16 17 26 30 30 5M18 5L22 24M30 5L34 13 29 14 32 17 25 25M26 30L24 40M15 31H20M28 31H33M28 20H32',
 'M18 4H30L33 8 41 12 45 38 39 39 34 20V42H14V20L9 39 3 38 7 12 15 8ZM18 4L24 11 17 15 15 8M30 4L24 11 31 15 33 8M24 11V42M16 19H22V25L19 27 16 25ZM26 19H32V25L29 27 26 25Z',
 'M15 12C13 -1 35 -1 33 12L40 15 46 37 40 39 35 25V43H13V25L8 39 2 37 8 15ZM15 12Q24 20 33 12M18 11Q24 5 30 11L24 16ZM20 16V23M28 16V23M13 39H35M15 35L20 29H28L33 35',
 'M18 3H30L39 9 44 34 39 35 34 17 36 45H12L14 17 9 35 4 34 9 9ZM18 3L15 10 19 11 16 14 26 26 30 3M18 3L22 20M30 3L33 10 29 11 32 14 26 22M26 26V45M15 33L20 30M29 30L33 33M22 28H23M22 35H23'
]
const outfitNav=$('#outfits')
outfitNav.innerHTML=catalog.map(p=>`<button aria-controls="shop" onclick="filterBy('${p.group}','${p.sub}');$('#shop').scrollIntoView()">
  <svg aria-hidden="true" viewBox="0 0 48 48"><path d="${garmentLines[p.id]}"/></svg>${p.sub}</button>`).join('')
const edge=`<svg class="edge" aria-hidden="true"><rect pathLength="100" rx="21"/><rect pathLength="100" rx="21"/></svg>`
$('#products').addEventListener('pointerdown',e=>{
  const card=e.target.closest('article')
  if(!card || e.pointerType==='mouse')return
  clearTimeout(card.traceTimer)
  card.classList.add('tracing')
  card.traceTimer=setTimeout(()=>card.classList.remove('tracing'),1750)
})
function filterBy(group='',sub=''){
  Array.from(outfitNav.children).forEach((button,id)=>button.setAttribute('aria-pressed',catalog[id].sub===sub))
  document.getElementById("resetFeed").hidden=!group
  $('#products').innerHTML=catalog.filter(p=>(!group||p.group===group)&&(!sub||p.sub===sub)).map(p=>`
    <article class="glass">${edge}
    <div class="posthead"><b>M2</b> <strong dir="ltr">M2 SHOP</strong><span>• ${p.sub}</span></div>
    ${gallery(p)}
    <button class="tag glass" onclick="detail(${p.id})">＋ &nbsp; ${price(p.price)}</button>
    <div class="actions">
    <button aria-label="پسندیدن" class="${likes.has(p.id)?'saved':''}" aria-pressed="${likes.has(p.id)}" onclick="like(${p.id},this)">${icon('heart')}</button>
    <button onclick="detail(${p.id})">${p.name}</button>
    <button class="save ${saved.has(p.id)?'saved':''}" aria-pressed="${saved.has(p.id)}" aria-label="ذخیرهٔ ${p.name}" onclick="toggleSave(${p.id},this)">${icon('bookmark')}</button>
    </div><p>${p.caption}</p>
    <details class="more"><summary>توضیحات محصول</summary><p>${p.description}</p></details></article>`).join('')
  bindGallery($('#products'))
}
filterBy()
function toggleSave(id,button){
  if(saved.has(id)) saved.delete(id)
  else saved.add(id)
  button.classList.toggle('saved',saved.has(id))
  button.setAttribute('aria-pressed',saved.has(id))
  $('[data-icon=heart]').classList.toggle('saved',saved.size>0)
}
function openPanel(title,content,product=false){
  panel.classList.toggle('product',product)
  $('#title').textContent=title
  $('#body').innerHTML=content
  if(panel.open && !matchMedia('(prefers-reduced-motion: reduce)').matches && $('#title').dataset.previous!==title){
    $('#body').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'})
  }
  $('#title').dataset.previous=title
  panel.showModal()
  panel.scrollTop=0
}
panel.onclick=e=>{
  if(e.target!==panel)return
  const r=panel.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()
}
function categories(){
  const link=(g='',s='')=>`<a class="row" href="#shop" onclick="filterBy('${g}','${s}');panel.close()">${s|| (g?'همهٔ '+g:'همهٔ محصولات')} <span>←</span></a>`
  openPanel('دسته‌بندی‌ها',link()+groups.map(g=>`<details><summary>${g}</summary>${link(g)}${children(g).map(s=>link(g,s)).join('')}</details>`).join('')+'<button class="row" onclick="editorial()">پیشنهاد استایلیست ←</button>')
}
function rows(items){
  return items.map(({p,c})=>`<button class="row" onclick="detail(${p.id},${c})">${photo(p,c)}<div>${p.name}<div class="muted">${p.colors[c].label}</div></div>${price(p.price)}</button>`).join('')
}
const current=p=>({p,c:selected[p.id]})
function editorial(){
  openPanel('پیشنهاد استایلیست','<h3>چرم و بافت</h3>'+rows(catalog.slice(0,2).map(current))+'<h3>کت و اورشرت</h3>'+rows(catalog.slice(2,4).map(current)))
}
function wishlist(){
  openPanel('علاقه‌مندی‌ها',rows(catalog.filter(p=>saved.has(p.id)).map(current))||'<p>برای ذخیرهٔ لباس، روی نشانک زیر عکس بزنید.</p>')
}
function searchShop(){
  openPanel('جست‌وجو','<input type="search" aria-label="جست‌وجو" placeholder="نام لباس یا رنگ را بنویسید"><div id="results">'+rows(catalog.map(current))+'</div>')
  const field=$('input')
  field.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();panel.close()}}
  field.focus()
  const normalize=t=>t.replaceAll('ي','ی').replaceAll('ك','ک').replace(/[\s\u200c]/g,'')
  field.oninput=()=>{
    const query=normalize(field.value)
    const matches=catalog.flatMap(p=>{
      if(normalize([p.name,p.group,p.sub].join(' ')).includes(query))return [current(p)]
      return p.colors.flatMap(({label},c)=>normalize(label).includes(query)?[{p,c}]:[])
    })
    $('#results').innerHTML=rows(matches)||'<p>محصولی پیدا نشد.</p>'
  }
}
function detail(id,c=selected[id]){
  choose(id,c)
  const p=catalog[id]
  openPanel(p.name,`${gallery(p,true)}<div class="info"><div class="facts">
    <div class="collection">${p.group} <span> / </span> ${p.sub}</div>
    <h2>${p.name}</h2><strong class="cost">${price(p.price)}</strong>
    <p>${p.description}</p>
  </div>
  <div class="variants">
    <div class="tones" role="group" aria-label="رنگ">${p.colors.map(({hex,label},i)=>`<button style="--tone:${hex}" aria-pressed="${i===c}">${label}</button>`).join('')}</div>
    <div id="hint" role="status">انتخاب سایز</div>
    <div class="sizes" dir="ltr">${p.sizes.map(s=>`<button aria-pressed="false">${s}</button>`).join('')}</div>
    <button class="action">افزودن به سبد خرید</button>
  </div></div>`,true)
  bindGallery(panel)
  const tones=panel.querySelectorAll('.tones button')
  tones.forEach((b,i)=>b.onclick=()=>choose(id,i))
  let size
  const sizes=panel.querySelectorAll('.sizes button')
  sizes.forEach(b=>b.onclick=()=>{
    size=b.textContent
    $('#hint').textContent='سایز '+size
    sizes.forEach(el=>el.setAttribute('aria-pressed',el===b))
  })
  panel.querySelector('.action').onclick=()=>{
    if(!size){
      $('#hint').textContent='لطفاً سایز را انتخاب کنید'
      sizes[0].focus()
      return
    }
    const variant=selected[id]
    const line=bag.find(l=>l.id===id&&l.size===size&&l.variant===variant)
    if(line)line.qty++
    else bag.push({id,size,variant,qty:1})
    showBag()
  }
}
function adjust(i,n){
  bag[i].qty+=n
  if(!bag[i].qty)bag.splice(i,1)
  showBag()
}
function showBag(){
  $('#count').textContent='('+num(bag.reduce((sum,l)=>sum+l.qty,0))+')'
  const total=bag.reduce((sum,l)=>sum+catalog[l.id].price*l.qty,0)
  openPanel('سبد خرید', (bag.length?bag.map(({id,size,variant,qty},i)=>`
    <div class="row">${photo(catalog[id],variant)}<div>${catalog[id].name}<div class="muted">${catalog[id].colors[variant].label} / ${size}</div>
    <div class="qty"><button aria-label="کاهش تعداد" onclick="adjust(${i},-1)">−</button> ${num(qty)} <button aria-label="افزایش تعداد" onclick="adjust(${i},1)">+</button></div></div>
    ${price(catalog[id].price*qty)}</div>`).join('')+`<h3 class="spread">جمع کل <span>${price(total)}</span></h3><p class="muted">در نسخهٔ نمایشی امکان پرداخت وجود ندارد.</p>`:'<p>سبد خرید شما خالی است.</p>')+
    '<button class="action" onclick="panel.close();location.hash=\'#shop\'">ادامهٔ خرید</button>')
}




