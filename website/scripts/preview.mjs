import { preview } from 'vite'
import { readdirSync } from 'node:fs'
const domain = process.argv[2] || 'dreamcapitalny.com'
if (!readdirSync('dist').includes(domain)) throw new Error('Unknown site ' + domain)
const server = await preview({
  appType: 'mpa',
  build: { outDir: 'dist/' + domain },
  preview: { host: '127.0.0.1' },
})
server.printUrls()
