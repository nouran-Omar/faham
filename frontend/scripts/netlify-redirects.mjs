import { writeFile } from 'node:fs/promises'

const origin = (process.env.VITE_API_BASE_URL || '').replace(/\/$/,'')
const apiRule = origin
  ? `/api/* ${origin}/:splat 200`
  : '/api/* /api-unavailable.json 404'
await writeFile('dist/_redirects', apiRule+'\n/* /index.html 200\n')
await writeFile('dist/api-unavailable.json',JSON.stringify({detail:'Backend origin is not configured'}))
