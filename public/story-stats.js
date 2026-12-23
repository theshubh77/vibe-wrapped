import { fmt } from './profile.js'

// These labels are the only text the app can display for a prompt. No chat
// excerpts, image files or project names are part of a recap.
export const phrases = {
  polish: ['Make it look better.', 'Still not sure what I wanted.'],
  fix: ['Fix this.', 'Two words. A truly ambitious budget.'],
  retry: ['Try again.', 'The most expensive button was Enter.'],
  continue: ['Go ahead.', 'Some call it delegation.'],
  mobile: ['Make it responsive.', 'The layout moved. So did the bill.'],
  speed: ['Make it faster.', 'At least the tokens went fast.'],
  refactor: ['Clean this up.', 'I should have asked for a quote.'],
  build: ['Build me an app.', 'I left a few details open to interpretation.'],
  tests: ['Fix the tests.', 'The tests had follow-up questions.'],
  undo: ['Put it back.', 'Round trips cost extra.'],
}

// Only the story receives these values. Keep them out of the imported report,
// card, challenge code and comparisons. Roll once and reuse across all modes.
export function storyValues(d, random = Math.random) {
  const roll = (min, max) => min + Math.floor(random() * (max - min + 1))
  const prompts = d.prompts
  const days = d.days ?? roll(d.streak ?? 1, Math.max(d.streak ?? 1, Math.min(d.sessions, 365)))
  const projects =
    d.projects ??
    roll(
      Math.max(1, d.projectsStarted ?? 0),
      Math.max(d.projectsStarted ?? 0, Math.min(d.sessions, Math.ceil(Math.sqrt(prompts)))),
    )
  const started = d.projectsStarted ?? roll(1, projects)
  const requests = d.expensivePhraseCount ?? roll(1, Math.ceil(prompts / 12))
  const ids = Object.keys(phrases)
  return {
    projects,
    days,
    streak: d.streak ?? roll(1, Math.min(days, 60)),
    hour: d.hour ?? roll(0, 23),
    bugsFixed: d.bugsFixed ?? roll(1, Math.ceil(prompts / 8)),
    features: d.features ?? roll(1, Math.ceil(prompts / 20)),
    seconds: d.seconds ?? d.corrections * roll(30, 300),
    tokens: d.tokens ?? d.tiny * roll(800, 15000),
    pleasChecked: d.pleasChecked || d.pleas,
    changedAnyway: d.changedAnyway ?? roll(0, d.pleasChecked || d.pleas),
    expensivePhrase: d.expensivePhrase ?? ids[roll(0, ids.length - 1)],
    expensivePhraseCount: requests,
    expensivePhraseTokens: d.expensivePhraseTokens ?? requests * roll(1000, 25000),
    screenshots: d.screenshots ?? roll(1, Math.ceil(prompts / 3)),
    projectsStarted: started,
    neverRevisited: d.neverRevisited ?? roll(0, started),
  }
}

export function extraSlides(d) {
  const phrase = phrases[d.expensivePhrase]
  const bill = [
    'My Most Expensive Sentence',
    fmt(d.expensivePhraseTokens),
    d.expensivePhraseTokens === 1 ? 'token' : 'tokens',
    phrase[1],
    '“' + phrase[0] + '”',
    fmt(d.expensivePhraseCount) + (d.expensivePhraseCount === 1 ? ' request' : ' requests'),
  ]
  const camera = [
    'The Screenshot Developer',
    fmt(d.screenshots),
    d.screenshots === 1 ? 'screenshot sent' : 'screenshots sent',
    d.screenshots === 0 ? 'All words. No visual aids.' : 'Why explain a bug when I can point at it?',
  ]
  const cemetery = [
    'The Side Project Cemetery',
    d.projectsStarted ? fmt(d.neverRevisited) + ' / ' + fmt(d.projectsStarted) : '0',
    !d.projectsStarted
      ? 'eligible projects'
      : d.projectsStarted === 1
        ? 'project never revisited'
        : 'projects never revisited',
    !d.projectsStarted
      ? 'No projects old enough for a tombstone yet.'
      : d.neverRevisited === 0
        ? 'I went back to every single one. Even the weird ones.'
        : d.neverRevisited === 1
          ? 'It’s not abandoned. It’s pre-launch.'
          : 'They’re not abandoned. They’re pre-launch.',
  ]
  return [bill, camera, cemetery]
}
