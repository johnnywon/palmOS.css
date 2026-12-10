export const apps=[
 ['Address','address','Personal'],['Calc','calc','Main'],['Card Info','card-info','System'],
 ['Date Book','date-book','Main','date'],['HotSync','hotsync','System','connection'],['Keyboard','keyboard','System'],
 ['Memo Pad','memo-pad','Main','memo'],['Mobile','mobile','Personal'],['Note Pad','note-pad','Main'],
 ['Prefs','prefs','System','preferences'],['Quick Tour','quick-tour','System'],['Services','services','System'],
 ['SMS','sms','Personal'],['To Do List','to-do-list','Main','todo'],['VersaMail','versamail','Personal'],
 ['WAP','wap','Personal'],['Welcome','welcome','System','intro'],['World Clock','world-clock','Main']
]
const glyphs={
 home:'M3 12 12 3l9 9h-3v9h-5v-6h-2v6H6v-9Z',
 menu:'M4 4h16v3H4zM4 9h8v2H4zM4 13h8v2H4zM4 17h8v2H4zM15 9h4v6h3l-5 6-5-6h3z',
 calc:'M4 6h7v2H4zM6.5 3.5h2v7h-2zM14 6h6v2h-6zM4 14l1.5-1.5L8 15l2.5-2.5L12 14l-2.5 2.5L12 19l-1.5 1.5L8 18l-2.5 2.5L4 19l2.5-2.5zM14 14h6v2h-6zM14 18h6v2h-6z',
 find:'M15 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14m0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10M9 13l2 2-7 7-2-2Z'
}
const padKey=(key,name)=>`<button type="button" data-pad="${key}" aria-label="${name}"><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="${glyphs[key]}"/></svg></button>`
export const pad=`<div class="palm-silk">
  ${padKey('home','Home')}
  <div class="palm-writing">
    <canvas width="720" height="324" aria-label="Scratch area. Draw with a finger, mouse or stylus."></canvas>
    <button type="button" data-pad="abc" aria-label="Letter keyboard">abc</button>
    <button type="button" data-pad="123" aria-label="Number keyboard">123</button>
  </div>
  ${padKey('calc','Calculator')}
  ${padKey('menu','Menu')}
  ${padKey('find','Find')}
</div>`
export function launcher(){
 return `<div class="palm-device">
  <header class="palm-titlebar">
    <button type="button" data-pad="menu" aria-label="Applications menu"><time>12:00 pm</time></button>
    <span class="palm-battery" aria-hidden="true"></span>
    <select class="palm-category" aria-label="Application category"><option>All</option><option>Main</option><option>Personal</option><option>System</option></select>
  </header>
  <div class="palm-scroll">
    <nav class="palm-launcher" aria-label="Applications">
${apps.map(([name,file,category,id])=>{
 const tag=id?'a':'button'
 return '      <'+tag+' '+(id?'href="#'+id+'"':'type="button" data-pad="'+file+'"')+' data-group="'+category+'"><span class="palm-app-icon" style="--palm-mask:url('+file+'-mono.svg)"><img alt="" src="'+file+'.svg" width="64" height="44"></span>'+name+'</'+tag+'>'
}).join('\n')}
    </nav>
    <div class="palm-rail" hidden><button class="palm-arrow" aria-label="Previous applications">▲</button><div class="palm-track"><span></span></div><button class="palm-arrow" aria-label="More applications">▼</button></div>
  </div>
  ${pad}
</div>`
}
export const menus=`<nav class="palm-menubar" aria-label="Memo commands">
  <details><summary>Record</summary>
    <div>
      <button id="newMenu">New Memo<kbd>／N</kbd></button>
      <button id="removeMenu">Delete Memo…<kbd>／D</kbd></button>
      <button id="beamMemo" class="palm-separator">Beam Memo<kbd>／B</kbd></button>
      <button id="sendMemo">Send Memo</button>
    </div>
  </details>
  <details><summary>Edit</summary>
    <div>
      <button data-edit="undo">Undo<kbd>／U</kbd></button>
      <button data-edit="cut">Cut<kbd>／X</kbd></button>
      <button data-edit="copy">Copy<kbd>／C</kbd></button>
      <button data-edit="paste">Paste<kbd>／P</kbd></button>
      <button data-edit="select">Select All<kbd>／S</kbd></button>
      <button data-pad="abc" class="palm-separator">Keyboard<kbd>／K</kbd></button>
      <button data-pad="help">Graffiti Help<kbd>／G</kbd></button>
    </div>
  </details>
  <details><summary>Options</summary>
    <div>
      <button id="resetFilter">Show All</button>
      <button data-pad="find">Find…</button>
      <button id="toggleWriting">Hide Writing Area</button>
      <button data-pad="clear">Clear Writing Area</button>
      <button data-pad="home" class="palm-separator">Applications</button>
    </div>
  </details>
</nav>`
