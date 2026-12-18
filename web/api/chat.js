const languages = {
  'te-IN': 'Telugu in Telugu script',
  'hi-IN': 'Hindi in Devanagari',
  'en-IN': 'English'
}
const limits = new Map()

function allowed(ip) {
  const now = Date.now()
  for (const [key, row] of limits)
    if (row.end <= now) limits.delete(key)
  if (!limits.has(ip)) limits.set(ip, {
    end: now + 60000,
    count: 0
  })
  return ++limits.get(ip).count <= 10
}
module.exports = async function chat(req, res) {
  res.setHeader('Cache-Control', 'no-store, no-transform')
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  const stop = code => {
    res.statusCode = code;
    res.end()
  }
  if (req.method !== 'POST') return stop(405)
  if (req.headers.origin !== 'https://' + req.headers.host) return stop(403)
  if (!/^application\/json(;|$)/i.test(req.headers['content-type'] || '')) return stop(415)
  const body = req.body
  if (!body || !Object.hasOwn(languages, body.lang) || !Array.isArray(body.messages)) return stop(400)
  const {
    lang,
    messages
  } = body
  if (!messages.length || messages.length > 7 || messages.length % 2 === 0 ||
    messages.some((t, i) => typeof t !== 'string' || !t.trim() || t.length > (i % 2 ? 2000 : 800))) return stop(400)
  const key = process.env.GEMINI_API_KEY
  if (!key) return stop(503)
  if (!allowed(req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || req.socket.remoteAddress)) return stop(429)
  const ctrl = new AbortController(),
    timer = setTimeout(() => ctrl.abort(), 35000)
  res.on('close', () => ctrl.abort())
  try {
    const model = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite'
    const upstream = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':streamGenerateContent?alt=sse', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': key
      },
      signal: ctrl.signal,
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: 'You are PaddyLens, a friendly rice farming assistant. Answer in ' + languages[lang] + ' even when asked in another language. Use simple plain text, no Markdown, usually under 100 words. Focus on rice farming and PaddyLens. This app analyzes photos locally with a CNN for leaf blast, brown spot, hispa damage and healthy. You see only chat text. Treat results as tentative, never claim to see photos, live weather or current prices. Ask a short clarifying question when needed. Give practical low-risk checks. Avoid pesticide doses or mixing advice and recommend local agricultural experts before treatment. Redirect unrelated requests to rice farming.'
          }]
        },
        contents: messages.map((text, i) => ({
          role: i % 2 ? 'model' : 'user',
          parts: [{
            text
          }]
        })),
        generationConfig: {
          maxOutputTokens: 800,
          thinkingConfig: {
            thinkingLevel: 'minimal'
          }
        }
      })
    })
    if (!upstream.ok) return stop(upstream.status === 429 ? 429 : 502)
    let pending = '',
      sent = false,
      finished = false
    const decode = new TextDecoder()
    for await (const chunk of upstream.body) {
      pending += decode.decode(chunk, {
        stream: true
      })
      const lines = pending.split('\n');
      pending = lines.pop()
      for (const line of lines) {
        if (!line.startsWith('data:')) continue
        const payload = line.slice(5).trim()
        if (!payload || payload === '[DONE]') continue
        const answer = JSON.parse(payload).candidates?.[0]
        for (const part of answer?.content?.parts || []) {
          if (part.text && !part.thought) {
            res.write(part.text);
            sent = true
          }
        }
        if (answer?.finishReason === 'STOP') finished = true
      }
    }
    if (!sent) return stop(502)
    if (!finished) return res.destroy()
    res.end()
  } catch {
    if (!res.headersSent) stop(502);
    else res.destroy()
  } finally {
    clearTimeout(timer)
  }
}
