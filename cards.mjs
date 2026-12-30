// Draws the cards of this profile as SVG: node cards.mjs
// GitHub runs no scripts inside a README, so the movement is CSS inside each picture.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const taraneh = {
  role: 'Machine learning and Python',
  studies: 'Computer engineering',
  worked: ['AI company', 'Networks'],
  builds: ['Chatbots', 'Backends'],
  learning: 'Go',
}

const { name, skills, logos } = JSON.parse(readFileSync(new URL('parts.json', import.meta.url)))
const themes = {
  dark: { page: '#070b11', ink: '#f4f8fc', soft: '#b6c2ce', mute: '#8f9cab', blue: '#6bb8ff', line: '#beDcff1f', pane: ['#96b9e12e', '#6e91be14'], rim: ['#ffffff66', '#ffffff14', '#a5d4ff44'], lights: ['#1d62b8', '#1a4f8f', '#1f7ea6'], glow: .5, key: '#7cc4ff', text: '#9fe0c4', other: '#f4d58a' },
  light: { page: '#eef2f7', ink: '#0c1b2a', soft: '#38495b', mute: '#506173', blue: '#0a5bb5', line: '#143c6420', pane: ['#ffffffe0', '#ffffffa0'], rim: ['#ffffff', '#4678aa40', '#4678aa50'], lights: ['#8fc0f5', '#a9c8ec', '#9fdcee'], glow: .55, key: '#0a5bb5', text: '#0f6b4c', other: '#855400' },
}
const sans = `-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif`
const mono = `ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace`
// On the light card the logo colours are mixed with navy so they stay readable
const deep = (c, t) => t !== themes.light || !/^#[0-9a-f]{6}$/i.test(c) ? c : '#' + [1, 3, 5].map((i, n) => Math.round(parseInt(c.slice(i, i + 2), 16) * .88 + [10, 37, 64][n] * .12).toString(16).padStart(2, '0')).join('')
const safe = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])

const frame = (w, h, t, label, body, css = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${safe(label)}">
<style>
.drift{animation:drift 16s ease-in-out infinite alternate}.b{animation-duration:21s;animation-direction:alternate-reverse}
@keyframes drift{from{transform:translate(-5%,-4%)}to{transform:translate(7%,8%)}}
@keyframes rise{from{opacity:0;transform:translateY(14px)}}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
<clipPath id="card"><rect width="${w}" height="${h}" rx="22"/></clipPath>
<linearGradient id="pane" x2="0" y2="1"><stop stop-color="${t.pane[0]}"/><stop offset="1" stop-color="${t.pane[1]}"/></linearGradient>
<linearGradient id="rim" x2=".6" y2="1"><stop stop-color="${t.rim[0]}"/><stop offset=".45" stop-color="${t.rim[1]}"/><stop offset="1" stop-color="${t.rim[2]}"/></linearGradient>
${t.lights.map((c, i) => `<radialGradient id="g${i}"><stop stop-color="${c}" stop-opacity="${t.glow}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}
</defs>
<g clip-path="url(#card)"><rect width="${w}" height="${h}" fill="${t.page}"/>
<g class="drift"><ellipse cx="${w * .82}" cy="${h * .2}" rx="${w * .45}" ry="${h * .75}" fill="url(#g0)"/></g>
<g class="drift b"><ellipse cx="${w * .3}" cy="${h * 1.02}" rx="${w * .5}" ry="${h * .6}" fill="url(#g1)"/><ellipse cx="${w * .98}" cy="${h * .95}" rx="${w * .3}" ry="${h * .5}" fill="url(#g2)"/></g></g>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="21.5" fill="none" stroke="${t.line}"/>
${body}
</svg>
`

// One colour per kind of token, as in an editor
const paint = (line, t) => line.split(/('[^']*'|\bconst\b|\w+(?=:))/).filter(Boolean).map(s =>
  `<tspan fill="${s[0] === "'" ? t.text : s === 'const' ? t.other : /^\w+$/.test(s) ? t.key : t.ink}">${safe(s)}</tspan>`).join('')

const hero = (t, small) => {
  const [w, h] = small ? [400, 440] : [840, 316], size = small ? .58 : .64, x = small ? 24 : 40, top = small ? 76 : 120
  const box = small ? { x: 20, y: 196, w: 360 } : { x: 448, y: 38, w: 352 }
  const code = ['const taraneh = {', ...Object.entries(taraneh).map(([k, v]) => `  ${k}: ${Array.isArray(v) ? `[${v.map(s => `'${s}'`).join(', ')}]` : `'${v}'`},`), '}']
  let at = .9
  const lines = code.map((c, i) => { const long = c.length * .022, start = at; at += long + .1; return `<text class="type" style="animation-duration:${long.toFixed(2)}s;animation-delay:${start.toFixed(2)}s;animation-timing-function:steps(${c.length})" x="${box.x + 20}" y="${box.y + 70 + i * 23.5}" xml:space="preserve">${paint(c, t)}</text>` })
  const label = 'Taraneh Mahdavinia, machine learning and Python developer'
  return frame(w, h, t, label, `<g fill="${t.ink}">${name.map((n, i) => `<g transform="translate(${x} ${top + i * size * 100}) scale(${size})"><path class="write" style="animation-delay:${i * .16}s" d="${n.d}"/></g>`).join('')}</g>
<text class="role" x="${x + 2}" y="${top + size * 100 + (small ? 34 : 42)}" fill="${t.blue}" font-family="${sans}" font-size="${small ? 17 : 18}" font-weight="500">Machine learning and Python developer</text>
<g class="pane"><rect x="${box.x}" y="${box.y}" width="${box.w}" height="${72 + code.length * 23.5}" rx="18" fill="url(#pane)"/><rect x="${box.x + .5}" y="${box.y + .5}" width="${box.w - 1}" height="${71 + code.length * 23.5}" rx="17.5" fill="none" stroke="url(#rim)"/>
<text x="${box.x + 20}" y="${box.y + 27}" fill="${t.mute}" font-family="${sans}" font-size="13">taraneh.js</text><path d="M${box.x + 1} ${box.y + 42}h${box.w - 2}" stroke="${t.line}"/></g>
<g font-family="${mono}" font-size="13">${lines.join('\n')}</g>
<rect class="caret" style="animation-delay:${at.toFixed(2)}s" x="${box.x + 31}" y="${box.y + 59 + (code.length - 1) * 23.5}" width="2" height="15" fill="${t.blue}"/>`,
  `.write{animation:write 1.3s cubic-bezier(.22,.8,.24,1) backwards}@keyframes write{from{clip-path:inset(-20% 100% -20% 0)}to{clip-path:inset(-20% 0 -20% 0)}}
.role{animation:rise 1s cubic-bezier(.22,.8,.24,1) .45s backwards}.pane{animation:rise 1s cubic-bezier(.22,.8,.24,1) .3s backwards}
.type{animation-name:type;animation-fill-mode:backwards}@keyframes type{from{clip-path:inset(-20% 100% -20% 0)}to{clip-path:inset(-20% 0 -20% 0)}}
.caret{opacity:0;animation:blink 1s steps(1) 8}@keyframes blink{0%{opacity:1}50%{opacity:0}}`)
}

const board = (t, small) => {
  const w = small ? 400 : 840, left = small ? 24 : 32, from = small ? 24 : 214, to = w - left, wide = s => [...s].reduce((n, c) => n + (/[ilIjftr.,\/ ()]/.test(c) ? 4.6 : /[mwMW]/.test(c) ? 12.5 : /[A-Z+]/.test(c) ? 9.8 : 8.2), 0) + 27 + 22
  let y = small ? 36 : 40
  const out = skills.map(([title, items], n) => {
    let x = from, line = y + (small ? 32 : 0)
    const row = items.map(([id, colour, label]) => {
      if (x > from && x + wide(label) - 22 > to) { x = from; line += 32 }
      const [box, raw] = logos[id], art = raw.replace(/#[0-9a-f]{6}/gi, c => deep(c, t)), own = id === 'github' ? t.ink : deep(colour || t.blue, t), stroke = id.startsWith('l-')
      const s = `<svg x="${x}" y="${line - 14}" width="19" height="19" viewBox="${box}" color="${own}" ${stroke ? `fill="none" stroke="${t.blue}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"` : `fill="${own}"`}>${art}</svg><text x="${x + 27}" y="${line + 1}" fill="${t.soft}">${safe(label)}</text>`
      x += wide(label); return s
    }).join('')
    const s = `<g class="row" style="animation-delay:${(.1 + n * .12).toFixed(2)}s">${n ? `<path d="M${left} ${y - 29}H${to}" stroke="${t.line}"/>` : ''}<text x="${left}" y="${y + 1}" fill="${t.ink}" font-weight="600">${title}</text>${row}</g>`
    y = line + 56; return s
  })
  return frame(w, y - 26, t, 'Skills. ' + skills.map(([a, b]) => `${a}: ${b.map(i => i[2]).join(', ')}`).join('. '), `<g font-family="${sans}" font-size="15">${out.join('\n')}</g>`, `.row{animation:settle .9s cubic-bezier(.22,.8,.24,1) backwards}@keyframes settle{from{transform:translateY(12px)}}`)
}

mkdirSync(new URL('cards', import.meta.url), { recursive: true })
for (const [k, t] of Object.entries(themes)) for (const small of [false, true]) {
  const end = `${k}${small ? '-phone' : ''}.svg`
  writeFileSync(new URL(`cards/hero-${end}`, import.meta.url), hero(t, small))
  writeFileSync(new URL(`cards/skills-${end}`, import.meta.url), board(t, small))
}
