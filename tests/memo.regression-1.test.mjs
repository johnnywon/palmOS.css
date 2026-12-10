// Regression: ISSUE-001 — Forward opened a different memo after Back.
// Found by /qa on 2026-12-10
// Report: .gstack/qa-reports/run-20261210T183500Z/qa-report-palmOS-2026-12-10.md
import assert from 'node:assert/strict'
export async function checkMemoHistory(p){
  await p.click('#create')
  await p.fill('#note','Draft for a field trip')
  await p.goBack({waitUntil:'commit'})
  await p.waitForSelector('#panes[data-view=list]')
  await p.goForward({waitUntil:'commit'})
  await p.waitForSelector('#panes[data-view=editor]')
  assert.equal(await p.inputValue('#note'),'Draft for a field trip')
  await p.click('#cancel')
  await p.waitForFunction(()=>!history.state?.memo)
}
