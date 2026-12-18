const { test } = require('node:test')
const assert = require('node:assert/strict')
const { EventEmitter } = require('node:events')
const chat = require('../web/api/chat')
const field = { kind: 0, score: 82, sample: false, stage: 2, check: 3, india: true }

async function run(details) {
  const res = Object.assign(new EventEmitter(), {
    statusCode: 200, setHeader() {}, write() {}, end() {}
  })
  await chat({
    method: 'POST',
    headers: { host: 'test.io', origin: 'https://test.io', 'content-type': 'application/json', 'x-real-ip': 'demo' },
    body: { lang: 'te-IN', messages: ['What should I do?'], field: { ...field, ...details } }
  }, res)
  return res.statusCode
}

test('reject malformed field metadata before contacting Gemini', async () => {
  for (const details of [{ kind: 4 }, { score: 101 }, { stage: 'flower' }, { check: -1 }, { india: 1 }, { sample: null }]) {
    assert.equal(await run(details), 400)
  }
})

test('map scan, stage and field checks into the correct Gemini instructions', async t => {
  process.env.GEMINI_API_KEY = 'mock'
  let prompt
  t.mock.method(global, 'fetch', async (_, request) => {
    prompt = JSON.parse(request.body).systemInstruction.parts[0].text
    return new Response('data: {"candidates":[{"content":{"parts":[{"text":"OK"}]},"finishReason":"STOP"}]}\n\n')
  })
  for (const [input, expected] of [
    [{}, 'split applications'], [{ kind: 1 }, 'water stress'], [{ kind: 2 }, 'hand net'],
    [{ kind: 3 }, 'Monitor new growth'], [{ check: 2 }, 'Result uncertain'],
    [{ score: 35 }, 'Result uncertain'], [{ stage: 5 }, 'Hold off spraying near harvest'],
    [{ sample: true }, 'demo image']
  ]) {
    assert.equal(await run(input), 200)
    assert.ok(prompt.includes(expected))
    assert.ok(prompt.includes('Telugu'))
    assert.ok(prompt.includes('Do not generate product'))
  }
})
