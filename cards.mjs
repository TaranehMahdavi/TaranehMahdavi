// Draws the pictures of this profile as SVG: node cards.mjs
// GitHub runs no scripts inside a README, so the movement is CSS inside each picture.
import { readFileSync, writeFileSync } from 'node:fs'

const { name, skills, logos } = JSON.parse(readFileSync(new URL('parts.json', import.meta.url)))
const themes = {
  dark: { ink: '#f0f6fc', soft: '#c3ccd6', blue: '#79b8f2', line: '#3d444d', shine: '#6fb1ee' },
  light: { ink: '#1f2328', soft: '#3d4650', blue: '#0a5bb5', line: '#d1d9e0', shine: '#5a9be0' },
}
const sans = `-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif`
const safe = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
const band = colour => `<linearGradient id="band">${[0, .5, 1].map(o => `<stop offset="${o}" stop-color="${colour}" stop-opacity="${o === .5 ? .9 : 0}"/>`).join('')}</linearGradient>`

const picture = (w, h, label, css, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${safe(label)}">
<style>${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<g font-family="${sans}">${body}</g>
</svg>
`

const hero = (t, small) => {
  const [w, h, size, top] = small ? [400, 178, .7, 62] : [840, 138, .8, 76]
  const step = small ? 66 : 0, second = small ? 0 : name[0].w * size + 26, foot = top + step
  const letters = name.map((n, i) => `<g transform="translate(${i * second} ${top + i * step}) scale(${size})"><path class="name" style="animation-delay:${i * .45}s" d="${n.d}"/></g>`).join('')
  const shape = name.map((n, i) => `<path transform="translate(${i * second} ${top + i * step}) scale(${size})" d="${n.d}"/>`).join('')
  // The faint copy under the written name keeps it readable before and during the writing
  return picture(w, h, 'Taraneh Mahdavinia, machine learning and Python developer',
    `.light{animation:pass 9s ease-in-out 2s infinite backwards}@keyframes pass{from{transform:translateX(-300px)}40%,to{transform:translateX(${w + 20}px)}}
.name{animation:write 1.6s cubic-bezier(.35,.6,.2,1) backwards}@keyframes write{from{clip-path:inset(-20% 100% -20% 0)}to{clip-path:inset(-20% 0 -20% 0)}}
.role{animation:rise 1s cubic-bezier(.22,.8,.24,1) .7s backwards}@keyframes rise{from{opacity:.25;transform:translateY(8px)}}`,
    `<defs>${band(t.shine)}<clipPath id="letters">${shape}</clipPath></defs>
<g fill="${t.ink}" opacity=".2">${shape}</g><g fill="${t.ink}">${letters}</g>
<g clip-path="url(#letters)"><rect class="light" x="0" width="200" height="${h}" fill="url(#band)" transform="translate(-300 0)"/></g>
<text class="role" x="2" y="${foot + (small ? 40 : 46)}" fill="${t.blue}" font-size="${small ? 18 : 20}">Machine learning and Python developer</text>`)
}

const board = (t, small) => {
  const [w, columns] = small ? [400, [0, 196]] : [840, [160, 314, 504, 692]], across = columns.length
  // On the light page the logo colours are a little deeper, so they stay clear
  const deep = c => t === themes.light ? '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * .86).toString(16).padStart(2, '0')).join('') : c
  let y = 24
  const rows = skills.map(([title, items], n) => {
    const head = `${n ? `<path d="M0 ${y - 32.5}H${w}" stroke="${t.line}"/>` : ''}<text y="${y}" fill="${t.ink}" font-weight="600">${title}</text>`
    if (small) y += 32
    const cells = items.map(([id, label], i) => {
      const x = columns[i % across], line = y + Math.floor(i / across) * 32, [box, art, colour] = logos[id]
      const paint = id.startsWith('l-') ? `fill="none" stroke="${t.blue}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"` : `fill="${deep(colour || t.blue)}"`
      return `<svg x="${x}" y="${line - 13.5}" width="17" height="17" viewBox="${box}" ${paint}>${art.replace(/#[0-9a-f]{6}/gi, deep)}</svg><text x="${x + 25}" y="${line}" fill="${t.soft}">${safe(label)}</text>`
    }).join('')
    y += (Math.ceil(items.length / across) - 1) * 32 + 60
    return `<g class="row" style="animation-delay:${(n * .1).toFixed(1)}s">${head}${cells}</g>`
  })
  return picture(w, y - 44, 'Skills. ' + skills.map(([a, b]) => `${a}: ${b.map(i => i[1]).join(', ')}`).join('. '),
    `.row{animation:settle .9s cubic-bezier(.22,.8,.24,1) backwards}@keyframes settle{from{transform:translateY(10px)}}`,
    `<g font-size="14">${rows.join('\n')}</g>`)
}

for (const [k, t] of Object.entries(themes)) for (const small of [false, true]) {
  const end = `${k}${small ? '-phone' : ''}.svg`
  writeFileSync(new URL(`cards/hero-${end}`, import.meta.url), hero(t, small))
  writeFileSync(new URL(`cards/skills-${end}`, import.meta.url), board(t, small))
}
