import { prompt, parseReport } from './public/import.js'
import { readFile, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { sources, scan } from './lib/history.mjs'
import { standalone, stats, titles } from './public/poster.js'
import { cardInfo, fmt } from './public/profile.js'

const help =
  'Usage: node wrap.mjs [--prompt | --input FILE | --year 2025 | --all-time] [--agents codex,claude,gemini]'
async function main() {
  const roots = sources()
  const { values } = parseArgs({
    options: {
      year: { type: 'string' },
      input: { type: 'string' },
      prompt: { type: 'boolean' },
      'all-time': { type: 'boolean' },
      agents: { type: 'string' },
      help: { type: 'boolean' },
    },
  })
  if (values.help) return console.log(help)
  if (values.prompt) return console.log(prompt)
  const agents = values.agents?.split(',') ?? Object.keys(roots)
  const now = new Date()
  const year = values.year === undefined ? now.getFullYear() : Number(values.year)
  if (
    !Number.isInteger(year) ||
    year < 2023 ||
    year > now.getFullYear() ||
    (values['all-time'] && values.year !== undefined) ||
    agents.some((id) => !Object.hasOwn(roots, id))
  )
    throw new Error(help)
  const data = values.input
    ? parseReport(await readFile(values.input, 'utf8'))
    : await scan({ year: values.year === undefined ? 'All time' : year, agents }, roots)
  if (data.partial) console.warn('Partial history. Some sources could not be verified.')
  if (data.skipped) console.warn('Skipped ' + data.skipped + ' unreadable files or entries.')
  if (!data.prompts) {
    console.error(
      'No supported prompts found for ' + data.year + '. Check local history or try another period.',
    )
    process.exitCode = 2
    return
  }
  const font = await readFile(new URL('./public/fonts/dm-sans.woff2', import.meta.url), 'base64')
  const pixel = await readFile(new URL('./public/fonts/silkscreen.woff2', import.meta.url), 'base64')
  const svg = standalone(
    data,
    undefined,
    'data:font/woff2;base64,' + font,
    'data:font/woff2;base64,' + pixel,
  )
  const file =
    'vibe-wrapped-' + data.year.toString().toLowerCase().replace(' ', '-') + '-' + Date.now() + '.svg'
  await writeFile(file, svg, { flag: 'wx' })
  console.log('Vibe Wrapped · ' + data.year + ' · ' + titles[data.persona])
  console.log(cardInfo(data).headline)
  console.log(
    fmt(data.prompts) +
      (data.prompts === 1 ? ' prompt in ' : ' prompts in ') +
      fmt(data.sessions) +
      (data.sessions === 1 ? ' session' : ' sessions') +
      (data.streak
        ? ' · Best streak of ' + fmt(data.streak) + (data.streak === 1 ? ' day' : ' days')
        : ''),
  )
  for (const [label, value] of stats(data)) console.log(label + ' · ' + value)
  console.log('Exact “please don’t change anything else” occurrences · ' + data.exact)
  console.log(
    'Time and tiny fixes are estimates. Token data covered ' +
      data.measured +
      ' of ' +
      data.tiny +
      ' small requests.',
  )
  console.log('Saved ' + file)
}
main().catch((error) => {
  console.error(error.code?.startsWith('ERR_PARSE_ARGS') ? help : error.message)
  process.exitCode = 1
})
