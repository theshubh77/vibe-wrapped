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

export function extraSlides(d) {
  const phrase = Object.hasOwn(phrases, d.expensivePhrase) && phrases[d.expensivePhrase]
  const bill = phrase
    ? [
        'My Most Expensive Sentence',
        fmt(d.expensivePhraseTokens),
        d.expensivePhraseTokens === 1 ? 'token' : 'tokens',
        phrase[1],
        '“' + phrase[0] + '”',
        fmt(d.expensivePhraseCount) + (d.expensivePhraseCount === 1 ? ' request' : ' requests'),
      ]
    : [
        'My feedback loop',
        fmt(d.corrections),
        d.corrections === 1 ? 'correction' : 'corrections',
        d.corrections ? 'Turns out I had notes.' : 'A quiet day for the undo button.',
        'Prompt breakdown',
        fmt(d.prompts) + (d.prompts === 1 ? ' prompt' : ' prompts'),
      ]
  const camera =
    d.screenshots != null
      ? [
          'The Screenshot Developer',
          fmt(d.screenshots),
          d.screenshots === 1 ? 'screenshot sent' : 'screenshots sent',
          d.screenshots === 0
            ? 'All words. No visual aids.'
            : 'Why explain a bug when I can point at it?',
        ]
      : d.days
        ? [
            'My coding montage',
            fmt(d.days),
            d.days === 1 ? 'active day' : 'active days',
            'A little less “someday.” A little more today.',
          ]
        : [
            'My chat collection',
            fmt(d.sessions),
            d.sessions === 1 ? 'session' : 'sessions',
            'Somewhere in there is the tab that fixed it.',
          ]
  const replies = d.prompts - d.sessions
  const cemetery =
    d.projectsStarted > 0 && d.neverRevisited != null
      ? [
          'The Side Project Cemetery',
          fmt(d.neverRevisited) + ' / ' + fmt(d.projectsStarted),
          d.projectsStarted === 1 ? 'project never revisited' : 'projects never revisited',
          d.neverRevisited === 0
            ? 'I went back to every single one. Even the weird ones.'
            : d.neverRevisited === 1
              ? 'It’s not abandoned. It’s pre-launch.'
              : 'They’re not abandoned. They’re pre-launch.',
        ]
      : d.projects
        ? [
            'My side quests',
            fmt(d.projects),
            d.projects === 1 ? 'project' : 'projects',
            d.projects === 1
              ? 'One project. Plenty of plot twists.'
              : 'Every folder started with “what if…”',
          ]
        : [
            'The sequel count',
            fmt(replies),
            replies === 1 ? 'follow-up prompt' : 'follow-up prompts',
            replies ? 'There’s always room for another chapter.' : 'One prompt per chat. Clean exits.',
          ]
  return [bill, camera, cemetery]
}
