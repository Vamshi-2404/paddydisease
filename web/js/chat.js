;
(() => {
  const copy = {
    'en-IN': ['Ask PaddyLens', 'Read aloud', 'Clear', 'Close', 'Ask about rice…', 'Speak', 'Send', 'Listening…', 'Microphone or speech recognition unavailable. Please type.', 'No matching voice on this device.', 'Gemini is not connected yet. Try the crop guide.', 'Too many requests. Please try again later.', 'Reply interrupted. Please try again.', 'What would you like to know about your rice crop?', 'How do I identify leaf blast?', 'How do I scan a leaf?', 'Your messages and recent chat are sent to Gemini. Voice input may use your browser’s speech service. Photos stay on this device. Verify advice with a crop expert.', 'Stop', 'Explain my scan', 'Thinking…'],
    'te-IN': ['ప్యాడీలెన్స్‌ను అడగండి', 'చదివి వినిపించు', 'తుడిచేయి', 'మూసివేయి', 'వరి గురించి అడగండి…', 'మాట్లాడండి', 'పంపండి', 'వింటున్నాను…', 'మైక్ లేదా వాయిస్ సేవ అందుబాటులో లేదు. టైప్ చేయండి.', 'ఈ పరికరంలో తెలుగు వాయిస్ లేదు.', 'జెమినీ ఇంకా కనెక్ట్ కాలేదు. పంట గైడ్ చూడండి.', 'చాలా ప్రశ్నలు వచ్చాయి. కాసేపటి తర్వాత ప్రయత్నించండి.', 'సమాధానం రాలేదు. మళ్లీ ప్రయత్నించండి.', 'మీ వరి పంట గురించి ఏమి తెలుసుకోవాలనుకుంటున్నారు?', 'వరిలో అగ్గి తెగులును ఎలా గుర్తించాలి?', 'ఆకును ఎలా స్కాన్ చేయాలి?', 'మీ సందేశాలు, ఇటీవలి సంభాషణ జెమినీకి వెళ్తాయి. మీ బ్రౌజర్ మాటలను గుర్తించడానికి వాయిస్ సేవను వాడవచ్చు. ఫోటోలు మీ పరికరంలోనే ఉంటాయి. వ్యవసాయ నిపుణుడితో సలహాను నిర్ధారించుకోండి.', 'ఆపు', 'నా స్కాన్ ఫలితం వివరించండి', 'ఆలోచిస్తున్నాను…'],
    'hi-IN': ['पैडीलेंस से पूछें', 'सुनाएँ', 'साफ़ करें', 'बंद करें', 'धान के बारे में पूछें…', 'बोलें', 'भेजें', 'सुन रहा हूँ…', 'माइक या आवाज़ पहचान उपलब्ध नहीं है। कृपया टाइप करें।', 'इस डिवाइस में हिंदी की आवाज़ उपलब्ध नहीं है।', 'जेमिनी अभी जुड़ा नहीं है। फसल गाइड देखें।', 'बहुत सारे सवाल आए हैं। थोड़ी देर बाद कोशिश करें।', 'जवाब नहीं मिला। फिर कोशिश करें।', 'आप अपनी धान की फसल के बारे में क्या जानना चाहते हैं?', 'धान में ब्लास्ट रोग कैसे पहचानें?', 'पत्ती को कैसे स्कैन करें?', 'आपके संदेश और हाल की बातचीत जेमिनी को भेजी जाती है। ब्राउज़र आवाज़ पहचान सेवा का उपयोग कर सकता है। तस्वीरें आपके डिवाइस पर रहती हैं। कृषि विशेषज्ञ से सलाह की पुष्टि करें।', 'रोकें', 'मेरे स्कैन का नतीजा समझाएँ', 'सोच रहा हूँ…']
  }
  const icon = d => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + d + '"/></svg>'
  const launch = document.createElement('button'),
    box = document.createElement('dialog')
  launch.id = 'askRice';
  box.id = 'riceChat'
  launch.innerHTML = icon('M5 4H19Q22 4 22 7V15Q22 18 19 18H10L4 22V18Q2 18 2 15V7Q2 4 5 4ZM7 10H17M7 14H13') + '<span>Ask PaddyLens</span>'
  box.innerHTML = '<div class="row top"><strong>PaddyLens AI</strong><button class="clear"></button><button class="close">✕</button></div><div class="row opts"><select aria-label="Language"><option value="en-IN">English</option><option value="te-IN">తెలుగు</option><option value="hi-IN">हिन्दी</option></select><label><input type="checkbox"><span></span></label><button class="stop" hidden></button></div><div class="feed" role="log" aria-live="polite"></div><div class="notice" role="status"></div><form class="row"><button type="button" class="circle mic">' + icon('M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 10a7 7 0 0 0 14 0M12 17V22M9 22H15') + '</button><textarea rows="2" maxlength="800"></textarea><button class="circle send">' + icon('M3 3L22 12L3 21L6 12ZM6 12H21') + '</button></form>'
  document.body.append(launch, box)
  const el = s => box.querySelector(s),
    lang = el('select'),
    feed = el('.feed'),
    input = el('textarea'),
    mic = el('.mic'),
    send = el('.send'),
    stop = el('.stop'),
    sound = el('input'),
    notice = el('.notice')
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition,
    tts = window.speechSynthesis
  let history = [], fieldContext,
    active, rec, speech, c, scanBtn

  function controls() {
    send.disabled = !!(active || rec)
    mic.disabled = !!active || !Recognition
    mic.classList.toggle('recording', !!rec)
    stop.hidden = !(active || speech || rec)
  }

  function silence() {
    if (speech) {
      speech = null;
      tts.cancel()
    }
    controls()
  }

  function cancel() {
    active?.abort();
    active = null
    const old = rec;
    rec = null;
    old?.abort()
    silence();
    notice.textContent = ''
  }

  function speak(text) {
    silence()
    if (!sound.checked) return
    const voices = tts?.getVoices() || []
    const voice = voices.find(v => v.lang === lang.value) || voices.find(v => v.lang.startsWith(lang.value.slice(0, 2)))
    if (!tts || (!voice && voices.length)) {
      notice.textContent = c[9];
      return
    }
    const u = speech = new SpeechSynthesisUtterance(text)
    u.lang = lang.value;
    if (voice) u.voice = voice
    u.onend = u.onerror = e => {
      if (speech === u) {
        speech = null;
        controls();
        if (e.type === 'error') notice.textContent = c[9]
      }
    }
    tts.speak(u);
    controls()
  }

  function bubble(text, mine = false) {
    const node = document.createElement('div');
    node.className = 'bubble' + (mine ? ' mine' : '')
    node.textContent = text;
    feed.append(node);
    feed.scrollTop = feed.scrollHeight;
    return node
  }

  function offer(text, fn) {
    const b = document.createElement('button');
    b.className = 'chip';
    b.textContent = text;
    b.onclick = fn;
    feed.append(b);
    return b
  }

  function scanOption() {
    const label = document.getElementById('label').textContent
    scanBtn.hidden = document.getElementById('result').hidden || !label
    scanBtn.onclick = () => {
      input.value = c[18] + ' — ' + label;
      input.focus()
    }
  }

  function init() {
    cancel();
    history = [];
    fieldContext = undefined;
    input.value = '';
    c = copy[lang.value];
    box.lang = lang.value
    launch.querySelector('span').textContent = c[0];
    box.setAttribute('aria-label', c[0])
    el('label span').textContent = c[1];
    el('.clear').textContent = c[2]
    for (const [b, i] of [
        [el('.close'), 3],
        [input, 4],
        [mic, 5],
        [send, 6]
      ]) {
      b.title = c[i];
      b.setAttribute('aria-label', c[i])
    }
    input.placeholder = c[4];
    stop.textContent = c[17]
    feed.replaceChildren();
    bubble(c[13]);
    const info = document.createElement('small');
    info.textContent = c[16];
    feed.append(info)
    for (const prompt of c.slice(14, 16)) offer(prompt, () => ask(prompt))
    scanBtn = offer(c[18], () => {});
    scanOption()
    if (!Recognition) notice.textContent = c[8]
    sound.disabled = !tts;
    controls()
  }

  function guideAnswer(question) {
    const i = ['en-IN', 'te-IN', 'hi-IN'].indexOf(lang.value)
    const match = [
      [/blast|అగ్గి|బ్లాస్ట్|ब्लास्ट|झुलसा/i, ['Look for pointed, spindle-shaped spots with pale centres and brown edges. Check several leaves and confirm with a crop expert.', 'గోధుమ రంగు అంచులు, తెల్లటి మధ్య భాగం, రెండు చివరలు మొనదేలిన మచ్చలు ఉన్నాయో చూడండి. కొన్ని ఆకులను పరిశీలించి వ్యవసాయ నిపుణుడిని సంప్రదించండి.', 'नुकीले सिरों, हल्के बीच और भूरे किनारों वाले धब्बे देखें। कई पत्तियों की जाँच करें और कृषि विशेषज्ञ से पुष्टि करें।']],
      [/brown spot|గోధుమ|भूर/i, ['Brown spot can cause oval brown marks with rounded ends. Compare the marks on several leaves with the crop guide.', 'గుండ్రటి చివరలతో అండాకారంలో గోధుమ రంగు మచ్చలు కనిపించవచ్చు. పలు ఆకులను పంట గైడ్‌తో పోల్చండి.', 'भूरे धब्बे अंडाकार हो सकते हैं और उनके सिरे गोल होते हैं। कई पत्तियों की तुलना फसल गाइड से करें।']],
      [/hispa|హిస్పా|हिस्पा/i, ['Look for narrow white streaks running parallel to the main vein. Check for scraping on the upper leaf surface.', 'ఆకు మధ్య ఈనెకు సమాంతరంగా తెల్లటి చారలు ఉన్నాయో చూడండి. ఆకు పైభాగంలో గీరిన గుర్తులను గమనించండి.', 'मुख्य नस के समानांतर सफेद धारियाँ देखें। पत्ती की ऊपरी सतह पर खुरचने के निशान जाँचें।']],
      [/healthy|ఆరోగ్య|स्वस्थ/i, ['Healthy is the closest of four model labels. Other problems may still be present.', 'మోడల్ గుర్తించే నాలుగు వర్గాల్లో ఆరోగ్యంగా ఉన్న వర్గానికి ఇది దగ్గరగా ఉంది. ఇతర సమస్యలు ఉండవచ్చు.', 'मॉडल की चार श्रेणियों में स्वस्थ सबसे नज़दीकी अनुमान है। दूसरी समस्याएँ हो सकती हैं।']],
      [/scan|photo|స్కాన్|ఫోటో|स्कैन|फोटो/i, ['Close the chat. Take a sharp photo of rice leaves in daylight and choose Upload photo or Take a picture. Review the closest match with a crop expert.', 'చాట్ మూసి పగటి వెలుతురులో వరి ఆకుల ఫోటో తీయండి. Upload photo లేదా Take a picture ఎంచుకోండి. ఫలితాన్ని వ్యవసాయ నిపుణుడితో నిర్ధారించుకోండి.', 'चैट बंद करें। दिन की रोशनी में धान की पत्तियों की साफ तस्वीर लें। Upload photo या Take a picture चुनें। परिणाम की पुष्टि कृषि विशेषज्ञ से करें।']]
    ].find(([pattern]) => pattern.test(question))
    if (!match) return ''
    return ['Crop guide · Gemini unavailable', 'పంట గైడ్ · జెమినీ అందుబాటులో లేదు', 'फसल गाइड · जेमिनी उपलब्ध नहीं है'][i] + '\n' + match[1][i]
  }
  async function ask(text) {
    text = text.trim();
    if (!text || active || rec) return
    silence();
    input.value = '';
    notice.textContent = ''
    const controller = active = new AbortController();
    controls()
    bubble(text, true);
    const answer = bubble(c[19]);
    let reply = ''
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          lang: lang.value,
          field: fieldContext,
          messages: [...history, text]
        }),
        signal: controller.signal
      })
      if (!response.ok || !response.headers.get('content-type')?.startsWith('text/plain')) throw Error(String(response.status))
      const reader = response.body.getReader(),
        decoder = new TextDecoder()
      while (true) {
        const {
          done,
          value
        } = await reader.read()
        if (controller !== active) return
        reply += decoder.decode(value, {
          stream: !done
        });
        answer.textContent = reply;
        feed.scrollTop = feed.scrollHeight
        if (done) break
      }
      if (!reply.trim()) throw Error()
      history = [...history, text, reply.slice(0, 2000)].slice(-6)
      speak(reply)
    } catch (err) {
      if (controller !== active) {
        if (!reply) answer.remove();
        return
      }
      const local = !reply && guideAnswer(text)
      if (local) {
        answer.textContent = local;
        feed.scrollTop = feed.scrollHeight;
        speak(local);
        return
      }
      answer.textContent = (reply ? reply + '\n' : '') + c[err.message === '503' ? 10 : err.message === '429' ? 11 : 12]
      if (!input.value) input.value = text
      feed.scrollTop = feed.scrollHeight
    } finally {
      if (active === controller) {
        active = null;
        controls()
      }
    }
  }
  mic.onclick = () => {
    if (rec) {
      rec.stop();
      return
    }
    silence()
    try {
      const r = rec = new Recognition();
      r.lang = lang.value;
      r.interimResults = true
      const prefix = input.value.trim()
      r.onresult = e => {
        if (rec === r) input.value = [prefix, e.results[0][0].transcript].join(' ').trim().slice(0, 800)
      }
      r.onerror = () => {
        if (rec === r) notice.textContent = c[8]
      }
      r.onend = () => {
        if (rec === r) {
          rec = null;
          if (notice.textContent === c[7]) notice.textContent = '';
          controls()
        }
      }
      notice.textContent = c[7];
      controls();
      r.start()
    } catch {
      rec = null;
      notice.textContent = c[8];
      controls()
    }
  }
  el('form').onsubmit = e => {
    e.preventDefault();
    ask(input.value)
  }
  input.onkeydown = e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      ask(input.value)
    }
  }
  stop.onclick = cancel;
  lang.onchange = init;
  el('.clear').onclick = init
  sound.onchange = () => {
    if (!sound.checked) silence();
    else speak([...feed.querySelectorAll('.bubble:not(.mine)')].at(-1)?.textContent || c[13])
  }
  document.addEventListener('paddy:scan', init)
  document.getElementById('reset').addEventListener('click', init)
  document.addEventListener('paddy:plan', event => {
    const { lang: locale, context, question } = event.detail
    lang.value = locale
    init()
    fieldContext = context
    box.showModal()
    ask(question)
  })
  launch.onclick = () => {
    scanOption();
    box.showModal()
  }
  el('.close').onclick = () => box.close();
  box.onclose = cancel
  tts?.getVoices();
  init()
})()
