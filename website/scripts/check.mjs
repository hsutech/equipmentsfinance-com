import { readFileSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const reviews = JSON.parse(readFileSync('src/reviews.json', 'utf8'))
const values = [
  '0:10000',
  '10000:20000',
  '20000:50000',
  '50000:100000',
  '100000:150000',
  '150000:300000',
  '300000+',
]
const expected = values.map(
  (amount) =>
    'https://path.wiselending.io/business-loan-w-lfr/?v=0000&aid=182&sub1=18207&business_loan_amount=' +
    amount,
)
for (const key of readdirSync('sites').filter((n) => !n.startsWith('.'))) {
  const b = JSON.parse(readFileSync('sites/' + key + '/brand.json'))
  for (const { photo } of reviews) {
    assert.deepEqual(readFileSync('dist/' + b.domain + photo), readFileSync('public' + photo))
  }
  const paths = Object.keys(JSON.parse(readFileSync('sites/' + key + '/pages.json')))
  const files = Object.fromEntries(
    paths.map((p) => [
      p,
      readFileSync('dist/' + b.domain + p + (p.endsWith('/') ? 'index.html' : ''), 'utf8'),
    ]),
  )
  for (const [path, html] of Object.entries(files)) {
    const name = b.domain + path
    assert.equal(html.match(/<h1[ >]/g)?.length, 1, name)
    assert(html.includes('rel="canonical" href="https://' + name + '"'), name)
    assert(!/<form|G-LZTTDL9DHD/.test(html), name)
    const links = Array.from(html.matchAll(/<a [^>]*href="([^"]+)"/g), (m) =>
      m[1].replaceAll('&amp;', '&'),
    )
    for (const link of links.filter((s) => /^[#/]/.test(s))) {
      const [to, anchor] = link.split('#')
      const dest = files[to || path]
      assert(dest, name + ' → ' + link)
      if (anchor) assert(dest.includes('id="' + anchor + '"'), name + ' → ' + link)
    }
    assert(
      !/tel:|wise\s*lending|telephone|disclaimer/i.test(
        html.replace(/<script[^>]*>[\s\S]*?<\/script>|href="https:\/\/[^"]+"/gi, ''),
      ),
      name,
    )
    if (path === '/' || path === b.apply) {
      assert.equal(html.match(/class="reviewTop"/g)?.length, 3, name)
      assert.deepEqual(
        Array.from(html.matchAll(/<img class="reviewPhoto" src="([^"]+)"/g), (m) => m[1]),
        reviews.map((r) => r.photo),
        name,
      )
      assert(links.includes('https://wiselending.io/'), name)
      assert.deepEqual(
        links.filter((s) => s.includes('business_loan_amount=')),
        path === '/' ? values.map((v) => b.homepageFundingUrl + '&business_loan_amount=' + v) : expected,
        name,
      )
    }
  }
  console.log(b.domain, paths.length, 'pages OK')
}
