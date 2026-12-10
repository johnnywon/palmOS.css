const $ = id => document.getElementById(id)
const key = 'palmOS.css.memos.v1'
const seed = [
  ['Weekend packing list','Train tickets\nField guide and binoculars\nTwo pairs of socks\nA paperback for the ride home\n\nMeet Alex at the station at 8:15.','Personal'],
  ['Bookshop recommendations','Try the little shop on Pearl Street. The travel section is upstairs.','Personal'],
  ['Design review','Bring the print proofs and the revised icon sheet.','Business'],
  ['Saturday market','Peaches, basil, sourdough, flowers.','Personal'],
  ['Call the print shop','Ask for a sample on uncoated stock.','Business'],
  ['Bike route','Follow the river path to the footbridge, then turn left.','Personal']
].map(([title,body,category],id)=>({id:String(id),text:title+'\n\n'+body,category}))
let notes=seed, persistent=true, current, returnId
const drafts = new Map()
function report(message='Stored in this browser') {
  $('status').textContent=persistent ? message : 'Storage unavailable or invalid. Changes stay in this tab only.'
}
try {
  // Earlier releases share this storage origin. Leave their records untouched.
  const raw=localStorage.getItem(key) ?? localStorage.getItem('palm.css.memos.v1')
  if(raw!==null) {
    const data=JSON.parse(raw)
    if(!Array.isArray(data)||!data.every(n=>n && typeof n.id==='string' && n.id && typeof n.text==='string' &&
      ['Business','Personal','Unfiled'].includes(n.category)) || new Set(data.map(n=>n.id)).size!==data.length) throw Error()
    notes=data
  }
} catch { persistent=false }
function persist() {
  if(persistent) try { localStorage.setItem(key,JSON.stringify(notes)) } catch { persistent=false }
  report('Saved in this browser')
}
const visible=()=>notes.filter(n=>$('filter').value==='All'||n.category===$('filter').value)
const find=id=>notes.find(n=>n.id===id)
function remember(){
  if(!current)return
  const draft={...current,text:$('note').value,category:$('category').value}
  if(current.text!==draft.text||current.category!==draft.category) drafts.set(current.id,draft)
  else drafts.delete(current.id)
}
function render(){
  const records=$('records'), top=records.scrollTop, rows=visible()
  records.replaceChildren()
  rows.forEach(n=>{
    const li=document.createElement('li'),button=document.createElement('button')
    button.textContent=n.text.split('\n')[0]||'Untitled'
    button.setAttribute('aria-current',String(n.id===current?.id))
    button.onclick=()=>openRecord(n)
    li.append(button)
    records.append(li)
  })
  records.scrollTop=top
  $('empty').hidden=!!rows.length
  const i=rows.findIndex(n=>n.id===current?.id)
  $('count').textContent=i<0?'New':(i+1)+' of '+rows.length
  $('prev').disabled=i<=0
  $('next').disabled=i<0||i===rows.length-1
  $('remove').disabled=$('removeMenu').disabled=i<0
  const value=drafts.get(current?.id)||current
  $('note').value=value?.text||''
  $('category').value=value?.category||'Unfiled'
  for(const id of ['category','filter'])$(id).dispatchEvent(new Event('palm-refresh'))
  $('note').scrollTop=0
  report(drafts.has(current?.id)?'Draft restored in this tab':'Stored in this browser')
}
function blank(){return {id:'',text:'',category:$('filter').value==='All'?'Unfiled':$('filter').value}}
function openRecord(n){
  remember()
  if(current?.id) returnId=current.id
  current=n
  const state={memo:true,id:n.id}
  if(history.state?.memo) history.replaceState(state,'',location.href)
  else history.pushState(state,'',location.href)
  $('panes').dataset.view='editor'
  render()
  $('note').focus()
}
function list(id){
  $('panes').dataset.view='list'
  current=visible().find(n=>n.id===id)||visible()[0]||blank()
  render()
  const focus=$('records').querySelector('[aria-current=true]')||$('create')
  focus.focus({preventScroll:true})
}
let returning=false
function finish(id){
  if(history.state?.memo) { returning=true; history.back() }
  list(id)
}
window.addEventListener('popstate',e=>{
  if(returning){returning=false;return}
  if(e.state?.memo){
    remember()
    const record=e.state.id===''?blank():find(e.state.id)
    if(!record){list(returnId);return}
    current=record
    if(record.id&&!visible().includes(record))$('filter').value='All'
    $('panes').dataset.view='editor'
    render()
    return
  }
  if($('panes').dataset.view==='editor'){
    remember()
    list(current?.id||returnId)
  }
})
window.addEventListener('beforeunload',e=>{
  remember()
  if(drafts.size){e.preventDefault();e.returnValue=true}
})
$('filter').onchange=()=>{remember();list(current?.id)}
$('create').onclick=$('newMenu').onclick=()=>openRecord(blank())
$('resetFilter').onclick=()=>{$('filter').value='All';$('filter').onchange()}
for(const [id,step] of [['prev',-1],['next',1]]) $(id).onclick=()=>{
  const rows=visible()
  openRecord(rows[rows.findIndex(n=>n.id===current.id)+step])
}
$('cancel').onclick=()=>{drafts.delete(current.id);finish(current.id||returnId)}
$('done').onclick=()=>{
  const text=$('note').value.trim()
  if(!text){$('note').focus();report('Enter memo text or choose Cancel.');return}
  const record={id:current.id||crypto.randomUUID(),text,category:$('category').value}
  drafts.delete(current.id)
  if(current.id) notes=notes.map(n=>n.id===record.id?record:n)
  else notes.unshift(record)
  if(!visible().includes(record)) $('filter').value='All'
  persist()
  finish(record.id)
}
$('details').onclick=()=>{
  $('detailCategory').value=$('category').value
  $('detailCategory').dispatchEvent(new Event('palm-refresh'))
  $('info').returnValue=''
  $('info').showModal()
}
function confirmDelete(){
  $('confirm').returnValue=''
  $('confirm').showModal()
}
$('removeMenu').onclick=confirmDelete
$('info').onclose=()=>{
  if($('info').returnValue==='ok') $('category').value=$('detailCategory').value
  $('category').dispatchEvent(new Event('palm-refresh'))
  if($('info').returnValue==='delete') confirmDelete()
  else $('details').focus()
}
$('confirm').onclose=()=>{
  if($('confirm').returnValue==='yes'){
    drafts.delete(current.id)
    notes=notes.filter(n=>n.id!==current.id)
    persist()
    finish()
  } else $('details').focus()
}
document.addEventListener('click',e=>{
  for(const menu of document.querySelectorAll('.palm-menu[open]')){
    if(!menu.querySelector('summary').contains(e.target)) menu.open=false
  }
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') for(const menu of document.querySelectorAll('.palm-menu[open]')){
    menu.open=false;menu.querySelector('summary').focus()
  }
})
for(const source of document.querySelectorAll('.source')){
  const button=document.createElement('button')
  button.className='copy'
  button.textContent='Copy'
  button.onclick=async()=>{
    try{await navigator.clipboard.writeText(source.querySelector('pre').textContent);button.textContent='Copied'}
    catch{window.getSelection().selectAllChildren(source.querySelector('pre'));button.textContent='Text selected'}
    setTimeout(()=>button.textContent='Copy',1600)
  }
  source.prepend(button)
}
$('themes').hidden=$('demo').hidden=false
current=visible()[0]||blank()
render()

$('fontChoice').parentElement.hidden=false
// A single configuration drives the organizer, specimens and copyable markup.
const tune=$('tune')
const fields=tune.elements
const examples=[...document.querySelectorAll('.example')].map(section=>({
  id:section.id, code:section.querySelector('pre code'), markup:section.querySelector('pre code').textContent
}))
const recipe=document.querySelector('.recipe code')
const originalRecipe=recipe.textContent
// Share only settings represented by known selects. Never read notes, storage,
// the current query string or the fragment when composing the outgoing URL.
const publicDemo='https://johnnywon.github.io/palmOS.css/'
const defaults={font:'grid',size:'normal',theme:'classic',density:'normal',optical:'auto'}
const shareFields=Object.keys(defaults)
const incoming=new URLSearchParams(location.search)
for(const name of shareFields){
  const value=incoming.get(name)
  if([...fields[name].options].some(option=>option.value===value))fields[name].value=value
}
function setupLink(){
  const url=new URL(publicDemo)
  for(const name of shareFields){
    if(name==='optical' && fields.font.value!=='smooth')continue
    const value=fields[name].value
    if(value!==defaults[name])url.searchParams.set(name,value)
  }
  return url.href
}
function manualCopy(url){
  $('manualLink').value=url
  $('manualLink').hidden=false
  $('manualLink').select()
  $('copyStatus').textContent='Select and copy the link above.'
}
$('copySetup').onclick=async()=>{
  const url=setupLink()
  try{
    await navigator.clipboard.writeText(url)
    $('manualLink').hidden=true
    $('copyStatus').textContent='Link copied. No memos included.'
  }catch{manualCopy(url)}
}
if(typeof navigator.share==='function'){
  $('shareSetup').hidden=false
  $('shareSetup').onclick=async()=>{
    const url=setupLink()
    try{await navigator.share({title:'palmOS.css',text:'Try my PalmOS setup in your browser.',url})}
    catch(error){if(error.name!=='AbortError')manualCopy(url)}
  }
}
document.querySelector('.send-share').hidden=false
function applyType(){
  const {font,size,theme,density,optical}=Object.fromEntries(new FormData(tune))
  $('fontChoice').value=font
  for(const el of [$('fontChoice'),...tune.querySelectorAll('select')])el.dispatchEvent(new Event('palm-refresh'))
  $('opticalControl').hidden=font!=='smooth'
  for(const button of $('themes').children)button.setAttribute('aria-pressed',String(button.dataset.theme===theme))
  const settings={font,size,theme,density,optical:font==='smooth'?optical:'auto'}
  function configure(el,code,markup,values){
    let attrs=''
    for(const [key,value] of Object.entries(values)){
      const attr='data-palm-'+key
      if(value===defaults[key])el.removeAttribute(attr)
      else {el.setAttribute(attr,value);attrs+=' '+attr+'="'+value+'"'}
    }
    if(code)code.textContent=markup.replace(/^<div class="palm"[^>]*>/,'<div class="palm"'+attrs+'>')
  }
  for(const el of [document.documentElement,document.querySelector('.contents .palm'),document.querySelector('.sample'),$('send'),$('utility')]){
    configure(el,null,null,{theme,font})
  }
  // Compare hardware palettes even when the surrounding site changes theme.
  for(const device of document.querySelectorAll('.devices .specimen'))configure(device,null,null,{font})
  $('setupLabel').textContent=['theme','font'].map(name=>fields[name].selectedOptions[0].textContent).join(' · ')
  $('manualLink').hidden=true
  $('copyStatus').textContent='Your memos stay private.'
  configure($('demo'),null,null,settings)
  configure($('scale'),null,null,settings)
  configure($('typePreview'),recipe,originalRecipe,settings)
  for(const {id,code,markup} of examples){
    if(id==='launcher'){
      configure($('classicDevice'),code,markup,{font})
      continue
    }
    const el=$(id).querySelector('.specimen')
    // Reference specimens stay pinned to their named faces.
    const fixed={typography:'grid',smooth:'smooth',optical:'smooth'}[id]
    configure(el,code,markup,fixed?{...settings,font:fixed,optical:'auto'}:settings)
  }
  for(const row of $('scale').children){
    const value=row.querySelector('output')||row.appendChild(document.createElement('output'))
    const style=getComputedStyle(row.firstElementChild)
    value.textContent=parseFloat(parseFloat(style.fontSize).toFixed(2))+' px'
  }
}
tune.hidden=false
tune.onchange=applyType
tune.onreset=()=>setTimeout(applyType,0)
$('fontChoice').onchange=()=>{fields.font.value=$('fontChoice').value;applyType()}
for(const button of $('themes').children)button.onclick=()=>{fields.theme.value=button.dataset.theme;applyType()}
applyType()

// Keep the contents visible beside the examples, and fold it above narrow screens.
const contents=document.querySelector('.contents details')
const compactNav=matchMedia('(max-width:60rem)')
function setContents(){contents.open=!compactNav.matches}
compactNav.addEventListener('change',setContents)
setContents()
contents.addEventListener('click',event=>{
  if(compactNav.matches && event.target.closest('a'))contents.open=false
})
function revealCredits(){if(location.hash==='#credits')$('credits').open=true}
window.addEventListener('hashchange',revealCredits)
revealCredits()

// Use ordinary anchor links so the tree works with keyboard navigation and deep links.
const treeLinks=[...contents.querySelectorAll('.tree a')]
const sections=treeLinks.map(link=>$(link.hash.slice(1)))
function markSection(active=treeLinks.find(link=>link.hash===(location.hash||'#intro'))){
  for(const link of treeLinks){
    if(link===active)link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  }
  $('position').textContent=active?(treeLinks.indexOf(active)+1)+' of '+treeLinks.length:''
  if(active && !compactNav.matches){
    const pane=contents.querySelector('.tree')
    const bounds=pane.getBoundingClientRect()
    const box=active.getBoundingClientRect()
    if(box.top<bounds.top || box.bottom>bounds.bottom)pane.scrollTop+=box.top-bounds.top-pane.clientHeight/2
  }
}
window.addEventListener('hashchange',()=>markSection())
// Keep the index in step with reading without adding history entries.
let pendingIndex=false
window.addEventListener('scroll',()=>{
  if(pendingIndex)return
  pendingIndex=true
  requestAnimationFrame(()=>{
    pendingIndex=false
    const line=Math.min(100,innerHeight*.15)
    let index=0,top=-Infinity
    for(const [i,section] of sections.entries()){
      const y=section.getBoundingClientRect().top
      if(y<=line && (y>top || (y===top && treeLinks[i].hash===location.hash))){
        index=i;top=y
      }
    }
    if(scrollY+innerHeight>=document.documentElement.scrollHeight-1)index=treeLinks.length-1
    if(!treeLinks[index].hasAttribute('aria-current'))markSection(treeLinks[index])
  })
},{passive:true})
markSection()
