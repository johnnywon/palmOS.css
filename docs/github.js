if (location.hostname === 'johnnywon.github.io') {
  const count = document.querySelector('.star-count')
  fetch('https://api.github.com/repos/johnnywon/palmOS.css', {referrerPolicy:'no-referrer'})
    .then(response => response.ok ? response.json() : null)
    .then(repo => {
      if (!repo?.stargazers_count) return
      count.textContent = '★ ' + new Intl.NumberFormat('en', {notation:'compact'}).format(repo.stargazers_count)
      count.hidden = false
    }).catch(() => {}) // The link works even when GitHub rate-limits the count.
}
