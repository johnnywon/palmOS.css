const site = 'https://johnnywon.github.io/palmOS.css/'
const duo = site + 'duo/'

export const githubStar = `<a class="github-star" href="https://github.com/johnnywon/palmOS.css" aria-label="Star palmOS.css on GitHub" data-umami-event="github-star-link">
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
    <path d="m12 2 3.1 6.4 7 1-5.1 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5.1-5 7-1Z"/>
  </svg><span>Star on GitHub</span>
</a>`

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
