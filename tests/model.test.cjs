const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const web = path.resolve(__dirname, '../web')
const source = fs.readFileSync(path.join(web, 'js/model.js'), 'utf8')
const context = vm.createContext({
  fetch: async file => new Response(fs.readFileSync(path.join(web, file))),
  document: {
    createElement: () => ({
      getContext: () => ({
        drawImage() {},
        getImageData: () => ({ data: new Uint8Array(32 * 32 * 4).fill(128) })
      })
    })
  }
})
vm.runInContext(source, context)

test('a minimum-size photo yields four finite scores that sum to one', async () => {
  const scores = await context.infer({ naturalWidth: 32, naturalHeight: 32 })
  assert.equal(scores.length, 4)
  assert.ok(scores.every(x => x >= 0 && x <= 1))
  assert.ok(Math.abs(scores.reduce((a, b) => a + b) - 1) < 1e-6)
})

test('each sample linked by the scanner exists', () => {
  for (const id of [1, 3, 5, 7, 9, 11]) {
    assert.ok(fs.statSync(path.join(web, 'assets/samples', id + '.jpg')).size > 0)
  }
})
