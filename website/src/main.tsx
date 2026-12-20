import { hydrateRoot, createRoot } from 'react-dom/client'
import App from './App'
import type { Site } from './types'
import './style.css'
const site: Site = JSON.parse(document.getElementById('site')!.textContent!)
const root = document.getElementById('root')!
if (root.dataset.path) {
  hydrateRoot(root, <App site={site} path={root.dataset.path} />)
} else {
  const app = createRoot(root)
  const path = () => location.hash.slice(1).split('#')[0] || '/'
  function render() {
    const route = path()
    document.title = (site.pages[route]?.title || 'Page not found') + ' | ' + site.brand.name
    app.render(<App key={route} site={site} path={route} />)
    requestAnimationFrame(() => {
      const id = location.hash.slice(1).split('#')[1]
      if (id) document.getElementById(id)?.scrollIntoView()
      else window.scrollTo({ top: 0, behavior: 'instant' })
    })
  }
  window.addEventListener('hashchange', render)
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest('a')?.getAttribute('href')
    if (!a || !/^[#/]/.test(a)) return
    e.preventDefault()
    const url = '#' + (a.startsWith('#') ? path() : '') + a
    if (location.hash === url) render()
    else location.hash = url
  })
  render()
}
