import { cpSync, rmSync, statSync } from 'node:fs'

const site = 'website/dist/equipmentsfinance.com'
if (!statSync(site + '/index.html').isFile()) throw new Error('Missing homepage')
rmSync('dist', { recursive: true, force: true })
cpSync(site, 'dist', { recursive: true })
