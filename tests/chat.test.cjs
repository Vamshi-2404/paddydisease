const handler = require('../web/api/chat'),
  assert = require('node:assert/strict'),
  {
    EventEmitter
  } = require('events')
let lang = 'te-IN',
  msgs = ['నా వరి పంట'],
  mode = 200
async function test(status, origin = 'https://demo.test') {
  const r = Object.assign(new EventEmitter(), {
    statusCode: 200,
    setHeader() {},
    write(t) {
      this.text += t
    },
    text: '',
    end() {
      this.done = true
    }
  })
  await handler({
    method: 'POST',
    headers: {
      host: 'demo.test',
      origin,
      'content-type': 'application/json',
      'x-real-ip': 'test'
    },
    body: {
      lang,
      messages: msgs
    }
  }, r)
  assert.equal(r.statusCode, status);
  assert(r.done);
  if (status === 200) assert.equal(r.text, 'వరి धान rice')
}
global.fetch = async (url, opt) => {
  assert.equal(opt.headers['x-goog-api-key'], 'mock')
  const data = ['వరి ', 'धान ', 'rice'].map(text => 'data: ' + JSON.stringify({
    candidates: [{
      content: {
        parts: [{
          text
        }]
      },
      finishReason: 'STOP'
    }]
  }) + '\r\n\r\n').join('')
  return new Response(new ReadableStream({
    start(ctrl) {
      for (const byte of Buffer.from(data)) ctrl.enqueue(Uint8Array.of(byte));
      ctrl.close()
    }
  }), {
    status: mode
  })
}
require('node:test').test('chat validates input and decodes streaming multilingual replies', async () => {
  delete process.env.GEMINI_API_KEY;
  await test(503);
  process.env.GEMINI_API_KEY = 'mock';
  await test(403, 'https://foreign');
  await test(200);
  lang = 'en-IN';
  await test(200);
  lang = 'hi-IN';
  msgs = ['Q', 'A', 'Q2'];
  await test(200);
  mode = 429;
  await test(429);
  mode = 500;
  await test(502);
  msgs = ['x'.repeat(801)];
  await test(400);
  lang = 'bad';
  msgs = ['hi'];
  await test(400)
})
