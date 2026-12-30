import { readFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'

const HOST = 'rubikssolver.pro'
const KEY = 'ad0061d0684545161115623758ed63c5'
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`
const ENDPOINTS = [
  'https://api.indexnow.org/indexnow',
  'https://www.bing.com/indexnow',
]

const xml = new JSDOM(readFileSync('public/sitemap.xml', 'utf8'), { contentType: 'text/xml' }).window.document
const urlList = Array.from(xml.querySelectorAll('loc'), (node) => node.textContent?.trim()).filter(Boolean)

const keyCheck = await fetch(KEY_LOCATION)
const keyBody = (await keyCheck.text()).trim()
if (!keyCheck.ok || keyBody !== KEY) {
  throw new Error(`IndexNow key verification failed at ${KEY_LOCATION}: HTTP ${keyCheck.status}, body=${JSON.stringify(keyBody.slice(0, 80))}`)
}
console.log(`Verified IndexNow key at ${KEY_LOCATION} (HTTP ${keyCheck.status}).`)

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList,
}

let anyFailed = false
for (const endpoint of ENDPOINTS) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  })
  const text = await res.text().catch(() => '')
  console.log(`${endpoint} -> HTTP ${res.status}${text ? ` (${text.slice(0, 120)})` : ''}`)
  if (res.status !== 200 && res.status !== 202) anyFailed = true
}

if (anyFailed) process.exit(1)
console.log(`Submitted ${urlList.length} URLs via IndexNow.`)
