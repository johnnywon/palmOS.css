import {checkOrganizer,choose} from './organizer.mjs'
import {checkMemoHistory} from './memo.regression-1.test.mjs'
import {chromium,firefox,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,readdirSync} from 'node:fs'
import {server} from '../serve.mjs'
import {once} from 'node:events'
mkdirSync('artifacts',{recursive:true})
const pages=readdirSync('_site')
assert.deepEqual(pages.filter(file=>file.endsWith('.html')),['index.html'])
assert.deepEqual(pages.filter(file=>file.endsWith('.svg')).sort(),['address','calc','card-info','date-book','device','hotsync','keyboard','memo-pad','mobile','note-pad','prefs','quick-tour','services','sms','to-do-list','versamail','wap','welcome','world-clock'].flatMap(id=>id==='device'?['device.svg']:[id+'.svg',id+'-mono.svg']).sort())
assert(!pages.some(file=>/icons|gallery|manifest|\.zip$|\.rom$/i.test(file)))
for(const file of ['_site/index.html','_site/duo/index.html']){
  const markup=readFileSync(file,'utf8')
  const policy=markup.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)?.[1]
  assert(policy?.startsWith("default-src 'none'"),file)
  assert(!policy.includes('unsafe-'),file)
  assert(!/<script(?![^>]* src=)|<[^>]+ style="/i.test(markup),file)
}
const variants=JSON.parse(readFileSync('icons/manifest.json','utf8'))
assert.equal(variants.length,959)
assert.equal(readFileSync('dist/palmOS.icons.svg','utf8').match(/<symbol /g).length,variants.length)
const optionalCSS=readFileSync('dist/palmOS.icons.css','utf8')
const packed=[...optionalCSS.matchAll(/\.palm-rom-([a-z0-9-]+)[^{]*\{[^}]*base64,([A-Za-z0-9+/=]+)"/g)]
assert.equal(packed.length,variants.length)
for(const [_,id,data] of packed){
  assert.equal(data,readFileSync('icons/svg/'+id+'.svg','base64'),id)
}
server.listen(0,'127.0.0.1')
await once(server,'listening')
const url=process.env.PALM_URL||'http://127.0.0.1:'+server.address().port+'/palmOS.css/'
const errors=[]
// A disabled page script environment may never settle a FontFaceSet promise.
// Poll synchronous status from the test runner after layout instead.
async function loadedWeights(page,family="palmOS.css Grid"){
 const end=Date.now()+6000
 let states
 do{
  states=await page.evaluate(family=>{
   document.body.getBoundingClientRect()
   return Array.from(document.fonts)
    .filter(face=>face.family.replace(/["']/g,'')===family)
    .map(face=>face.weight+':'+face.status).sort()
  },family)
  if(states.length===(family==='palmOS.css Calculator'?1:2) && states.every(s=>s.endsWith(':loaded')))return states
  await new Promise(resolve=>setTimeout(resolve,50))
 }while(Date.now()<end)
 return states
}
async function run(engine){
 console.log(engine.name(),"launch"); const browser=await engine.launch({timeout:15000})
 try{
 for(const width of [1440,390,320,768]){
  const p=await browser.newPage({viewport:{width,height:930}})
  p.setDefaultTimeout(3500)
  const click=s=>p.locator(s).first().click()
  const shot=async name=>{if(engine===chromium)await p.screenshot({path:'artifacts/'+name+'-'+width+'.png'})}
  const fits=async()=>{
    const overflow=await p.evaluate(()=>{
      if(document.documentElement.scrollWidth<=innerWidth)return []
      return [document.documentElement.scrollWidth,...[...document.querySelectorAll('body *')]
        .filter(el=>el.getBoundingClientRect().right>innerWidth)
        .map(el=>[el.tagName,el.id,el.className,el.textContent.slice(0,35)]).slice(0,12)]
    })
    assert.deepEqual(overflow,[],'overflow at '+width+' '+JSON.stringify(overflow))
  }
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>document.addEventListener('securitypolicyviolation',e=>{
    console.error('Blocked by CSP',e.effectiveDirective,e.blockedURI)
  }))
  p.on('console',msg=>{if(msg.text().startsWith('Blocked by CSP'))errors.push(msg.text())})
  await p.goto(url)
  await p.waitForSelector('#demo')
  await p.evaluate(()=>document.fonts.ready)
  assert.deepEqual(await loadedWeights(p),['400:loaded','700:loaded'])
  assert.equal(await p.locator('#classicDevice img').count(),18)
  assert(await p.locator('#classicDevice .palm-app-icon').evaluateAll(icons=>icons.length===18&&icons.every(icon=>
    getComputedStyle(icon).maskImage.includes('-mono.svg') && getComputedStyle(icon.firstChild).visibility==='hidden')))
  assert(await p.locator('#classicDevice img').evaluateAll(images=>images.every(img=>img.naturalWidth===64&&img.naturalHeight===44)))
  assert.equal(await p.textContent('#intro p'),'Palm OS components, themes, and fonts in CSS. No runtime dependencies.')
  assert.equal(await p.locator('.tree a[aria-current=location]').getAttribute('href'),'#intro')
  assert.equal(await p.locator('.tree li li a').count(),24)
  assert.equal(await p.locator('select:not([hidden])').count(),0)
  assert.equal(await p.locator('.palm-choice').count(),12)
  await shot('list')
  await checkOrganizer(p,width,engine===chromium)
  if(width===1440)await checkMemoHistory(p)
  if(width===1440){
    await click('[aria-label="Scroll contents down"]')
    await p.waitForFunction(()=>document.querySelector('.tree').scrollTop>0)
    await click('[aria-label="Scroll contents up"]')
    await p.waitForFunction(()=>document.querySelector('.tree').scrollTop===0)
    await click('.tree a[href="#pickers"]')
    await p.waitForSelector('.tree a[aria-current=location][href="#pickers"]')
    assert(await p.locator('#pickers').evaluate(el=>el.getBoundingClientRect().top<60))
    await click('.tree a[href="#intro"]')
    await p.waitForSelector('.tree a[aria-current=location][href="#intro"]')
  }
  if(width===320){
    await click('.contents summary')
    await click('.contents a[href="#launcher"]')
    assert.equal(await p.locator('.contents details').evaluate(el=>el.open),false)
    await click('#launcher a[href="#date"]')
    assert.equal(new URL(p.url()).hash,'#date')
    await p.goto(url)
  }
  if(engine===chromium)await p.locator('.end').screenshot({path:'artifacts/footer-'+width+'.png'})
  await choose(p,'#fontChoice','smooth')
  await fits()
  assert(await p.locator('.tree a').first().evaluate(a=>getComputedStyle(a).fontFamily.includes('Smooth')))
  await shot('smooth')
  await choose(p,'#tune [name=size]','large')
  await choose(p,'#tune [name=theme]','tungsten')
  await choose(p,'#tune [name=density]','compact')
  await choose(p,'#tune [name=optical]','text')
  await fits()
  const styles=await p.evaluate(()=>{
    const css=selector=>getComputedStyle(document.querySelector(selector))
    return [css('#demo').fontSize,css('#note').fontSize,css('#typePreview .palm-display').fontSize,
      css('#scale .palm-heading').fontSize,css('#controls input').fontSize,css('#note').lineHeight,
      css('#note').backgroundSize,css('#note').fontFamily]
  })
  assert.deepEqual(styles.slice(0,7),['22px','22px','44px','33px','22px','33px','4px 33px'])
  assert(styles[7].includes('Smooth'))
  for(const attr of ['font="smooth"','theme="tungsten"','size="large"','density="compact"','optical="text"']){
    assert((await p.textContent('.recipe code')).includes('data-palm-'+attr))
    assert((await p.textContent('#controls pre code')).includes('data-palm-'+attr))
  }
  if(engine===chromium && [1440,390].includes(width)){
    await p.locator('#type').scrollIntoViewIfNeeded()
    await shot('settings')
  }
  await click('#tune button[type=reset]')
  await p.waitForFunction(()=>document.querySelector('#fontChoice').value==='grid')
  await choose(p,'#fontChoice','smooth')
  await p.evaluate(()=>window.scrollTo(0,0))
  await p.evaluate(()=>document.fonts.ready)
  for(const [id,face] of [['typography','Grid'],['smooth','Smooth']]){
    const sample=p.locator('#'+id+' .specimen')
    assert((await sample.innerText()).length>350)
    assert(await sample.evaluate((el,face)=>[el,...el.querySelectorAll('p,strong')].every(n=>getComputedStyle(n).fontFamily.includes(face)),face))
  }
  const widths=await p.evaluate(()=>{
    const el=document.querySelector('#optical [data-palm-optical]')
    const sample=document.createElement('span')
    sample.textContent='Field notes 0123'
    el.append(sample)
    sample.style.cssText='display:inline-block;white-space:nowrap;min-width:max-content'
    const sizes=['small','text','display'].map(cut=>{
      sample.dataset.palmOptical=cut
      return sample.getBoundingClientRect().width
    })
    sample.remove()
    return sizes
  })
  assert(widths[0]>widths[1] && widths[1]>widths[2],engine.name()+' optical widths '+widths)
  await fits()
  if(width===1440 || width===320){
    await p.evaluate(readFileSync('node_modules/axe-core/axe.min.js','utf8'))
    const violations=await p.evaluate(async()=> (await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa']})).violations.map(v=>[v.id,v.nodes.slice(0,3).map(n=>n.target)]))
    if(violations.length)errors.push([engine.name(),width,violations])
    assert(await p.evaluate(()=>[...document.links].filter(a=>a.hash).every(a=>document.getElementById(a.hash.slice(1)))))
  }
  await click('[data-theme=tungsten]')
  assert(await p.locator('#colorDevice img').evaluateAll(images=>images.length===18&&images.every(img=>getComputedStyle(img).visibility==='visible'&&getComputedStyle(img.parentElement).maskImage==='none')))
  assert(await p.evaluate(()=>getComputedStyle(document.documentElement).backgroundColor===getComputedStyle(document.querySelector('.contents .palm')).backgroundColor))
  assert(await p.locator('#classicDevice img').first().evaluate(i=>getComputedStyle(i).visibility==='hidden'))
  await choose(p,'#todo select','Business')
  assert.equal(await p.locator('#todo [data-group]:visible').count(),1)
  await choose(p,'#todo select','All')
  await click('#date label:has([value=week])')
  assert(await p.locator('#date table[aria-label="Week of May 4"]').isVisible())
  await click('#date label:has([value=day])')
  assert(await p.locator('#date table[aria-label=Appointments]').isVisible())
  await click('[data-open=set-date]')
  if(engine===chromium)await p.locator('#set-date').screenshot({path:'artifacts/date-picker-'+width+'.png'})
  await click('#set-date [aria-label="Next year"]')
  await click('#set-date .palm-months button:nth-child(2)')
  assert.equal(await p.locator('#set-date .palm-days button').count(),28)
  await click('#set-date .palm-days button:last-child')
  assert.equal(await p.textContent('[data-open=set-date]'),'2/28/27')
  await click('[data-open=set-time]')
  if(engine===chromium)await p.locator('#set-time').screenshot({path:'artifacts/time-picker-'+width+'.png'})
  await click('#set-time [aria-label=Increase]')
  await click('#set-time [value=save]')
  assert.equal(await p.textContent('[data-open=set-time]'),'1:36 pm')
  await click('[data-open=set-time]')
  await click('#set-time [aria-label=Decrease]')
  await p.keyboard.press('Escape')
  assert.equal(await p.textContent('[data-open=set-time]'),'1:36 pm')
  await p.locator('#repeat-Week').press('ArrowRight')
  assert.match(await p.textContent('#schedule'),/month/)
  await click('[data-sync] button')
  assert(await p.locator('[data-sync] .palm-busy').isVisible())
  await click('[data-sync] button')
  assert.match(await p.textContent('[data-sync] [role=status]'),/canceled/)
  await click('[aria-label="Scroll down"]')
  await p.waitForFunction(()=>document.querySelector('#scrolling .palm-scroll > div').scrollTop>0)
  await click('[data-open=alarm-panel]')
  if(engine===chromium)await p.locator('#alarm-panel').screenshot({path:'artifacts/reminder-'+width+'.png'})
  await click('#alarm-panel [value=event]')
  await p.waitForSelector('#reminders [tabindex="-1"]:visible')
  await fits()
  await click('#create')
  await p.fill('#note','Travel diary\n'+ 'a'.repeat(300))
  await choose(p,'#category','Business')
  await fits()
  await shot('editor')
  await click('#done')
  await p.waitForFunction(()=>!history.state?.memo)
  await p.reload()
  await choose(p,'#filter','Business')
  await click('#records button')
  assert((await p.inputValue('#note')).startsWith('Travel diary'))
  await p.fill('#note','Edited')
  await click('#cancel')
  await p.waitForFunction(()=>!history.state?.memo)
  await click('#records button')
  assert((await p.inputValue('#note')).startsWith('Travel diary'))
  await click('#details')
  const picker=p.locator('#detailCategory + .palm-choice')
  assert.equal(await picker.textContent(),'Business')
  await picker.click()
  await p.keyboard.press('ArrowDown')
  await p.keyboard.press('Escape')
  assert(await p.locator('#info').isVisible())
  assert.equal(await picker.textContent(),'Business')
  await picker.press('Home')
  await p.keyboard.press('Enter')
  assert.equal(await picker.textContent(),'Personal')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#info',{state:'hidden'})
  await p.waitForFunction(()=>document.activeElement.id==='details')
  await click('#details'); await click('#remove');await p.waitForSelector('#confirm[open]')
  await shot('dialog')
  await click('#confirm [value=cancel]')
  await click('#details');await click('#remove');await click('#confirm [value=yes]')
  await p.waitForFunction(()=>!history.state?.memo)
  assert(!((await p.innerText('#records')).includes('Travel diary')))
  await choose(p,'#filter','Unfiled')
  assert(await p.isVisible('#empty'))
  await click('#create');await p.fill('#note','Draft')
  await p.setViewportSize({width:width>700?390:1440,height:800})
  assert.equal(await p.inputValue('#note'),'Draft')
  await p.goBack({waitUntil:"commit",timeout:5000})
  await p.waitForFunction(()=>document.querySelector('#panes').dataset.view==='list')
  await click('#create');assert.equal(await p.inputValue('#note'),'Draft')
  await click('#cancel')
  await p.waitForFunction(()=>!history.state?.memo)
  await p.setViewportSize({width,height:930})
  await p.locator('#launcher').scrollIntoViewIfNeeded()
  await shot('launcher')
  await p.close()
  console.log(engine.name(),width,'ok')
 }
 // Simulate both sharing paths without contacting a social network.
 const share=await browser.newPage()
 await share.addInitScript(()=>{
   Object.defineProperty(navigator,'share',{value:async data=>{window.sent=data}})
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}})
 })
 await share.goto(url+'?font=smooth&size=small&theme=tungsten&density=compact&optical=text&private=secret#send')
 await share.waitForSelector('#shareSetup')
 assert.equal(await share.getAttribute('#demo','data-palm-font'),'smooth')
 assert.equal(await share.getAttribute('#send','data-palm-theme'),'tungsten')
 await share.fill('#note','Private memo body')
 await share.click('#copySetup')
 await share.click('#shareSetup')
 const expected='https://johnnywon.github.io/palmOS.css/?font=smooth&size=small&theme=tungsten&density=compact&optical=text'
 assert.equal(await share.evaluate(()=>window.copied),expected)
 assert.equal(await share.evaluate(()=>window.sent.url),expected)
 assert(!JSON.stringify(await share.evaluate(()=>window.sent)).includes('Private memo'))
 await share.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('blocked')}})
 await share.click('#copySetup')
 assert.equal(await share.inputValue('#manualLink'),expected)
 await share.click('#tune button[type=reset]')
 await share.waitForFunction(()=>document.querySelector('#fontChoice').value==='grid')
 await share.click('#copySetup')
 assert.equal(await share.inputValue('#manualLink'),'https://johnnywon.github.io/palmOS.css/')
 await share.close()
 const page=await browser.newPage()
 await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}}))
 await page.goto(url)
 assert((await page.innerText('#status')).includes('unavailable'))
 await page.close()
 const legacy=await browser.newPage()
 await legacy.addInitScript(()=>localStorage.setItem('palm.css.memos.v1',JSON.stringify([{id:'a',text:'Existing note',category:'Personal'}])))
 await legacy.goto(url)
 assert((await legacy.innerText('#records')).includes('Existing note'))
 await legacy.close()
 const fixture=await browser.newPage({javaScriptEnabled:false})
 await fixture.setContent('<button id="outer">Native</button><div class="palm"><button id="inner">Test</button></div>')
 const style=()=>fixture.locator('#outer').evaluate(e=>getComputedStyle(e).borderRadius)
 const before=await style()
 const requests=[]
 fixture.on('request',r=>requests.push(r.url()))
 for(const name of ['palmOS.css','palmOS.min.css']){
  const css=readFileSync('dist/'+name,'utf8')
  assert.equal(css.match(/data:font\/woff2;base64,/g)?.length,5)
  assert.equal(css.match(/data:image\/svg\+xml,/g)?.length,6)
  await fixture.setContent(`<style>${css}</style><button id="outer">Native</button>
    <div class="palm"><button id="inner">Café</button><strong>Résumé</strong>
    <div class="palm" data-palm-font="smooth">Łódź <strong>Žilina</strong></div>
    <output class="palm-digits">123.45</output>
    <span class="palm-icon palm-icon-date"></span></div>`)
  assert.equal(await style(),before)
  assert.notEqual(await fixture.locator('#inner').evaluate(e=>getComputedStyle(e).borderRadius),before)
  assert.deepEqual(await loadedWeights(fixture),['400:loaded','700:loaded'])
  assert.deepEqual(await loadedWeights(fixture,'palmOS.css Smooth'),['400:loaded','700:loaded'])
  assert.deepEqual(await loadedWeights(fixture,'palmOS.css Calculator'),['400:loaded'])
  console.log(engine.name(),name,'offline fonts ok')
  assert.match(await fixture.locator('.palm-icon').evaluate(e=>getComputedStyle(e).maskImage),/data:image/)
 }
 assert.deepEqual(requests.filter(url=>/^https?:/.test(url)),[])
 }finally{await browser.close()}
}
try{
 const results=await Promise.allSettled([chromium,firefox,webkit].filter(e=>!process.env.ENGINES||process.env.ENGINES.includes(e.name())).map(async engine=>{try{await run(engine)}catch(e){console.error(engine.name(),e.message);throw e}}))
 for(const result of results)if(result.status==='rejected')errors.push(result.reason.stack)
 if(errors.length){console.error(JSON.stringify(errors,null,2));process.exitCode=1}
}finally{server.close()}
