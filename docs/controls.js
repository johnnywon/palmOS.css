// Optional behavior for the v1.7 examples. Load once with defer.
;(()=>{
  for(const tasks of document.querySelectorAll('[data-tasks]')){
    const category=tasks.querySelector('select')
    category.onchange=()=>{
      for(const task of tasks.querySelectorAll('[data-group]'))task.hidden=category.value!=='All'&&task.dataset.group!==category.value
    }
    category.onchange()
  }
  for(const calendar of document.querySelectorAll('[data-calendar]')){
    const [day,week]=calendar.querySelectorAll('table')
    calendar.onchange=()=>{
      day.hidden=calendar.querySelector('[value=week]').checked
      week.hidden=!day.hidden
      calendar.querySelector('h3').textContent=day.hidden?'May 4–10':'May 7'
    }
    calendar.onchange()
  }
  for(const trigger of document.querySelectorAll('.palm [data-open]')){
    const dialog=document.getElementById(trigger.dataset.open)
    if(!dialog)continue
    let prepare=()=>{}
    if(dialog.id==='set-date'){
      const year=dialog.querySelector('.palm-year strong')
      const months=[...dialog.querySelectorAll('.palm-months button')]
      const days=dialog.querySelector('.palm-days')
      let selected=new Date(2026,11,10), y,m
      function commit(date){
        selected=date
        trigger.textContent=date.toLocaleDateString('en-US',{month:'numeric',day:'numeric',year:'2-digit'})
        dialog.close()
      }
      function render(){
        year.textContent=y
        months.forEach((b,i)=>b.setAttribute('aria-pressed',i===m))
        days.replaceChildren()
        for(const name of 'SMTWTFS'){
          const label=document.createElement('strong')
          label.textContent=name
          days.append(label)
        }
        const today=new Date().toDateString()
        for(let d=1;d<=new Date(y,m+1,0).getDate();d++){
          const date=new Date(y,m,d)
          const button=document.createElement('button')
          button.type='button'
          button.textContent=d
          button.setAttribute('aria-label',date.toDateString())
          button.setAttribute('aria-pressed',+date===+selected)
          if(date.toDateString()===today)button.setAttribute('aria-current','date')
          if(d===1)button.style.gridColumnStart=date.getDay()+1
          button.onclick=()=>commit(date)
          days.append(button)
        }
      }
      prepare=()=>{y=selected.getFullYear();m=selected.getMonth();render()}
      months.forEach((button,i)=>button.onclick=()=>{m=i;render()})
      dialog.querySelectorAll('.palm-year button').forEach((b,i)=>b.onclick=()=>{
        y=Math.max(100,Math.min(9999,y+(i?1:-1)));render()
      })
      dialog.querySelector('[value=today]').onclick=e=>{
        e.preventDefault()
        const date=new Date()
        date.setHours(0,0,0,0)
        commit(date)
      }
    }
    if(dialog.id==='set-time'){
      const digits=[...dialog.querySelectorAll('.palm-clock > button')]
      const form=dialog.querySelector('form')
      let saved=[12,3,6],period='pm',active=0
      function select(i){
        active=i
        digits.forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
      }
      prepare=()=>{
        digits.forEach((b,i)=>b.textContent=saved[i])
        form.elements.period.value=period
        select(0)
      }
      digits.forEach((b,i)=>b.onclick=()=>select(i))
      dialog.querySelectorAll('.palm-arrow').forEach((b,i)=>b.onclick=()=>{
        const digit=digits[active],min=active===0?1:0,base=[12,6,10][active]
        digit.textContent=(Number(digit.textContent)-min+(i?-1:1)+base)%base+min
      })
      form.onsubmit=e=>{
        if(e.submitter?.value!=='save')return
        saved=digits.map(b=>Number(b.textContent))
        period=form.elements.period.value
        trigger.textContent=saved[0]+':'+saved[1]+saved[2]+' '+period
      }
    }
    if(dialog.id==='alarm-panel'){
      const status=dialog.nextElementSibling, event=status.nextElementSibling
      let timer
      prepare=()=>{clearTimeout(timer);event.hidden=true;status.textContent='';dialog.returnValue=''}
      dialog.onclose=()=>{
        if(dialog.returnValue==='snooze'){
          status.textContent='Snoozed for 5 seconds.'
          timer=setTimeout(()=>{if(!document.querySelector('dialog[open]'))trigger.click()
            else status.textContent='Reminder due. Select Show alarm.'},5000)
        }else if(dialog.returnValue==='event'){event.hidden=false;event.focus()}
        else status.textContent='Reminder dismissed.'
      }
    }
    trigger.addEventListener('click',()=>{prepare();dialog.showModal()})
  }
  for(const group of document.querySelectorAll('.palm .palm-tabs')){
    const tabs=[...group.querySelectorAll('[role=tab]')]
    const panel=group.nextElementSibling
    tabs.forEach((tab,i)=>{
      tab.onclick=()=>{
        for(const t of tabs){
          t.setAttribute('aria-selected',t===tab)
          t.tabIndex=t===tab?0:-1
        }
        panel.setAttribute('aria-labelledby',tab.id)
        panel.textContent=['No repeat','Every day','Every week on Thursday','Every month on the 10th','Every year on December 10'][i]
      }
      tab.onkeydown=e=>{
        const n={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1}[e.key]
        if(n===undefined)return
        e.preventDefault()
        const next=tabs[(n+tabs.length)%tabs.length]
        next.focus();next.click()
      }
    })
  }
  for(const sync of document.querySelectorAll('.palm [data-sync]')){
    const status=sync.querySelector('[role=status]'),button=sync.querySelector('button')
    const progress=sync.querySelector('progress'),steps=sync.querySelectorAll('.palm-steps span')
    const messages=['Connecting to the desktop…','Exchanging records…','Finishing HotSync…','HotSync complete.']
    let timer
    function update(stage){
      clearTimeout(timer)
      timer=null
      const busy=stage>=0&&stage<3
      status.textContent=messages[stage]||'HotSync canceled.'
      status.classList.toggle('palm-busy',busy)
      progress.value=Math.max(0,stage)
      button.textContent=busy?'Cancel':'HotSync'
      steps.forEach((s,i)=>i===stage?s.setAttribute('aria-current','step'):s.removeAttribute('aria-current'))
      if(busy)timer=setTimeout(()=>update(stage+1),1400)
    }
    button.onclick=()=>update(timer?-1:0)
  }
  for(const scroll of document.querySelectorAll('.palm .palm-scroll')){
    const [view,rail]=scroll.children
    const thumb=rail.querySelector('span')
    const update=()=>{
      rail.hidden=view.scrollHeight<=view.clientHeight
      thumb.style.height=100*view.clientHeight/view.scrollHeight+'%'
      thumb.style.top=100*Math.max(0,view.scrollTop)/view.scrollHeight+'%'
    }
    rail.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>view.scrollBy(0,(i?1:-1)*view.clientHeight*.75))
    const track=thumb.parentElement
    let grab=0
    function drag(e){
      if(!track.hasPointerCapture(e.pointerId))return
      const rect=track.getBoundingClientRect()
      view.scrollTop=(e.clientY-rect.top-grab)*view.scrollHeight/rect.height
    }
    track.onpointerdown=e=>{
      if(e.button!==0)return
      grab=e.target===thumb?e.clientY-thumb.getBoundingClientRect().top:thumb.offsetHeight/2
      track.setPointerCapture(e.pointerId)
      drag(e)
    }
    track.onpointermove=drag
    view.addEventListener('scroll',update)
    const observer=new ResizeObserver(()=>requestAnimationFrame(update))
    observer.observe(view)
    for(const child of view.children)observer.observe(child)
    update()
  }
})()
// Enhance single-choice fields while keeping the select as the form value.
;(()=>{
  if(!HTMLElement.prototype.showPopover)return
  const fields=document.querySelectorAll('.palm select.palm-category, #fontChoice, #tune select')
  for(const [index,field] of fields.entries()){
    const label=field.labels[0]
    const name=field.getAttribute('aria-label')||label?.firstChild.textContent.trim()
    if(!name||field.multiple||field.disabled||field.hidden||field.querySelector(':disabled,optgroup'))continue
    const trigger=document.createElement('button'),list=document.createElement('div')
    trigger.type='button'
    trigger.id='palm-choice-'+index
    trigger.className='palm-choice '+field.className
    trigger.setAttribute('role','combobox')
    trigger.setAttribute('aria-label',name)
    trigger.setAttribute('aria-expanded','false')
    list.id=trigger.id+'-list'
    list.className='palm-choices'
    list.popover='auto'
    list.setAttribute('role','listbox')
    list.setAttribute('aria-label',name)
    trigger.setAttribute('aria-controls',list.id)
    const rows=Array.from(field.options,(option,i)=>{
      const row=document.createElement('div')
      row.id=list.id+'-'+i
      row.setAttribute('role','option')
      row.textContent=option.label
      if(field.name==='font'||field.id==='fontChoice')row.dataset.face=option.value
      row.onclick=()=>commit(i)
      list.append(row)
      return row
    })
    field.hidden=true
    field.after(trigger)
    if(label)label.htmlFor=trigger.id
    ;(field.closest('dialog,.palm')||document.body).append(list)
    let active=0,search='',timer,anchor
    function sync(){
      trigger.textContent=field.selectedOptions[0].label
      rows.forEach((row,i)=>row.setAttribute('aria-selected',String(i===field.selectedIndex)))
    }
    function highlight(i){
      active=(i+rows.length)%rows.length
      rows.forEach((row,n)=>row.classList.toggle('highlight',n===active))
      trigger.setAttribute('aria-activedescendant',rows[active].id)
      rows[active].scrollIntoView({block:'nearest'})
    }
    function commit(i){
      list.hidePopover()
      trigger.focus({preventScroll:true})
      if(field.selectedIndex===i)return
      field.selectedIndex=i
      sync()
      for(const type of ['input','change'])field.dispatchEvent(new Event(type,{bubbles:true}))
    }
    function open(){
      sync()
      trigger.focus({preventScroll:true})
      const box=anchor=trigger.getBoundingClientRect()
      list.style.minWidth=box.width+'px'
      list.showPopover()
      const x=field.classList.contains('palm-category')?box.right-list.offsetWidth:box.left
      list.style.left=Math.max(5,Math.min(x,document.documentElement.clientWidth-list.offsetWidth-5))+'px'
      const y=box.bottom+list.offsetHeight+5<=innerHeight?box.bottom:box.top-list.offsetHeight
      list.style.top=Math.max(5,y)+'px'
      trigger.setAttribute('aria-expanded','true')
      highlight(field.selectedIndex)
    }
    const isOpen=()=>list.matches(':popover-open')
    function close(){if(isOpen())list.hidePopover()}
    list.addEventListener('beforetoggle',e=>{
      if(e.newState==='closed'){
        trigger.setAttribute('aria-expanded','false')
        trigger.removeAttribute('aria-activedescendant')
        search=''
      }
    })
    // Keep the trigger inside the popover's light-dismiss boundary.
    trigger.popoverTargetElement=list
    trigger.onclick=e=>{e.preventDefault();isOpen()?close():open()}
    trigger.onkeydown=e=>{
      if(e.ctrlKey||e.metaKey)return
      const key=e.key
      if(key==='Tab'){close();return}
      if(key==='Escape'){
        if(!isOpen())return
        close()
      }else if(key==='Enter'||key===' '){
        if(isOpen())commit(active)
        else open()
      }else if(['ArrowDown','ArrowUp','Home','End'].includes(key)){
        if(!isOpen())open()
        highlight(key==='Home'?0:key==='End'?rows.length-1:active+(key==='ArrowDown'?1:-1))
      }else if(key.length===1){
        if(!isOpen())open()
        clearTimeout(timer)
        search+=key.toLowerCase()
        timer=setTimeout(()=>{search=''},650)
        const match=rows.findIndex(row=>row.textContent.toLowerCase().startsWith(search))
        if(match!==-1)highlight(match)
      }else return
      e.preventDefault()
      e.stopPropagation()
    }
    list.onpointermove=e=>{
      const i=rows.indexOf(e.target)
      if(e.pointerType==='mouse'&&i!==-1&&active!==i)highlight(i)
    }
    list.onpointerdown=e=>{if(e.pointerType==='mouse')e.preventDefault()}
    field.addEventListener('change',sync)
    field.addEventListener('palm-refresh',sync)
    field.form?.addEventListener('reset',()=>setTimeout(sync,0))
    window.addEventListener('resize',close)
    document.addEventListener('scroll',e=>{
      if(!isOpen()||!e.target.contains(trigger))return
      const box=trigger.getBoundingClientRect()
      if(box.x!==anchor.x||box.y!==anchor.y)close()
    },{capture:true,passive:true})
    sync()
  }
})()
