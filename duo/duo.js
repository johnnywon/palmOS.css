import {pose} from './hinge.js'
const $=s=>document.querySelector(s)
const stage=$('#stage'),phone=$('#phone'),slider=$('#angle'),spine=$('#spine')
const slots=[$('#left'),$('#right')],screens=slots.map(el=>el.firstElementChild)
const cover=$('#cover'),poses=[...document.querySelectorAll('[data-angle]')]
let angle=180,frame,covered=false
function render(value){
  angle=Math.round(value)
  const {bend,yaw,offset,cover:useCover,hidden}=pose(angle)
  if(useCover!==covered){
    covered=useCover
    document.querySelectorAll(':popover-open').forEach(el=>el.hidePopover())
    const destination=covered?cover:slots[0]
    destination.append(screens[0])
    app.layout()
    for(const slot of slots)slot.inert=covered
    cover.inert=!covered
  }
  // WebKit can paint the reverse face over a composited app at the hinge.
  cover.parentElement.hidden=!covered
  slots[0].parentElement.hidden=covered
  phone.classList.toggle('flat',angle===180)
  slider.value=angle
  $('#degrees').value=angle+'°'
  slider.setAttribute('aria-valuetext',angle+' degrees')
  for(const btn of poses)btn.setAttribute('aria-pressed',String(Number(btn.dataset.angle)===angle))
  const scale=Math.min(1.16,(stage.clientWidth-38)/(angle<65?435+angle*6:840),
    (stage.clientHeight-44)/(590+Math.sin(bend)*140))
  $('#fit').style.transform='scale('+scale+')'
  phone.style.transform='translateX('+offset+'px) rotateY('+yaw+'rad)'
  $('.left').style.transform='rotateY('+bend+'rad)'
  $('.right').style.visibility=hidden||angle===0?'hidden':'visible'
  spine.style.opacity=String(Math.min(1,angle/70)*(1-angle/180))
  spine.style.pointerEvents=angle<15?'none':'auto'
}
function move(to){
  cancelAnimationFrame(frame)
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return render(to)
  const start=performance.now(),from=angle
  function step(now){
    const t=Math.min(1,(now-start)/720)
    render(from+(to-from)*(.5-.5*Math.cos(Math.PI*t)))
    if(t<1)frame=requestAnimationFrame(step)
  }
  frame=requestAnimationFrame(step)
}
poses.forEach(btn=>btn.onclick=()=>move(Number(btn.dataset.angle)))
slider.oninput=()=>{cancelAnimationFrame(frame);render(Number(slider.value))}
let drag
spine.onpointerdown=e=>{
  cancelAnimationFrame(frame)
  spine.setPointerCapture(e.pointerId)
  drag={x:e.clientX,angle}
}
spine.onpointermove=e=>{
  if(spine.hasPointerCapture(e.pointerId))render(Math.max(0,Math.min(180,drag.angle-(e.clientX-drag.x)*360/Math.min(830,innerWidth))))
}
spine.onpointerup=e=>{if(Math.abs(e.clientX-drag.x)<4)move(angle===180?0:180)}
new ResizeObserver(()=>render(angle)).observe(stage)
$('#about').onclick=()=>$('#credits').showModal()
const now=()=>new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}).toLowerCase()
const memoKey='duo.memo',taskKey='duo.tasks'
const notesKey='duo.notes'
const notes=JSON.parse(localStorage.getItem(notesKey) || 'null') ?? [
  `What’s in our pockets? · 2003

December 12, 2003

On the train this morning I counted three pairs of white earbuds, two flip phones and one guy reading the news on a Palm. I was the guy with the Palm.

Music without the CD wallet
I spent Sunday feeding discs into iTunes. Now the iPod holds the whole shelf, and the hardest part of my commute is deciding what to play. I’m making a playlist for the ride home instead of burning another mix CD.

A camera in every phone
Jo sent me a tiny, grainy photo of the new bookstore from her camera phone. I could barely read the sign, but I knew exactly which corner to meet her on. My digital camera takes a better picture. It’s also sitting in a drawer.

The café is the new office
The place by the station has Wi-Fi now. Half the tables have laptops and the seats near the outlets go first. I still sync my calendar in the cradle before I leave the house.

Away messages
Everyone in the dorm is on AIM. We used to leave a note on the door. Now we put the dinner plan in an away message and wait for the little door-opening sound.

Prediction for next year
Somebody will put the music player, camera, calendar and a decent web browser in one pocket-sized device. I just hope it comes with one charger.`,
  localStorage.getItem(memoKey) ?? 'Weekend packing list\n\nTrain tickets\nField guide and binoculars\nTwo pairs of socks\nA paperback for the ride home\n\nMeet Alex at the station at 8:15.',
  'Mix CD for the drive\n\nStart with Hey Ya! and save Seven Nation Army for the bridge. Leave room for the live track Alex sent.',
  'HotSync checklist\n\nBack up the address book. Sync the Date Book. Download tomorrow’s headlines in AvantGo before leaving.',
  'Saturday market\n\nMeet Jo at the bread stall at 9. Bring cash for apples, basil and the last tomatoes of the season.',
  'Film to develop\n\nTwo rolls from the coast and one from the station. Ask for a photo CD so I can email the pictures.'
]
let selected=0
const names=['Buy stamps','Mail the postcards','Review print proofs','Pick up film']
const tasks=JSON.parse(localStorage.getItem(taskKey)||'[true,false,false,false]')
function setup(screen,extension){
  const el=s=>screen.querySelector(s)
  const panel=el('.palm-device'),grid=el('nav'),category=el('select'),canvas=el('canvas')
  const ctx=canvas.getContext('2d')
  const area=document.createElement('section')
  area.className='app';area.hidden=true
  panel.append(area)
  const clock=()=>el('time').textContent=now()
  clock();setInterval(clock,15000)
  const continuation=extension.querySelector('nav')
  const detail=document.createElement('section')
  detail.className='app memo-detail'
  detail.hidden=true
  detail.innerHTML='<header class="palm-titlebar"><h3>Memo</h3><button data-do="home">Done</button></header><textarea class="palm-ruled" aria-label="Memo" spellcheck="false"></textarea><div class="palm-status">Saved on this device</div>'
  const editor=detail.querySelector('textarea')
  const rightPanel=extension.querySelector('.palm-device')
  const companion=document.createElement('section')
  companion.className='app companion'
  let coverBack=''
  let showDetail=false
  let stopApp=()=>{}
  function placeCompanion(){
    const separate=covered && Boolean(coverBack)
    const primaryButton=area.querySelector('header button')
    const secondaryButton=companion.querySelector('header button')
    primaryButton.hidden=!covered
    primaryButton.textContent=separate?companion.querySelector('h3').textContent:'Done'
    primaryButton.dataset.do=separate?'show-detail':'home'
    secondaryButton.hidden=covered&&!separate
    secondaryButton.textContent=separate?coverBack:'Done'
    secondaryButton.dataset.do=separate?'show-main':'home'
    const parent=covered?(separate?panel:area):rightPanel
    if(companion.parentElement!==parent)parent.append(companion)
    area.hidden=separate&&showDetail
    companion.hidden=separate&&!showDetail
  }
  function switchPane(detailVisible){
    showDetail=detailVisible
    placeCompanion()
  }
  function split(title,body,heading,content,back=''){
    page(title,body)
    coverBack=back
    continuation.hidden=true
    companion.innerHTML='<header class="palm-titlebar"><h3></h3><button data-do="home">Done</button></header><div class="contents">'+content+'</div>'
    companion.querySelector('h3').textContent=heading
    placeCompanion()
    companion.scrollTop=0
    return companion.querySelector('.contents')
  }
  const controls=[...panel.querySelectorAll('.palm-category')]
  const entries=[...grid.children].map(node=>({id:node.dataset.pad||node.hash.slice(1),name:node.textContent,node}))
  function layout(){
    if(area.classList.contains('memo-list'))arrangeMemo()
    else if(companion.isConnected)placeCompanion()
    const header=(covered?panel:extension).querySelector('header')
    if(category.parentElement!==header)header.append(...controls)
    const visible=entries.filter(({node})=>category.value==='All'||node.dataset.group===category.value)
    // Keep reading order across the hinge, then wrap at three columns on the cover.
    const columns=covered?3:6
    phone.style.setProperty('--rows',Math.ceil(visible.length/columns))
    const left=[],right=[]
    visible.forEach(({node},i)=>(i%columns<3?left:right).push(node))
    grid.replaceChildren(...left)
    continuation.replaceChildren(...right)
  }
  category.onchange=()=>{layout();home()}
  layout()
  function home(){
    stopApp()
    stopApp=()=>{}
    showDetail=false
    coverBack=''
    companion.remove()
    companion.replaceChildren()
    detail.remove()
    continuation.hidden=false
    area.className='app'
    area.hidden=true;area.replaceChildren()
    panel.classList.remove('drawing')
    penWidth=6
    erasing=false
    grid.parentElement.inert=false
    el('.palm-titlebar').inert=false
  }
  function page(title,body){
    home()
    area.hidden=false
    grid.parentElement.inert=true
    el('.palm-titlebar').inert=true
    area.innerHTML='<header class="palm-titlebar"><h3></h3><button data-do="home">Done</button></header>'+body
    area.querySelector('h3').textContent=title
    area.scrollTop=0
  }
  function buttons(items){
    return '<div class="menu">'+items.map(([action,name])=>'<button data-do="'+action+'">'+name+'</button>').join('')+'</div>'
  }
  function arrangeMemo(listOnly=false){
    const scroll=editor.scrollTop
    const parent=covered?panel:rightPanel
    if(detail.parentElement!==parent)parent.append(detail)
    area.querySelector('header button').hidden=!covered
    area.hidden=covered&&!listOnly
    continuation.hidden=true
    detail.hidden=covered&&listOnly
    detail.querySelector('h3').textContent='Memo '+(selected+1)+' of '+notes.length
    const done=detail.querySelector('button')
    done.textContent=covered?'Notes':'Done'
    done.dataset.do=covered?'notes':'home'
    editor.scrollTop=scroll
  }
  function refreshList(){
    const rows=notes.map((text,i)=>{
      const row=document.createElement('button')
      const title=document.createElement('strong'),preview=document.createElement('span')
      const [first,...rest]=text.split('\n')
      title.textContent=first||'New memo'
      preview.textContent=rest.join(' ').trim()||'No additional text'
      row.append(title,preview)
      row.setAttribute('aria-current',String(i===selected))
      row.onclick=()=>selectNote(i)
      return row
    })
    area.querySelector('.note-rows').replaceChildren(...rows)
  }
  function selectNote(i){
    selected=i
    editor.value=notes[i]
    editor.setSelectionRange(0,0)
    refreshList()
    arrangeMemo()
    editor.scrollTop=0
  }
  function saveNotes(){
    localStorage.setItem(notesKey,JSON.stringify(notes))
  }
  editor.oninput=()=>{
    notes[selected]=editor.value
    saveNotes()
    refreshList()
  }
  function memoPad(id){
    page('Memo Pad','<div class="note-rows"></div><div class="palm-actions"><button data-do="new-note">New</button></div>')
    area.classList.add('memo-list')
    editor.inputMode=id==='123'?'numeric':'text'
    selectNote(selected)
    if(id!=='memo'){
      editor.setSelectionRange(editor.value.length,editor.value.length)
      editor.focus()
    }
  }
  function calculator(){
    const tape=split('Calc','<output class="palm-digits">0</output><div class="keys"></div>','History','<p>No calculations yet.</p><div class="records"></div>','Calc')
    let current='0',op,last,fresh=false
    const out=el('output')
    out.setAttribute('aria-label','Result')
    for(const key of ['7','8','9','÷','4','5','6','×','1','2','3','−','0','.','C','+','=']){
      const button=document.createElement('button')
      button.textContent=key
      if(key==='=')button.style.gridColumn='1 / -1'
      button.onclick=()=>{
        if(key==='C'||(current==='Error'&&!/[0-9.]/.test(key))){current='0';op=null;fresh=false}
        else if(/[0-9.]/.test(key)){
          if(current==='Error')op=null
          if(fresh||current==='Error')current='0'
          fresh=false
          if(key==='.'&&!current.includes('.'))current+='.'
          if(key!=='.'&&current.length<11)current=current==='0'?key:current+key
        }else{
          const n=Number(current)
          if(op&&!fresh){
            const result={'+':last+n,'−':last-n,'×':last*n,'÷':last/n}[op]
            const entry=document.createElement('button')
            const expression=last+' '+op+' '+n
            current=Number.isFinite(result)?String(+result.toPrecision(10)):'Error'
            const answer=current
            entry.textContent=expression+' = '+answer
            tape.querySelector('p').hidden=true
            entry.onclick=()=>{
              current=out.value=answer
              fresh=true
              op=null
              switchPane(false)
            }
            tape.querySelector('.records').prepend(entry)
          }
          last=Number(current);op=key==='='?null:key;fresh=true
        }
        out.value=current
      }
      el('.keys').append(button)
    }
  }
  function dateBook(){
    const agenda=split('Date Book',
      '<div class="month-head"><button aria-label="Previous month">◀</button><strong></strong><button aria-label="Next month">▶</button></div><div class="month"></div><p><button class="today">Today</button></p>',
      'Agenda',
      '<strong></strong><table class="agenda"><tbody></tbody></table><form class="appointment"><input type="time" aria-label="Time" required value="12:00"><input aria-label="Event" placeholder="New event" required><button>Add</button></form>','Month')
    const calendar=area.querySelector('.month')
    const form=agenda.querySelector('form')
    let day=new Date()
    const events=JSON.parse(localStorage.getItem('duo.events'))??{
      [day.toDateString()]:[['08:15','Meet Alex'],['09:00','Studio visit'],['11:30','Lunch with Jo']]
    }
    function showDay(date){
      day=date
      const year=day.getFullYear(),month=day.getMonth()
      area.querySelector('.month-head strong').textContent=day.toLocaleDateString('en-US',{month:'long',year:'numeric'})
      calendar.replaceChildren()
      for(const label of 'SMTWTFS'){
        const weekday=document.createElement('strong')
        weekday.textContent=label
        calendar.append(weekday)
      }
      for(let i=1;i<=new Date(year,month+1,0).getDate();i++){
        const date=new Date(year,month,i)
        const button=document.createElement('button')
        button.textContent=i
        button.setAttribute('aria-pressed',i===day.getDate())
        button.setAttribute('aria-label',date.toDateString())
        if(i===1)button.style.gridColumnStart=date.getDay()+1
        if(events[date.toDateString()])button.classList.add('has-events')
        button.onclick=()=>{
          showDay(date)
          switchPane(true)
        }
        calendar.append(button)
      }
      agenda.querySelector('strong').textContent=day.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})
      const body=agenda.querySelector('tbody')
      body.replaceChildren()
      for(const [time,title] of events[day.toDateString()]||[]){
        const row=body.insertRow()
        const stamp=document.createElement('th')
        const [hour,minute]=time.split(':')
        stamp.textContent=(hour%12||12)+':'+minute+(hour>=12?' pm':' am')
        row.append(stamp)
        row.insertCell().textContent=title
      }
      if(!body.rows.length)body.insertRow().insertCell().textContent='No appointments'
    }
    area.querySelectorAll('.month-head button').forEach((button,i)=>{
      button.onclick=()=>showDay(new Date(day.getFullYear(),day.getMonth()+(i?1:-1),1))
    })
    area.querySelector('.today').onclick=()=>showDay(new Date())
    form.onsubmit=e=>{
      e.preventDefault()
      const [time,title]=form.elements
      if(!title.value.trim())return
      const appointments=events[day.toDateString()]??=[]
      appointments.push([time.value,title.value.trim()])
      appointments.sort(([a],[b])=>a.localeCompare(b))
      localStorage.setItem('duo.events',JSON.stringify(events))
      title.value=''
      showDay(day)
    }
    showDay(day)
  }
  function records(title,heading,items){
    const view=split(title,'<div class="records"></div>',heading,'<strong></strong><div class="fields"></div>')
    const fields=view.querySelector('.fields')
    const labels={
      Address:['Email','City'],Mobile:['Type','Time','Duration'],
      Services:['Network','Connection'],'Card Info':['Storage','Contents']
    }
    const list=area.querySelector('.records')
    area.classList.add('directory')
    for(const [name,description] of items){
      const row=document.createElement('button')
      row.textContent=name
      row.onclick=()=>{
        for(const button of list.children)button.setAttribute('aria-pressed',button===row)
        view.querySelector('strong').textContent=name
        fields.replaceChildren()
        const values=description.split(' · ')
        values.forEach((value,i)=>{
          const field=document.createElement('p')
          if(labels[title]){
            const label=document.createElement('strong')
            label.textContent=labels[title][i]
            field.append(label)
          }
          field.append(value)
          fields.append(field)
        })
        if(title==='SMS'||title==='VersaMail'){
          const key='duo.reply.'+title+'.'+name
          const reply=document.createElement('button')
          const draft=document.createElement('textarea')
          draft.className='palm-ruled reply'
          draft.setAttribute('aria-label','Reply draft')
          draft.placeholder='Write a reply'
          draft.value=localStorage.getItem(key)||''
          draft.hidden=true
          draft.oninput=()=>localStorage.setItem(key,draft.value)
          reply.textContent=draft.value?'Edit draft':'Reply'
          reply.onclick=()=>{
            draft.hidden=!draft.hidden
            reply.textContent=draft.hidden?(draft.value?'Edit draft':'Reply'):'Save draft'
            if(!draft.hidden)draft.focus()
          }
          fields.append(reply,draft)
        }
        if(title==='Welcome'){
          const action=document.createElement('button')
          const destinations={'Welcome':'quick-tour','Write a memo':'keyboard','Set the display':'preferences'}
          const id=destinations[name]
          action.dataset.do=id
          action.textContent=entries.find(item=>item.id===id).name
          fields.append(action)
        }
        if(title==='Card Info'){
          const usage=document.createElement('meter')
          usage.max=64
          usage.value=[22,12,10][items.findIndex(item=>item[0]===name)]
          usage.setAttribute('aria-label','Megabytes used')
          fields.append(usage)
        }
      }
      list.append(row)
    }
    list.firstChild.click()
  }
  function todo(){
    const view=split('To Do List','<div class="records"></div>','Task details',
      '<strong></strong><p></p><button></button>')
    const list=area.querySelector('.records')
    const descriptions=['One sheet of postcard stamps from the post office.','Drop the cards in the box before pickup.','Check the colors and margins with Jo at the studio.','Bring the claim ticket to the photo counter.']
    function select(i){
      Array.from(list.children).forEach((row,index)=>row.classList.toggle('selected',index===i))
      view.querySelector('strong').textContent=names[i]
      view.querySelector('p').textContent=descriptions[i]
      const toggle=view.querySelector('button')
      toggle.textContent=tasks[i]?'Mark incomplete':'Mark complete'
      toggle.onclick=()=>list.querySelectorAll('input')[i].click()
    }
    names.forEach((name,i)=>{
      const row=document.createElement('div')
      row.className='task-row'
      const box=document.createElement('input')
      box.type='checkbox'
      box.checked=tasks[i]
      box.dataset.task=i
      box.onfocus=()=>select(i)
      box.onchange=()=>{
        tasks[i]=box.checked
        localStorage.setItem(taskKey,JSON.stringify(tasks))
        select(i)
      }
      box.setAttribute('aria-label',name)
      const text=document.createElement('button')
      text.textContent=name
      text.onclick=()=>select(i)
      row.append(box,text)
      list.append(row)
    })
    select(0)
  }
  const samples={
    address:['Contact',[['Alex Morgan','alex@example.com · Portland, Maine'],['Jo Chen','jo@example.com · Brooklyn, New York'],['Sam Lee','sam@example.com · Austin, Texas']]],
    'card-info':['Card details',[['Memory card','64 MB SD card · 42 MB free'],['Pictures','12 MB · 18 photos'],['Backup','10 MB · Address, Date Book and Memo Pad']]],
    connection:['Sync details',[['Local','Use the USB cradle to synchronize with Palm Desktop. Demo mode.'],['Modem','Dial-up synchronization requires a configured modem profile.']]],
    mobile:['Call details',[['Alex Morgan','Incoming · 8:15 am · 3 min'],['Jo Chen','Outgoing · 11:30 am · 5 min'],['Studio','Missed call · 2:00 pm']]],
    services:['Settings',[['Internet','GPRS · Connect on demand'],['Corporate','Dial-up · Ask for password'],['Email','Check for messages manually']]],
    sms:['Message',[['Alex','Meet me by the station clock at 8:15.'],['Jo','I saved us a table by the window.'],['Sam','The photos are ready for pickup.']]],
    versamail:['Inbox',[['Studio proofs','From Jo · The printer dropped off the proofs. Can you check the blue on page four?'],['Weekend trip','From Alex · I booked the early train. Bring the field guide!']]],
    wap:['Offline page',[['Weather','Portland · Cloudy with showers this afternoon.'],['Train times','Northbound departures · 8:15, 9:40 and 11:25 am.'],['Headlines','Camera phones and portable music players top holiday wish lists.']]],
    intro:['Setup',[['Welcome','Your Tungsten organizer is ready. Choose a topic to get started.'],['Write a memo','Use the keyboard to type a draft and save it in Memo Pad.'],['Set the display','Choose Grid or Smooth in Preferences.']]],
    'quick-tour':['Guide',[['Applications','Choose a category in the top right to filter the launcher. Tap the clock for commands.'],['Folding','Close the Duo to reach the writing area. Reopen it to see both panes.'],['Memo Pad','Choose a memo on the left and edit it on the right. Your changes save in this browser.']]]
  }
  function keyboard(){
    const view=split('Keyboard','<textarea class="palm-ruled draft" aria-label="Draft" placeholder="Type a memo"></textarea><button class="save">Save as memo</button>','Keys','<div class="keypad"></div>')
    const draft=area.querySelector('.draft')
    const save=area.querySelector('.save')
    const pad=view.querySelector('.keypad')
    draft.value=localStorage.getItem('duo.draft')||''
    function update(){
      localStorage.setItem('duo.draft',draft.value)
      save.disabled=!draft.value.trim()
    }
    draft.oninput=update
    update()
    save.onclick=()=>{
      notes.unshift(draft.value)
      selected=0
      saveNotes()
      localStorage.removeItem('duo.draft')
      memoPad('memo')
    }
    let shift=false,numeric=false
    function renderKeys(){
      pad.replaceChildren()
      const keys=numeric?['1234567890','-/:()$&@','.,?!+#%']:['qwertyuiop','asdfghjkl','zxcvbnm']
      const rows=keys.map(line=>Array.from(shift?line.toUpperCase():line))
      rows.push([numeric?'abc':'123','Shift','Space','Del','Enter'])
      for(const row of rows){
        const line=document.createElement('div')
        for(const key of row){
          const button=document.createElement('button')
          button.textContent=key
          if(key==='Shift')button.setAttribute('aria-pressed',shift)
          button.onclick=()=>{
            if(key==='Shift'||key==='abc'||key==='123'){
              if(key==='Shift')shift=!shift
              else numeric=!numeric
              renderKeys()
              return
            }
            const start=draft.selectionStart,end=draft.selectionEnd
            const from=key==='Del'&&start===end?Math.max(0,start-1):start
            const value={Space:' ',Del:'',Enter:'\n'}[key]??key
            draft.setRangeText(value,from,end,'end')
            draft.scrollTop=draft.scrollHeight
            update()
          }
          line.append(button)
        }
        pad.append(line)
      }
    }
    renderKeys()
  }
  function preferences(){
    const view=split('Preferences','<div class="records"></div>','Preview','<strong></strong><p class="sample">Palm OS</p><p>Saturday, May 7</p><p>The quick brown fox jumps over the lazy dog.</p><p>0123456789</p>')
    const list=area.querySelector('.records')
    function choose(font){
      for(const side of screens)side.dataset.palmFont=font
      for(const option of list.children)option.setAttribute('aria-pressed',option.value===font)
      view.querySelector('strong').textContent=font==='grid'?'Grid · Square corners':'Smooth · Rounded corners'
    }
    for(const label of ['Grid','Smooth']){
      const option=document.createElement('button')
      option.textContent=label
      option.value=label.toLowerCase()
      option.onclick=()=>choose(option.value)
      list.append(option)
    }
    choose(screen.dataset.palmFont||'grid')
  }
  function hotSync(){
    const view=split('HotSync','<div class="records"></div><p><button class="sync"><img src="hotsync.svg" alt="">HotSync</button></p>','Sync status','<strong></strong><p></p><progress max="100" value="0"></progress><p>Local simulation</p>')
    const list=area.querySelector('.records')
    const action=area.querySelector('.sync')
    const progress=view.querySelector('progress')
    const status=view.querySelector('p')
    for(const [name,description] of samples.connection[1]){
      const button=document.createElement('button')
      button.textContent=name
      button.onclick=()=>{
        stopApp()
        action.disabled=false
        for(const option of list.children)option.setAttribute('aria-pressed',option===button)
        view.querySelector('strong').textContent=name
        status.textContent=description
        progress.value=0
      }
      list.append(button)
    }
    list.firstChild.click()
    action.onclick=()=>{
      progress.value=0
      action.disabled=true
      const timer=setInterval(()=>{
        progress.value+=5
        status.textContent=['Address','Date Book','Memo Pad','To Do List','Complete'][Math.floor(progress.value/25)]
        if(progress.value===100){
          clearInterval(timer)
          action.disabled=false
        }
      },100)
      stopApp=()=>clearInterval(timer)
    }
  }
  function worldClock(){
    const view=split('World Clock','<div class="records"></div>','Local time','<strong></strong><div class="palm-digits"></div><p></p>')
    const list=area.querySelector('.records')
    const cities={'New York':'America/New_York',London:'Europe/London',Tokyo:'Asia/Tokyo',Sydney:'Australia/Sydney'}
    let city='New York'
    function tick(){
      const now=new Date()
      for(const row of list.children){
        row.lastChild.textContent=now.toLocaleTimeString('en-US',{timeZone:cities[row.value],timeStyle:'short'})
      }
      const timeZone=cities[city]
      view.querySelector('strong').textContent=city
      view.querySelector('.palm-digits').textContent=now.toLocaleTimeString('en-GB',{timeZone,hour12:false})
      view.querySelector('p').textContent=now.toLocaleDateString('en-US',{timeZone,dateStyle:'full'})
    }
    for(const name of Object.keys(cities)){
      const row=document.createElement('button')
      row.value=name
      row.append(name,document.createElement('span'))
      row.onclick=()=>{
        city=name
        for(const button of list.children)button.setAttribute('aria-pressed',button===row)
        tick()
      }
      list.append(row)
    }
    list.firstChild.click()
    const timer=setInterval(tick,1000)
    stopApp=()=>clearInterval(timer)
  }
  function open(id){
    switch(id){
      case 'show-detail':switchPane(true);break
      case 'show-main':switchPane(false);break
      case 'home':home();break
      case 'menu':split('Applications',buttons([['all','Show All'],['clear','Clear Writing Area']]),'Options',buttons([['preferences','Preferences'],['quick-tour','Quick Tour'],['find','Find']]));break
      case 'all':category.value='All';category.dispatchEvent(new Event('change'));home();break
      case 'clear':
        ctx.clearRect(0,0,canvas.width,canvas.height)
        if(panel.classList.contains('drawing'))refreshSketch()
        else home()
        break
      case 'keyboard':keyboard();break
      case 'memo':case 'abc':case '123':memoPad(id);break
      case 'notes':arrangeMemo(true);break
      case 'new-note':notes.unshift('');saveNotes();selectNote(0);editor.focus();break
      case 'calc':calculator();break
      case 'todo':todo();break
      case 'date':dateBook();break
      case 'preferences':preferences();break
      case 'connection':hotSync();break
      case 'find':{
        const results=split('Find','<input type="search" aria-label="Search applications" placeholder="Find applications">','Results','')
        const input=el('input[type=search]')
        input.oninput=()=>{
          const matches=entries.filter(a=>a.name.toLowerCase().includes(input.value.toLowerCase()))
          results.innerHTML=matches.length?buttons(matches.map(a=>[a.id,a.name])):'No matches'
        }
        input.oninput()
        input.focus()
        break
      }
      case 'note-pad':{
        const view=split('Note Pad','<div class="records pen-tools"></div>'+buttons([['clear','Clear Writing Area']]),'Sketch','<canvas class="preview" width="720" height="324"></canvas>')
        panel.classList.add('drawing')
        const tools=area.querySelector('.pen-tools')
        for(const [name,size] of [['Fine pen',3],['Marker',10],['Eraser',28]]){
          const tool=document.createElement('button')
          tool.textContent=name
          tool.onclick=()=>{
            for(const item of tools.children)item.setAttribute('aria-pressed',item===tool)
            penWidth=size
            erasing=name==='Eraser'
          }
          tools.append(tool)
        }
        tools.firstChild.click()
        const preview=view.querySelector('canvas')
        preview.setAttribute('aria-label','Sketch area')
        bindDrawing(preview)
        refreshSketch()
        break
      }
      case 'world-clock':worldClock();break
      default:{
        const [heading,items]=samples[id]
        records(entries.find(a=>a.id===id).name,heading,items)
      }
    }
  }
  for(const side of screens)side.addEventListener('click',e=>{
    const target=e.target.closest('[data-pad],[data-do],a[href^="#"]')
    if(!target)return
    e.preventDefault()
    open(target.dataset.pad||target.dataset.do||target.hash.slice(1))
  })
  let penWidth=6,erasing=false
  function refreshSketch(){
    const preview=companion.querySelector('.preview')
    if(!preview)return
    const copy=preview.getContext('2d')
    copy.clearRect(0,0,preview.width,preview.height)
    copy.drawImage(canvas,0,0)
  }
  function bindDrawing(surface){
    function draw(e){
      if(!surface.hasPointerCapture(e.pointerId))return
      ctx.lineTo(e.offsetX*canvas.width/surface.clientWidth,e.offsetY*canvas.height/surface.clientHeight)
      ctx.stroke()
      refreshSketch()
    }
    surface.onpointerdown=e=>{
      surface.setPointerCapture(e.pointerId)
      ctx.beginPath()
      ctx.strokeStyle=getComputedStyle(screen).color
      ctx.globalCompositeOperation=erasing?'destination-out':'source-over'
      ctx.lineWidth=penWidth
      ctx.lineCap='round'
      draw(e)
    }
    surface.onpointermove=draw
  }
  bindDrawing(canvas)
  return {layout,reset(){
    open('all')
    for(const side of screens)side.dataset.palmFont='grid'
  }}
}
const app=setup(...screens)
$('#reset').onclick=()=>{app.reset();move(180)}
render(innerWidth<610?0:180)
