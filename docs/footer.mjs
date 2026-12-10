const site = 'https://johnnywon.github.io/palmOS.css/'
const duo = site + 'duo/'

export function projectFooter(page) {
  const onDuo = page === 'duo'
  const title = onDuo ? 'Build your own Palm OS interface' : 'What if Palm OS came back?'
  const description = onDuo
    ? 'The Duo uses palmOS.css. Start with plain HTML and one stylesheet.'
    : 'Try 18 Palm OS apps on a folding phone. Open it for two screens or fold it shut to write.'
  return `<div class="project-footer">
    <aside class="project-invite" aria-label="Explore more">
      <div><strong>${title}</strong><p>${description}</p></div>
      <a href="${onDuo ? site + '#start' : duo}">${onDuo ? 'Explore the design system' : 'Try iPhone Duo'} <span aria-hidden="true">→</span></a>
    </aside>
    <div class="project-links">
      <nav aria-label="Projects">
        <a href="${site}"${onDuo ? '' : ' aria-current="page"'}>Design System</a>
        <a href="${duo}"${onDuo ? ' aria-current="page"' : ''}>iPhone Duo</a>
      </nav>
      <nav aria-label="Creator">
        <span>Made by <a href="https://johnnywon.com/">@johnnywon</a></span>
        <a href="https://github.com/johnnywon">GitHub</a>
        <a href="https://twitter.com/johnnywon">Twitter</a>
      </nav>
    </div>
    <div class="project-legal">
      <span>palmOS.css is an independent project, unaffiliated with Palm.</span>
      <a href="${site}LICENSE">MIT license</a>
    </div>
  </div>`
}
