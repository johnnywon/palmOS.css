import {githubLink,projectFooter} from './docs/footer.mjs'
import {apps,launcher as home,menus,pad} from './docs/home.mjs'
import {buildIcons} from "./build-icons.mjs"
import {controls} from './docs/controls.mjs'
import {readFileSync as read,writeFileSync as write,mkdirSync,rmSync,copyFileSync as copy} from 'node:fs'
import {createHash} from 'node:crypto'
import CleanCSS from 'clean-css'
// Start with a clean deployment so retired pages cannot survive a local build.
rmSync('_site',{recursive:true,force:true})
for(const dir of ['dist','_site'])mkdirSync(dir,{recursive:true})
buildIcons()
const icons=[
 ['Start','start','M3 2h12l4 4v14H3z M14 2v5h5 M6 10h10M6 13h10M6 16h6'],
 ['To Do','todo','M3 4h16v16H3z M8 2h6v4H8z M5 10l2 2 3-4M12 10h5 M5 16l2 2 3-4M12 16h5'],
 ['Date Book','date','M2 4h18v15H2z M2 8h18M6 2v4M16 2v4M8 8v11M14 8v11M2 13h18'],
 ['Controls','controls','M2 5h4m4 0h10M6 3h4v4H6zM2 11h11m4 0h3M13 9h4v4h-4zM2 17h6m4 0h8M8 15h4v4H8z'],
 ['Reading','article','M1 4h7l3 2 3-2h7v14h-7l-3 2-3-2H1zM11 6v14M3 8h5M3 11h5M14 8h5M14 11h5'],
 ['Prefs','themes-doc','M8 2h6v3l3 2 3-1 1 5-3 1-1 3 2 3-5 2-2-3h-2l-2 3-5-2 2-3-1-3-3-1 1-5 3 1 3-2zM8 9h6v5H8z']
]
const iconStyles=icons.map(([,id,d])=>{
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22 22" shape-rendering="crispEdges"><path fill="none" stroke="black" stroke-width="1.5" d="${d}"/></svg>`
  return `.palm .palm-icon-${id} { mask-image:url("data:image/svg+xml,${encodeURIComponent(svg)}") }`
}).join('\n')
const faces = ['Grid','Smooth','Calculator'].flatMap(variant=>(variant==='Calculator'?['Regular']:['Regular','Bold']).map((style,i)=>`@font-face {
  font-family:"palmOS.css ${variant}";
  font-weight:${i ? 700 : 400};
  font-style:normal;
  font-display:swap;
  src:url("data:font/woff2;base64,${read('type/'+(variant==='Grid'?'':variant)+style+'.woff2').toString('base64')}") format("woff2");
}`)).join('\n')
const css=['base','typography','layout','controls','organizer'].map(name=>read('src/'+name+'.css','utf8')).join('\n') +
  '/*! palmOS.css Grid, Smooth and Calculator | Copyright 2026 The palmOS.css Authors | SIL OFL 1.1, license embedded in each font */\n' + iconStyles + '\n' + faces + '\n'
const min=new CleanCSS({level:1}).minify(css)
if(min.errors.length)throw Error(min.errors.join())
for(const [name,content] of [['palmOS.css',css],['palmOS.min.css',min.styles]]){
  write('dist/'+name,content)
  copy('dist/'+name,'_site/'+name)
}
for(const file of ['demo.js','controls.js','github.js','organizer.js','device.svg','footer.css','preview.png'])copy('docs/'+file,'_site/'+file)
const displayStyle='font-size:clamp(2rem,6vw,5rem);font-weight:400;line-height:1.2'
const masks=apps.map(([,file])=>`.palm-app-icon[data-icon="${file}"] { --palm-mask:url(${file}-mono.svg) }`)
write('_site/site.css',read('docs/site.css','utf8')+`\n:is(#typography,#smooth) .palm-display{${displayStyle}}\n`+masks.join('\n')+'\n')
copy('LICENSE','_site/LICENSE')
copy('type/OFL.txt','_site/grid-license.txt')
// Only the images used by the documentation belong in the Pages artifact.
const variants=JSON.parse(read('icons/manifest.json','utf8'))
for(const [,file] of apps){
  copy('icons/svg/'+file+'.svg','_site/'+file+'.svg')
  const color=variants.find(icon=>icon.id===file)
  const mono=variants.find(icon=>icon.app===color.app && icon.resource===color.resource &&
    icon.number===color.number && icon.bits===1 && icon.width===32 && icon.height===22)
  if(!mono)throw Error('Missing monochrome icon for '+file)
  // Only ink pixels belong in the mask. Unlit pixels reveal the display.
  // Tour's 1-bit resource is a placeholder X. Retain the signpost and
  // shadow from its color artwork, with the same two display states.
  const tour=file==='quick-tour'
  const svg=read('icons/svg/'+(tour?file:mono.id)+'.svg','utf8')
    .replace(/<path fill="(#[a-f0-9]+)"[^>]*\/>/g,(path,fill)=>
      fill==='#000000'||(tour&&['#646464','#6498cc','#306498','#003098','#003064'].includes(fill))
        ?path.replace(fill,'#000000'):'')
  write('_site/'+file+'-mono.svg',svg)
}
const launcher=home()
const organizer=`<div class="palm-organizer">
  <div class="palm-panes">
    <section>
      <header class="palm-titlebar"><h3>Memo</h3></header>
      <ol class="palm-records">
        <li><a href="#market">Saturday market</a></li>
        <li><a href="#books">Books</a></li>
      </ol>
    </section>
    <section>
      <header class="palm-titlebar"><h3>Records</h3></header>
      <p id="market">Saturday market · basil, peaches, bread.</p>
      <p id="books">Books · collect the field guide.</p>
    </section>
  </div>
</div>`
const typeSample=`<article class="palm-prose">
  <p class="palm-display">Aa Gg Rr 08</p>
  <p class="palm-caption">Saturday, May 7 · 8:15 am</p>
  <p>The first ferry out of Portland was nearly empty. Jo found a seat by the window and spread the map across our knees. We had just enough time to trace the route before the fog closed in.</p>
  <p><strong>At the next stop, look for the red boathouse.</strong> Follow the path behind it to the café. If the tide is low, we can walk back along the beach.</p>
  <p>ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789 · £12.50 · €20 · ₹50</p>
  <p>Łódź · Žilina · İstanbul · Café</p>
</article>`
const examples=[
...controls,
['typography','palmOS.css Grid',typeSample,'Grid uses square corners. Look at the steps on the lowercase a and the inside corners of the 8.'],
['smooth','palmOS.css Smooth',typeSample,'Smooth rounds the same corners. Compare the enlarged letters above, then the regular and bold text at reading size.'],
['optical','Optical sizes',`<article class="palm-prose">
  <p data-palm-optical="small"><strong>Small</strong> · The ferry leaves at 8:15. Meet by the clock on the lower deck.</p>
  <p data-palm-optical="text"><strong>Text</strong> · The ferry leaves at 8:15. Meet by the clock on the lower deck.</p>
  <p data-palm-optical="display"><strong>Display</strong> · The ferry leaves at 8:15. Meet by the clock on the lower deck.</p>
</article>`,'Smooth changes stroke weight and spacing at a fixed font size.'],
['calculator','Calculator display',`<output class="palm-digits" aria-label="Total">8,192.75</output>`,'Seven-segment digits have a fixed width.'],
['symbols','Organizer symbols',`<p class="palm-symbols" aria-label="Organizer symbol samples">
  ☐ ☑ ☒ ✓ ✕ ✎ ⌂ ⌕ ⌫ ↵ ⇧ ⇩ ⇥ ↔<br>
  ◉ ○ ● ■ ★ ☆ ◆ ◇ ☰ ⋮ ⓘ ⚠ ⌚ ↻<br>
  √ ∞ ≠ ≤ ≥ ← → ↑ ↓ ◀ ▶ ▼ ▲
</p>`,'Give icon-only buttons an accessible name.'],
['organizer','List and detail',organizer,'At 44rem the panes sit side by side. Set data-view on palm-panes to list or editor to show one pane at narrower widths.'],
['todo','To Do List',`<div data-tasks>
  <header class="palm-titlebar"><h3>To Do</h3>
    <select aria-label="Task category" class="palm-category"><option>All</option><option>Personal</option><option>Business</option></select>
  </header>
  <div data-group="Personal"><label><input type="checkbox" checked>Buy stamps</label></div>
  <div data-group="Personal"><label><input type="checkbox">Mail the postcards</label></div>
  <div data-group="Business"><label><input type="checkbox">Review the print proofs</label></div>
</div>`],
['date','Date Book',`<div data-calendar>
  <header class="palm-titlebar"><h3>May 7</h3>
    <fieldset class="palm-segments" aria-label="Calendar view">
      <label><input type="radio" name="view" value="day" checked>Day</label>
      <label><input type="radio" name="view" value="week">Week</label>
    </fieldset>
  </header>
  <table aria-label="Appointments"><tbody>
    <tr><th scope="row">9:00</th><td>Studio visit</td></tr>
    <tr><th scope="row">11:30</th><td>Lunch with Jo</td></tr>
  </tbody></table>
  <table hidden aria-label="Week of May 4"><tbody>
    <tr><th scope="row">Mon 4</th><td>Call the printer</td></tr>
    <tr><th scope="row">Wed 6</th><td>Review proofs</td></tr>
    <tr><th scope="row">Thu 7</th><td>Studio visit<br>Lunch with Jo</td></tr>
    <tr><th scope="row">Sat 9</th><td>Farmers’ market</td></tr>
  </tbody></table>
</div>`],
['controls','Fields and commands',`<form>
<div class="palm-field">
  <label for="subject">Subject</label>
  <input id="subject" required maxlength="40" aria-describedby="subjectHelp" value="Trip notes">
  <small id="subjectHelp">Up to 40 characters</small>
</div>
<textarea aria-label="Notes" class="palm-ruled" rows="3">Bring the map.</textarea>
<footer class="palm-actions">
  <button type="reset">Reset</button><button disabled>Send</button>
</footer>
</form>`,'Use required for native validation or aria-invalid="true" with an error message. Use a submit button for the default command.'],
['menu','Menus and dialogs',`<header class="palm-titlebar">
  <details class="palm-menu"><summary>Options</summary>
    <div><a href="#themes-doc">Preferences</a></div>
  </details>
</header>
<div class="palm-actions">
  <button commandfor="about" command="show-modal">About…</button>
</div>
<dialog id="about" aria-labelledby="about-title">
  <header id="about-title">About</header>
  <form method="dialog"><p>palmOS.css 1.8</p><button>OK</button></form>
</dialog>`,'For browsers without commandfor, use showModal() and restore focus on close.'],
['ledger','Expense report',`<header class="palm-titlebar"><h3>Expenses</h3></header>
<table aria-label="Travel expenses">
  <thead><tr><th scope="col">Item</th><th scope="col" class="palm-number">USD</th></tr></thead>
  <tbody>
    <tr><td>Train ticket</td><td class="palm-number">42.00</td></tr>
    <tr><td>Lunch</td><td class="palm-number">8.75</td></tr>
  </tbody>
  <tfoot><tr><th scope="row">Total</th><td class="palm-number"><strong>50.75</strong></td></tr></tfoot>
</table>
<footer class="palm-status"><span>2 receipts</span><time datetime="2026-05-07">May 7</time></footer>`],
['article','Reading view',`<article class="palm-prose">
  <h3 class="palm-heading">Along the salt marsh</h3>
  <p class="palm-caption">Field notes · May 7</p>
  <p>At the bend in the trail, a pair of herons lifted out of the reeds. Their feet skimmed the water for a few yards before they cleared the bank. In the stillness that followed, we could hear the tide moving under the boards.</p>
  <p>The trail ends at an old gate. Someone had tucked a handwritten note between the slats, just high enough to stay dry.</p>
  <blockquote>Follow the tide back to the footbridge.</blockquote>
  <h4 class="palm-subhead">For next time</h4>
  <ul><li>Check the tide chart.</li><li>Bring binoculars.</li></ul>
  <a href="#launcher">Back to applications</a>
</article>`]]
const order=['todo','date','controls','menu','pickers','repeat','preferences','connection','categories','scrolling','messages','reminders','no-results','organizer','ledger','article','typography','smooth','optical','calculator','symbols']
examples.sort((a,b)=>order.indexOf(a[0])-order.indexOf(b[0]))
const source=s=>'<div class="source"><pre><code>'+s.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</code></pre></div>'
const wrap=(s,attrs='')=>'<div class="palm"'+attrs+'>\n'+s+'\n</div>'
let html=read('docs/index.html','utf8')
const typeIds=new Set(['typography','smooth','optical','calculator','symbols'])
const componentExamples=examples.filter(([id])=>!typeIds.has(id))
const typeExamples=examples.filter(([id])=>typeIds.has(id))
const treeLinks=items=>items.map(([id,title])=>'<li><a href="#'+id+'">'+title+'</a></li>').join('\n')
// Keep the copyable examples standalone while the page loads external styles.
const specimens=items=>items.map(([id,title,markup,note])=>{
  const attrs=['smooth','optical'].includes(id)?' data-palm-font="smooth"':''
  const snippet=markup===typeSample?markup.replace('class="palm-display"',`class="palm-display" style="${displayStyle}"`):markup
  return `<section class="example" id="${id}"><h3>${title}</h3><div class="palm specimen"${attrs}>${markup}</div><details><summary>View HTML</summary>${source(wrap(snippet,attrs))}</details>${note?'<p>'+note+'</p>':''}</section>`
}).join('')
const parts={
githubLink,projectFooter:projectFooter("docs"),
npmInstall:source('npm install palmos.css'),
npmImport:source('import "palmos.css/dist/palmOS.css"'),
cdn:source('<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/johnnywon/palmOS.css@v1.8.0/dist/palmOS.min.css">'),
menus,pad,launcher,colorLauncher:launcher.replace('aria-label="Applications"','aria-label="Tungsten applications"'),launcherCode:source(wrap(launcher.replace(/data-icon="([\w-]+)"/g,'style="--palm-mask:url($1-mono.svg)"').replaceAll('src="','src="https://johnnywon.github.io/palmOS.css/').replaceAll('url(','url(https://johnnywon.github.io/palmOS.css/'))),organizer,install:source('<link rel="stylesheet" href="palmOS.css">\n'+wrap('<label><input type="checkbox"> Pick up film</label>')),
custom:source('.palm {\n  --palm-paper: #c7d0ae;\n  --palm-ink: #192219;\n  --palm-accent: var(--palm-ink);\n  --palm-rule: #717c60;\n  --palm-font: "palmOS.css Grid", Geneva, Arial, sans-serif;\n  --palm-size: 1.125rem;\n  --palm-leading: 1.5em;\n  --palm-measure: 60ch;\n  --palm-gap: .5rem;\n}'),
links:treeLinks(componentExamples),typeLinks:treeLinks(typeExamples),
examples:specimens(componentExamples),typeExamples:specimens(typeExamples)}
for(const [key,value] of Object.entries(parts))html=html.replace('<!--'+key+'-->',value)
const preview=read('docs/specimen.html','utf8').trim()
html=html.replace('<!--preview-->',preview).replace('<!--recipe-->',source(wrap(preview)))
// Keep the page and its styles/scripts in sync across cached Pages releases.
function versioned(file,dir=''){
  return file+'?v='+createHash('sha256').update(read('_site/'+dir+file)).digest('hex').slice(0,12)
}
function versionAssets(markup,dir=''){
  const analytics='<script defer src="https://stats.arcgnomon.com/script.js" data-website-id="15cb5adf-98cc-4142-b913-d62a8c6c66db" data-domains="johnnywon.github.io" data-exclude-search="true" data-exclude-hash="true"></script>'
  const production=process.env.PAGES_ANALYTICS==='true'
  const policy=[
    "default-src 'none'", "base-uri 'none'", "form-action 'none'",
    production ? "script-src https://johnnywon.github.io/palmOS.css/ https://stats.arcgnomon.com/script.js" : "script-src 'self'",
    "style-src 'self'", "img-src 'self' data:", "font-src 'self' data:",
    "connect-src https://api.github.com/repos/johnnywon/palmOS.css"+(production?' https://stats.arcgnomon.com/api/send':'')
  ].join('; ')
  markup=markup.replace('<meta charset="utf-8">',`$&\n<meta http-equiv="Content-Security-Policy" content="${policy}">`)
  if(production)markup=markup.replace('</head>',analytics+'\n</head>')
  return markup.replace(/(<(?:link|script) [^>]*?)(href|src)="([\w.-]+\.(?:css|js))"/g,(_,tag,attr,file)=>{
    return tag+attr+'="'+versioned(file,dir)+'"'
  })
}
write('_site/index.html',versionAssets(html))

// Keep the Duo self-contained under its own Pages route.
mkdirSync('_site/duo',{recursive:true})
for(const file of ['duo.css','hinge.js','LICENSE-duo.txt','preview.png']){
  copy('duo/'+file,'_site/duo/'+file)
}
for(const file of ['palmOS.css','controls.js','github.js','footer.css','device.svg',...apps.flatMap(([,id])=>[id+'.svg',id+'-mono.svg'])]){
  copy('_site/'+file,'_site/duo/'+file)
}
write('_site/duo/duo.js',read('duo/duo.js','utf8').replace('./hinge.js','./'+versioned('hinge.js','duo/')))
write('_site/duo/index.html',versionAssets(read('duo/index.html','utf8')
  .replace('<!--githubLink-->',githubLink)
  .replace('<!--palm-->',launcher)
  .replace('<!--projectFooter-->',projectFooter('duo')),'duo/'))
