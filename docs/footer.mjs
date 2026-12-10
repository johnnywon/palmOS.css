import {readFileSync} from 'node:fs'
const githubMark=readFileSync(new URL('./github.svg', import.meta.url),'utf8')
const site = 'https://johnnywon.github.io/palmOS.css/'
const duo = site + 'duo/'

export const githubStar = `<a class="github-star" href="https://github.com/johnnywon/palmOS.css" aria-label="Star palmOS.css on GitHub" data-umami-event="github-star-link">
  ${githubMark}Star<span class="star-count" hidden></span>
</a>
<script>
if (location.hostname === 'johnnywon.github.io') {
  const count = document.querySelector('.star-count')
  fetch('https://api.github.com/repos/johnnywon/palmOS.css', {referrerPolicy:'no-referrer'})
    .then(response => response.ok ? response.json() : null)
    .then(repo => {
      if (!repo?.stargazers_count) return
      count.textContent = new Intl.NumberFormat('en', {notation:'compact'}).format(repo.stargazers_count)
      count.hidden = false
    }).catch(() => {}) // The link works even when GitHub rate-limits the count.
}
</script>`

export function projectFooter(page) {
  const onDuo = page === 'duo'
  return `<div class="project-footer">
    <div class="project-links">
      <nav aria-label="Projects">
        <a href="${onDuo ? site + '#start' : site}"${onDuo ? '' : ' aria-current="page"'}>palmOS.css docs</a>
        <a href="${duo}"${onDuo ? ' aria-current="page"' : ''}>iPhone Duo demo</a>
      </nav>
      <nav aria-label="Creator">
        <span>Made by <a href="https://johnnywon.com/">@johnnywon</a></span>
        <a href="https://github.com/johnnywon">GitHub</a>
        <a href="https://twitter.com/johnnywon">Twitter</a>
      </nav>
    </div>
    <div class="project-legal">
      <span>Independent project. Unaffiliated with Palm.</span>
      <a href="${site}LICENSE">MIT license</a>
    </div>${onDuo ? `
    <div class="skin-credit">Interactive concept with a CSS 3D skin adapted from <a href="https://github.com/doan-labs/duo">Doan Labs’ Duo</a>.</div>` : ''}
  </div>`
}
