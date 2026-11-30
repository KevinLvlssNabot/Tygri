// Télécharge les images des exercices du catalogue dans public/ex/.
// Source : https://github.com/yuhonas/free-exercise-db (domaine public).
import { readFileSync, mkdirSync, existsSync, writeFileSync } from 'node:fs'

const src = readFileSync(new URL('../src/data/exercises.ts', import.meta.url), 'utf8')
const ids = [...new Set([...src.matchAll(/^\s*\['([A-Za-z0-9_\-]+)',/gm)].map((m) => m[1]))]
const base = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises'
let missing = 0

for (const id of ids) {
  for (const n of [0, 1]) {
    const dir = new URL(`../public/ex/${id}/`, import.meta.url)
    const file = new URL(`${n}.jpg`, dir)
    if (existsSync(file)) continue
    const res = await fetch(`${base}/${id}/${n}.jpg`)
    if (!res.ok) {
      console.error(`Image absente : ${id}/${n}.jpg (${res.status})`)
      missing++
      continue
    }
    mkdirSync(dir, { recursive: true })
    writeFileSync(file, Buffer.from(await res.arrayBuffer()))
  }
}
console.log(`${ids.length} exercices, ${missing} images absentes.`)
process.exit(missing ? 1 : 0)
