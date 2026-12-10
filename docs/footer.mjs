import {readFileSync} from 'node:fs'
const githubMark=readFileSync(new URL('./github.svg', import.meta.url),'utf8')
const site = 'https://johnnywon.github.io/palmOS.css/'
const duo = site + 'duo/'

const repo = 'https://github.com/johnnywon/palmOS.css'
export const githubLink = `<a class="github-repo" href="${repo}" aria-label="GitHub repository for palmOS.css" data-umami-event="github-repo-link">
  ${githubMark}GitHub<span aria-hidden="true">↗</span><span class="star-count" hidden></span>
</a>`

export function projectFooter(page) {
  const onDuo = page === 'duo'
  return `<div class="project-footer">
    <div class="project-links">
      <nav aria-label="Projects">
        <a href="${onDuo ? site + '#start' : site}"${onDuo ? '' : ' aria-current="page"'}>Docs</a>
        <a href="${duo}"${onDuo ? ' aria-current="page"' : ''}>iPhone Duo</a>
        <a href="${repo}" data-umami-event="source-code">Source code</a>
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
