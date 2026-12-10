const site = 'https://johnnywon.github.io/palmOS.css/'
const duo = site + 'duo/'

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
