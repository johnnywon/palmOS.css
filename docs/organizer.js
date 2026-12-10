// Optional behavior for the documentation's simulated handheld.
;(()=>{
 const devices=[...$('launcher').querySelectorAll('.palm-device')]
 let device=devices[0]
 const strip=$('launcher').querySelector('.devices'),compare=$('launcher').querySelector('.compare')
 const [previous,next]=compare.children
 function updateComparison(){
   previous.disabled=strip.scrollLeft<1
   next.disabled=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-1
 }
 previous.onclick=()=>strip.scrollLeft=0
 next.onclick=()=>strip.scrollLeft=strip.scrollWidth
 strip.addEventListener('scroll',updateComparison)
 new ResizeObserver(updateComparison).observe(strip)
 compare.hidden=false
 updateComparison()
 const bar=document.querySelector('.palm-menubar'),menus=[...bar.querySelectorAll('details')]
 const panel=$('utility').querySelector('dialog'),body=$('utilityBody'),note=$('note')
 const writing=$('demo').querySelector('.palm-silk'),toggle=$('toggleWriting')
 const showWriting=$('showWriting')
 showWriting.parentElement.hidden=false
 const writingKey='palmOS.css.memo.hideWriting'
 function setWritingHidden(hidden){
   writing.hidden=hidden
   showWriting.checked=!hidden
   toggle.textContent=hidden?'Show Writing Area':'Hide Writing Area'
 }
 try { setWritingHidden(localStorage.getItem(writingKey)==='true') } catch { setWritingHidden(false) }
 function saveWritingHidden(hidden){
   setWritingHidden(hidden)
   try { localStorage.setItem(writingKey,String(writing.hidden)) } catch { /* Session only */ }
 }
 showWriting.onchange=()=>saveWritingHidden(!showWriting.checked)
 toggle.onclick=()=>{
   saveWritingHidden(!writing.hidden)
   toggle.closest('details').querySelector('summary').focus()
 }
 const clock=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit'})
 function tick(){for(const el of devices)el.querySelector('time').textContent=clock.format(new Date()).toLowerCase()}
 tick()
 setInterval(tick,15000)
 for(const el of devices){
  const category=el.querySelector('select'),grid=el.querySelector('nav')
  category.onchange=()=>{
   for(const item of grid.children)item.hidden=category.value!=='All'&&item.dataset.group!==category.value
   grid.scrollTop=0
 }
 }
 const canvases=[...document.querySelectorAll('.palm-writing canvas')]
 function clear(){for(const canvas of canvases)canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height)}
 for(const canvas of canvases){
   let last
   function draw(e){
     if(!canvas.hasPointerCapture(e.pointerId))return
     const rect=canvas.getBoundingClientRect()
     const point=[(e.clientX-rect.left)*canvas.width/rect.width,(e.clientY-rect.top)*canvas.height/rect.height]
     for(const surface of canvases){
       const ctx=surface.getContext('2d')
       ctx.lineWidth=6;ctx.lineCap='round';ctx.strokeStyle=getComputedStyle(canvas).color
       ctx.beginPath();ctx.moveTo(...(last||point));ctx.lineTo(...point);ctx.stroke()
     }
     last=point
   }
   canvas.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0)return
     last=null;canvas.setPointerCapture(e.pointerId);draw(e)
   }
   canvas.onpointermove=draw
   canvas.onlostpointercapture=()=>{last=null}
 }
 function add(name,text='',parent=body){
   const el=document.createElement(name)
   el.textContent=text;parent.append(el);return el
 }
 function button(label,action,parent){
   const b=add('button',label,parent)
   b.type='button';b.onclick=action;return b
 }
 function show(title){
   $('utilityTitle').textContent=title
   body.replaceChildren()
   if(!panel.open)panel.showModal()
 }
 function go(id){
   panel.close()
   location.hash=id
   $(id).scrollIntoView({block:'start'})
 }
 function closeMenus(){
   for(const menu of menus)menu.open=false
 }
 function editNote(){
   if(!$('editor').getClientRects().length)openRecord(current)
   note.focus()
 }
 function calculator(){
   show('Calculator')
   const display=add('output','0')
   display.className='palm-digits';display.setAttribute('aria-label','Result')
   const keys=add('div');keys.className='keys'
   let left=null,op='',replace=true
   function key(k){
     if(k==='C'){left=null;op='';replace=true;display.textContent='0';return}
     if(k==='⌫'){display.textContent=replace?'0':display.textContent.slice(0,-1)||'0';return}
     if(/[0-9.]/.test(k)){
       if(replace||display.textContent==='Error')display.textContent='0'
       replace=false
       if(k==='.'&&display.textContent.includes('.'))return
       if(display.textContent.length<12)display.textContent=display.textContent==='0'&&k!=='.'?k:display.textContent+k
       return
     }
     const x=Number(display.textContent)
     if(!Number.isFinite(x))return
     if(op&&!replace){
       const n={'+':left+x,'−':left-x,'×':left*x,'÷':left/x}[op]
       display.textContent=Number.isFinite(n)?String(Number(n.toPrecision(10))):'Error'
     }
     left=Number(display.textContent);op=k==='='?'':k;replace=true
   }
   for(const k of '789÷456×123−0.⌫+')button(k,()=>key(k),keys)
   button('C',()=>key('C'),keys)
   button('=',()=>key('='),keys).className='wide'
 }
 function find(){
   show('Find')
   const field=add('input');field.type='search';field.placeholder='Find apps and memos'
   field.setAttribute('aria-label',field.placeholder)
   const results=add('div');results.className='palm-actions'
   field.oninput=()=>{
     results.replaceChildren()
     const q=field.value.toLowerCase().trim()
     if(!q)return
     for(const app of device.querySelector('nav').children)if(app.textContent.toLowerCase().includes(q)){
       button(app.textContent,()=>{panel.close();app.click()},results)
     }
     for(const record of notes)if(record.text.toLowerCase().includes(q)){
       button(record.text.split('\n')[0],()=>{
         go('memo');$('filter').value='All';openRecord(record)
       },results)
     }
     if(!results.children.length)results.textContent='No matches'
   }
   field.focus()
 }
 function keyboard(numbers,intoMemo){
   show('Keyboard')
   const text=add('textarea')
   text.setAttribute('aria-label','Keyboard text')
   const keys=add('div')
   function render(){
     keys.replaceChildren()
     keys.className='keys'+(numbers?'':' letters')
     for(const k of numbers?'1234567890.,':'QWERTYUIOPASDFGHJKLZXCVBNM'){
       button(k,()=>text.setRangeText(k,text.selectionStart,text.selectionEnd,'end'),keys)
     }
     button(numbers?'abc':'123',()=>{numbers=!numbers;render()},keys)
     button('⌫',()=>text.setRangeText('',text.selectionStart===text.selectionEnd?Math.max(0,text.selectionStart-1):text.selectionStart,text.selectionEnd,'end'),keys)
     button('Space',()=>text.setRangeText(' ',text.selectionStart,text.selectionEnd,'end'),keys).className='wide'
   }
   render()
   button(intoMemo?'Insert into memo':'New memo',()=>{
     const value=text.value
     if(!value){text.focus();return}
     // A fragment change would pop the current editor history entry.
     if(intoMemo){panel.close();editNote()}
     else {go('memo');openRecord(blank())}
     note.setRangeText(value,note.selectionStart,note.selectionEnd,'end')
     note.focus()
   })
 }
 function action(key,fromMemo){
   closeMenus()
   switch(key){
     case 'home': {
       const category=device.querySelector('select')
       category.value='All'
       category.dispatchEvent(new Event('change',{bubbles:true}))
       go('launcher')
       device.querySelector('.palm-choice,select:not([hidden])').focus({preventScroll:true})
       break
     }
     case 'menu':
       if(fromMemo){menus[0].open=true;menus[0].querySelector('summary').focus();return}
       show('Applications')
       button('Show All',()=>action('home'))
       button('Clear Writing Area',()=>action('clear'))
       button('Graffiti Help',()=>action('help'))
       break
     case 'clear':clear();panel.close();break
     case 'calc':calculator();break
     case 'find':find();break
     case 'abc':case '123':case 'keyboard':keyboard(key==='123',fromMemo);break
     case 'help':
       show('Graffiti Help')
       add('p','Draw on the pad with your finger, mouse or stylus. Tap abc or 123 to enter text. The pad keeps your strokes until you clear it or reload. It does not recognize handwriting.')
       break
     case 'note-pad':device.querySelector('canvas').scrollIntoView({block:'center'});device.querySelector('.palm-writing').animate([{background:'var(--palm-rule)'},{background:'transparent'}],550);break
     case 'quick-tour':show('Quick Tour');add('p','Open Memo Pad to write a note. Tap Menu to see commands. Home returns you to Applications.');button('Try Memo Pad',()=>go('memo'));break
     case 'world-clock':
       show('World Clock')
       for(const [city,timeZone] of [['San Francisco','America/Los_Angeles'],['New York','America/New_York'],['London','Europe/London'],['Tokyo','Asia/Tokyo']]){
         add('p',city+' · '+new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone}))
       }
       break
     case 'address':show('Address');add('strong','Alex Morgan');add('p','alex@example.com');button('Find',find);break
     case 'wap':show('WAP');add('p','Bookmarks');button('Reading view',()=>go('article'));button('PalmOS preferences',()=>go('themes-doc'));break
     case 'card-info':show('Card Info');add('p','No expansion card inserted.');break
     case 'mobile':case 'services':case 'sms':case 'versamail':
       show({mobile:'Mobile',services:'Services',sms:'SMS',versamail:'VersaMail'}[key])
       add('p','Offline demo. No network or messaging service is connected.')
       if(key==='sms'||key==='versamail')button('Draft a memo',()=>{go('memo');openRecord(blank())})
       break
   }
 }
 document.addEventListener('click',e=>{
   const control=e.target.closest('[data-pad]')
   if(control)device=control.closest('.palm-device')||devices[0]
   if(control)action(control.dataset.pad,!!control.closest('#demo'))
   if(!control&&(!bar.contains(e.target)||e.target.closest('button')))closeMenus()
 })
 for(const [i,menu] of menus.entries()){
   const summary=menu.querySelector('summary')
   summary.onclick=()=>{for(const other of menus)if(other!==menu)other.open=false}
   menu.onkeydown=e=>{
     const items=[...menu.querySelectorAll('button:enabled')]
     const index=items.indexOf(e.target)
     if(e.key==='Escape'){closeMenus();summary.focus()}
     else if(['ArrowLeft','ArrowRight'].includes(e.key)){
       const next=menus[(i+(e.key==='ArrowLeft'?-1:1)+menus.length)%menus.length]
       closeMenus();next.open=true;next.querySelector('summary').focus()
     }else if(['ArrowDown','ArrowUp'].includes(e.key)){
       menu.open=true
       items[index===-1?(e.key==='ArrowDown'?0:items.length-1):(index+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()
     }else{
       const target=items.find(item=>item.querySelector('kbd')?.textContent.endsWith(e.key.toUpperCase()))
       if(!target||!menu.open)return
       target.click()
     }
     e.preventDefault()
   }
 }
 bar.addEventListener('focusout',e=>{if(e.relatedTarget&&!bar.contains(e.relatedTarget))closeMenus()})
 for(const b of bar.querySelectorAll('[data-edit]'))b.onclick=async()=>{
   const start=note.selectionStart,end=note.selectionEnd
   editNote()
   note.setSelectionRange(start,end)
   const cmd=b.dataset.edit
   if(cmd==='select'){note.select();return}
   if(cmd==='undo'){if(!document.execCommand('undo'))report('Nothing to undo.');return}
   try{
     if(cmd==='paste'){
       const value=await navigator.clipboard.readText()
       if(document.activeElement===note)note.setRangeText(value,start,end,'end')
       return
     }
     if(start===end){report('Select text in the memo first.');return}
     const value=note.value
     await navigator.clipboard.writeText(value.slice(start,end))
     if(cmd==='cut'&&note.value===value)note.setRangeText('',start,end,'end')
   }catch{report('Clipboard unavailable. Use your device’s '+cmd+' command.')}
 }
 $('beamMemo').onclick=()=>{show('Beam Memo');add('p','Infrared is unavailable in this browser. Save a text file to transfer the memo instead.');button('Save text file',saveFile)}
 function saveFile(){
   const link=document.createElement('a')
   link.download='Memo.txt';link.href=URL.createObjectURL(new Blob([note.value],{type:'text/plain'}))
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);panel.close()
 }
 $('sendMemo').onclick=()=>{show('Send Memo');add('p','Save a copy of this memo on your device.');button('Save text file',saveFile)}
})()
