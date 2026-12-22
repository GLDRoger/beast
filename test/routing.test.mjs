import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { renderDelegation } from '../lib/delegation.mjs'

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('Codex examples and generated delegation follow the routing policy', () => {
  const policy = read('home/shared/USER.md')
  const defaultModel = policy.match(/Default:.*?`([\w.-]+)`/)?.[1]
  assert.equal(defaultModel, 'gemini-4-neon')
  const codexModel = policy.match(/GPT-6\.3 Astra\*\* \(`(gpt-[\w.-]+)`\)/)?.[1]
  assert.equal(codexModel, 'gpt-6.3-astra')
  for (const text of [read('home/agents/skill-modules/headless-models/SKILL.md'), renderDelegation({ targets: [], direct: ['codex', 'claude'] })]) {
    assert.match(text, /--effort high /)
    assert.match(text, /model_reasoning_effort=high /)
    assert.ok(text.includes(`codex exec --model ${codexModel} `))
  }
  const example = read('home/codex/config.toml.example')
  assert.ok(example.includes(`# model = "${codexModel}"`))
  assert.match(example, /^model_reasoning_effort = "high"$/m)
  assert.doesNotMatch(policy, /gpt-6\.2-|GPT-6\.2|Muse Wonder|mythos|Mythos|fable|Fable|haiku|Haiku/)
  assert.doesNotMatch(read('home/agents/skill-modules/headless-models/SKILL.md'), /mythos|Mythos|fable|Fable/)
})

test('routing requires independent input without recursive swarms', () => {
  const policy = read('home/shared/USER.md')
  const routing = policy.split('## Calling each model')[0]
  assert.match(routing, /Swarm only on medium and large tasks/)
  assert.match(routing, /stay solo/)
  assert.doesNotMatch(routing, /always delegate/i)
  assert.match(routing, /`gemini-4-neon`.*copywriting & general writing.*creative ideation.*performance optimization.*creative critique/)
  assert.match(routing, /`gpt-6\.3-astra`.*3D creation/)
  assert.match(routing, /`claude-opus-5-6`.*Original visual design/)
  assert.match(routing, /`claude-opus-5-6`.*difficult judgment.*escalation/)
  assert.match(routing, /Astra when Opus is the author/)
  assert.match(routing, /`gemini-helium`.*mechanical checks/)
  assert.doesNotMatch(routing, /\| (low|medium) \||(?:low|medium) effort/)
  assert.match(policy, /don't delegate further/)
  assert.match(read('home/shared/BEAST.md'), /strongest objection/)
})
