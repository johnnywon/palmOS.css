const dialog=(id,title,content,actions='<button>OK</button>')=>`<dialog id="${id}" aria-labelledby="${id}-title" class="palm-picker${id==="alarm-panel"?" palm-reminder":""}">
  <header id="${id}-title">${title}</header>
  <form method="dialog">
    ${content}
    <div class="palm-actions">${actions}</div>
  </form>
</dialog>`
const arrow=(name,char)=>`<button type="button" class="palm-arrow" aria-label="${name}">${char}</button>`
const alert=(symbol,text,warning=false)=>`<div class="palm-alert"><span class="palm-badge${warning?' palm-warning':''}" aria-hidden="true">${symbol}</span><p>${text}</p></div>`
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const tabs=['None','Day','Week','Month','Year']
export const controls=[
['pickers','Set Date &amp; Set Time',`<header class="palm-titlebar"><h3>Preferences</h3><span>Date &amp; Time</span></header>
<div class="palm-actions"><strong>Set Date:</strong> <button class="palm-trigger" data-open="set-date">12/10/26</button></div>
<div class="palm-actions"><strong>Set Time:</strong> <button class="palm-trigger" data-open="set-time">12:36 pm</button></div>
${dialog('set-date','Set Date',`<div class="palm-year">${arrow('Previous year','◀')}<strong aria-live="polite">2026</strong>${arrow('Next year','▶')}</div>
    <div class="palm-months">${months.map(m=>'<button type="button">'+m+'</button>').join('')}</div>
    <div class="palm-days"></div>`,'<button>Cancel</button><button value="today">Today</button>')}
${dialog('set-time','Set Time',`<div class="palm-clock">
      <button type="button" data-hour aria-label="Hour" aria-pressed="true">12</button> :
      <button type="button" aria-label="Tens of minutes" aria-pressed="false">3</button>
      <button type="button" aria-label="Minutes" aria-pressed="false">6</button>
      <div>${arrow('Increase','▲')}<br>${arrow('Decrease','▼')}</div>
      <div class="palm-segments"><label><input type="radio" name="period" value="am">AM</label><label><input type="radio" name="period" value="pm" checked>PM</label></div>
    </div>`,'<button value="save">OK</button><button>Cancel</button>')}`,
'Choose a day to commit it. In Set Time, select a digit and use the arrows. Changes stay in this example.'],
['repeat','Change Repeat',`<div class="palm-tabs" role="tablist" aria-label="Repeat">
  ${tabs.map(t=>'<button id="repeat-'+t+'" role="tab" aria-controls="schedule" aria-selected="'+(t==='Week')+'" tabindex="'+(t==='Week'?0:-1)+'">'+t+'</button>').join('\n  ')}
</div>
<div role="tabpanel" id="schedule" tabindex="0" aria-labelledby="repeat-Week">Every week on Thursday</div>`,
'The Date Book repeat selector uses a shared outline. Use Left and Right to switch views.'],
['preferences','General preferences',`<header class="palm-titlebar"><h3>Preferences</h3><span>General</span></header>
<label>Stay on in Cradle: <input type="checkbox" checked></label>
<fieldset><legend>System Sound</legend>
  <label><input type="radio" name="volume" checked>High</label>
  <label><input type="radio" name="volume">Low</label>
  <label><input type="radio" name="volume">Off</label>
</fieldset>
<label for="brightness">Brightness</label>
<input type="range" id="brightness" value="70">
<label for="contrast">Contrast</label>
<input type="range" id="contrast" value="40">`,'Native inputs. The sliders illustrate display settings and leave your screen unchanged.'],
['connection','HotSync progress',`<div data-sync>
  <header class="palm-titlebar"><h3>HotSync</h3></header>
  <p role="status">Ready to sync using Cradle/Cable.</p>
  <div class="palm-steps" aria-hidden="true"><span>⇧</span><span>⇄</span><span>⇩</span></div>
  <progress aria-label="Sync progress" max="3" value="0"></progress>
  <div class="palm-actions"><button>HotSync</button></div>
</div>`,'A local simulation with three connection stages. No data leaves the page.'],
['categories','Expandable categories',`<div class="palm-tree">
  <details open><summary>Personal</summary>
    <details><summary>Errands</summary><p>Pick up film</p><p>Return books</p></details>
    <details><summary>Travel</summary><p>Train tickets</p></details>
  </details>
  <details><summary>Business</summary><p>Studio visit</p></details>
</div>`,'A web extension of Palm categories using nested details and summary.'],
['scrolling','Memo scrollbar',`<header class="palm-titlebar"><h3>Memo</h3><span>Personal</span></header>
<div class="palm-scroll">
  <div tabindex="0" role="region" aria-label="Packing list">
    <strong>Weekend packing list</strong>
    ${'Camera|Film|Tripod|Field guide|Notebook|Pencils|Binoculars|Map|Compass|Water bottle|Rain jacket|Lunch|Sunglasses|Hat|Sunscreen|Train tickets|House keys'.split('|').map(t=>'<p>'+t+'</p>').join('\n    ')}
  </div>
  <div class="palm-rail" hidden>${arrow('Scroll up','▲')}<div class="palm-track"><span></span></div>${arrow('Scroll down','▼')}</div>
</div>`,'Scroll with touch, a wheel, the keyboard or the arrows. The native scrollbar remains available without the demo script.'],
['messages','Alerts &amp; Tips',`<div class="palm-actions">
  <button data-open="category-alert">Warning</button>
  <button data-open="discard-alert">Confirm</button>
  <button data-open="about-alert">Info</button>
  <button data-open="sync-tips" class="palm-badge" aria-label="HotSync tips">i</button>
</div>
${dialog('category-alert','Category Name',alert('×','Personal already exists. Choose another category name.',true))}
${dialog('discard-alert','Discard Changes',alert('?','Discard changes to this sample memo?'),'<button value="discard">Discard</button><button autofocus>Cancel</button>')}
${dialog('about-alert','Information',alert('i','Your memos are up to date.'))}
${dialog('sync-tips','Tips','<strong>To try a local connection</strong><ol><li>Open the HotSync example.</li><li>Press HotSync to start.</li><li>Press Cancel to stop the transfer.</li></ol>','<button>Done</button>')}`,'Palm used a dedicated Tips dialog for contextual help. Select the small i to read Tips. Escape closes the dialog.'],
['reminders','Alarm reminder',`<button data-open="alarm-panel">Show alarm</button>
${dialog('alarm-panel','<span>12:45 pm</span> Reminder','<div class="palm-alert"><span class="palm-alarm" aria-hidden="true"></span><div>Thursday, 12/10/26<br>12:50 pm – 1:50 pm<p>Library</p></div></div>','<button value="done">OK</button><button value="snooze">Snooze</button><button value="event">Go To</button>')}
<p role="status"></p>
<div hidden tabindex="-1"><header class="palm-titlebar"><h3>Dec 10, 26</h3><span>Thursday</span></header>
  <p>12:45 pm · Studio visit</p>
  <p><strong>12:50 pm · Library</strong></p>
  <p>1:50 pm · End</p>
</div>`,'Preview a reminder. Snooze runs for five seconds in this demo.'],
['no-results','Empty search',`<header class="palm-titlebar"><h3>Find</h3></header>
<div class="palm-empty">
  <strong>No matches for “lagoon”</strong>
  <p class="palm-divider">Addresses</p>
  <p class="palm-divider">Memos</p>
  <p class="palm-divider">To Do Items</p>
  <p>Try a shorter word or check the spelling.</p>
</div>`]
]
