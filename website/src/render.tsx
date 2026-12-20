import { renderToString } from 'react-dom/server'
import { cpSync, readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs'
import { dirname } from 'node:path'
import App from './App'
import reviews from './reviews.json'
import { missing, type Site, type Page, type Brand } from './types'
const template = readFileSync('.client/index.html', 'utf8')
const asset = (ext: string) =>
  '.client/assets/' + readdirSync('.client/assets').find((f) => f.endsWith(ext))
const embed = (file: string, mime: string) =>
  'data:' + mime + ';base64,' + readFileSync(file).toString('base64')
const css = readFileSync(asset('.css'), 'utf8')
const js = readFileSync(asset('.js'), 'utf8').replaceAll('</script', '<\\/script')
const escape = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const json = (obj: unknown) => JSON.stringify(obj).replaceAll('<', '\\u003c')
const license = ['dm-sans', 'source-serif-4']
  .map((n) => readFileSync('public/fonts/' + n + '-LICENSE.txt', 'utf8'))
  .join('\n')
const reviewPhotos = Object.fromEntries(
  reviews.map(({ photo }) => [photo, embed('public' + photo, 'image/jpeg')]),
)
const target = 'dist/'
rmSync(target, { recursive: true, force: true })
mkdirSync('previews', { recursive: true })
for (const key of readdirSync('sites').filter((n) => !n.startsWith('.'))) {
  const base = 'sites/' + key + '/'
  const b: Brand = JSON.parse(readFileSync(base + 'brand.json', 'utf8'))
  const domain = 'https://' + b.domain
  const pages: Record<string, Page> = JSON.parse(readFileSync(base + 'pages.json', 'utf8'))
  const site: Site = { brand: b, pages, mark: '/mark.svg' }
  const root = target + b.domain
  mkdirSync(root, { recursive: true })
  for (const dir of ['fonts', 'assets', 'reviews'])
    cpSync('.client/' + dir, root + '/' + dir, { recursive: true })
  const portrait = key !== 'lift'
  if (portrait) cpSync(base + 'owner.webp', root + '/owner.webp')
  for (const file of ['mark.svg', 'hero.webp']) cpSync(base + file, root + '/' + file)
  const summaries = Object.fromEntries(
    Object.entries(pages).map(([k, p]) => [k, { ...p, body: undefined }]),
  )
  const routes = Object.keys(pages)
  const redirects = []
  const data = (obj: Site) => '<script type="application/json" id="site">' + json(obj) + '</script>'
  for (const [path, page] of Object.entries({ ...pages, '/404.html': missing })) {
    const { title, description } = page
    const name = title + ' | ' + b.name
    const url = domain + path
    const org = {
      '@type': 'Organization',
      name: b.name,
      url: domain + '/',
      email: b.email || undefined,
      address: b.address || undefined,
    }
    const article = page.kind === 'post'
    const schema = {
      '@context': 'https://schema.org',
      '@type': article ? 'Article' : 'WebPage',
      url,
      name: title,
      description,
      publisher: org,
      ...(article ? { headline: title, datePublished: page.date } : {}),
    }
    const head = [
      '<title>' + escape(name) + '</title>',
      '<meta name="description" content="' + escape(description) + '"/>',
      page !== missing ? '<link rel="canonical" href="' + url + '"/>' : '',
      (path === b.apply && !['equipment', 'flexi'].includes(key)) || page === missing
        ? '<meta name="robots" content="noindex,follow"/>'
        : '',
      ...Object.entries({
        title: name,
        description,
        url,
        type: article ? 'article' : 'website',
        image: domain + '/hero.webp',
        site_name: b.name,
      }).map(([k, v]) => '<meta property="og:' + k + '" content="' + escape(v) + '"/>'),
      '<meta name="twitter:card" content="summary_large_image"/>',
      '<script type="application/ld+json">' + json(schema) + '</script>',
    ].join('\n')
    const payload = { ...site, pages: { ...summaries, [path]: page } }
    const markup = renderToString(<App site={site} path={path} />)
    const out = template
      .replace(
        '<title>Business Funding</title>',
        () =>
          head +
          '<style>:root{--skyline:url(/hero.webp)' +
          (portrait ? ';--owner:url(/owner.webp)' : '') +
          '}</style>',
      )
      .replace('<html lang="en">', '<html lang="en" data-brand="' + key + '">')
      .replace(
        '<div id="root"></div>',
        () => data(payload) + '<div id="root" data-path="' + path + '">' + markup + '</div>',
      )
    const file = root + path + (path.endsWith('/') ? 'index.html' : '')
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, out)
    if (path.endsWith('/')) redirects.push(path + 'index.html ' + path + ' 301')
  }
  if (key === 'dream') redirects.push('/author/admin/ /blog/ 301')
  if (key === 'flexi' || key === 'equipment') {
    const suffix = key === 'equipment' ? '/' : ''
    redirects.push(
      '/privacy' + suffix + ' /privacy-policy/ 301',
      '/terms' + suffix + ' /terms-of-service/ 301',
    )
  }
  if (key === 'flexi')
    redirects.push(
      '/cart /apply-now/ 301',
      '/search /services/ 301',
      '/search/ /services/ 301',
      '/apply /apply-now/ 301',
    )
  writeFileSync(root + '/_redirects', redirects.join('\n') + '\n')
  writeFileSync(
    root + '/_headers',
    '/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: SAMEORIGIN\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n',
  )
  writeFileSync(
    root + '/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      routes
        .filter((r) => r !== b.apply || key === 'equipment' || key === 'flexi')
        .map((r) => '  <url><loc>' + domain + r + '</loc></url>')
        .join('\n') +
      '\n</urlset>\n',
  )
  writeFileSync(root + '/robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + domain + '/sitemap.xml\n')
  const offline = { ...site, reviewPhotos, mark: embed(base + 'mark.svg', 'image/svg+xml') }
  const styles = css.replace(
    /url\((\/[^)]+)\)/g,
    (_, p) => 'url(' + embed(root + p, p.endsWith('woff2') ? 'font/woff2' : 'image/webp') + ')',
  )
  const demo =
    '<!doctype html><html lang="en" data-brand="' +
    key +
    '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' +
    b.name +
    '</title><link rel="icon" href="' +
    offline.mark +
    '"><style>:root{--skyline:url(' +
    embed(base + 'hero.webp', 'image/webp') +
    ')' +
    (portrait ? ';--owner:url(' + embed(base + 'owner.webp', 'image/webp') + ')' : '') +
    '}' +
    styles +
    '</style></head><body>' +
    data(offline) +
    '<div id="root">' +
    renderToString(<App site={offline} path="/" />) +
    '</div><script type="module">' +
    js +
    '</script><template>' +
    license +
    '</template></body></html>'
  writeFileSync('previews/' + b.domain + '.html', demo)
  console.log(b.domain, routes.length, 'routes')
}
