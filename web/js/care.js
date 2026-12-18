// Curated field checks are available before a chat request and during outages.
;(() => {
  const languages = ['en-IN', 'te-IN', 'hi-IN']
  const copy = [
    {
      title: 'What should I do next?', spray: 'Should I spray?', plan: 'Ask Gemini for a care plan',
      stage: 'Crop stage', stages: ['Unsure', 'Nursery', 'Tillering', 'Booting or flowering', 'Grain filling', 'Near harvest'],
      status: 'Field check', checks: ['Not checked', 'Symptoms match', 'Symptoms differ', 'Confirmed by a crop expert'],
      india: 'My field is in India', local: 'Local crop guide', demo: 'Sample photo · learning example only',
      privacy: 'Sends the scan label, score and selected details to Gemini. Your photo stays here.',
      mismatch: 'The symptoms differ. Hold off spraying. Photograph other affected leaves and ask a crop expert to identify the problem.',
      hold: 'Do not spray based on this score. Check several plants and get the cause confirmed before considering a fungicide.',
      confirmed: 'Ask a local crop expert whether a rice fungicide is needed at this stage. Check the exact label and time to harvest.',
      late: 'Hold off spraying near harvest. Check the mandatory waiting period with a local agriculture officer first.',
      label: 'Indian label example for discussion only. This is one premixed fungicide, not a mixing recipe. Verify local approval, stage, protective equipment, re-entry and harvest intervals with an agriculture officer. Follow the current pack label.',
      reference: 'Indian government label (PDF)', question: 'How can I reduce this problem? Is a spray needed?',
      tips: [
        'Look for pointed spots with pale centres. Avoid excess nitrogen and ask about splitting the next fertilizer application.',
        'Check for oval brown spots. Look for water stress and review soil nutrition before adding fertilizer.',
        'Check fresh white streaks for spiny beetles or leaf mines. Collect beetles with a hand net and avoid excess fertilizer.',
        'Check new leaves and nearby plants regularly. If damage appears, take a new photo and get the cause checked.'
      ],
      hispa: 'Hispa is an insect. Fungicides will not help. Ask a local officer to check pest counts against the action threshold before considering a rice hispa insecticide.',
      healthy: 'No preventive spray is justified by this result alone. Other problems may still be present.'
    },
    {
      title: 'తర్వాత ఏం చేయాలి?', spray: 'మందు పిచికారీ చేయాలా?', plan: 'జెమినీ సలహా పొందండి',
      stage: 'పంట దశ', stages: ['తెలియదు', 'నారుమడి', 'పిలకలు వేసే దశ', 'చిరుపొట్ట లేదా పూత', 'గింజ నిండే దశ', 'కోతకు దగ్గరగా'],
      status: 'పొలంలో పరిశీలన', checks: ['ఇంకా చూడలేదు', 'లక్షణాలు సరిపోతున్నాయి', 'లక్షణాలు వేరుగా ఉన్నాయి', 'వ్యవసాయ నిపుణుడు నిర్ధారించారు'],
      india: 'నా పొలం భారతదేశంలో ఉంది', local: 'పంటపై మరింత సమాచారం', demo: 'నమూనా ఫోటో · అవగాహన కోసం మాత్రమే',
      privacy: 'ఫలితం, స్కోరు, మీరు ఎంచుకున్న వివరాలు మాత్రమే జెమినీకి వెళ్తాయి. ఫోటో ఇక్కడే ఉంటుంది.',
      mismatch: 'లక్షణాలు వేరుగా ఉన్నాయి. ఇప్పుడే పిచికారీ చేయవద్దు. మరికొన్ని ఆకుల ఫోటోలు తీసి వ్యవసాయ నిపుణుడికి చూపించండి.',
      hold: 'స్కోరు ఆధారంగా మందు పిచికారీ చేయవద్దు. కొన్ని మొక్కలను పరిశీలించి కారణాన్ని నిర్ధారించుకోండి.',
      confirmed: 'ఈ దశలో శిలీంద్రనాశిని అవసరమా అని వ్యవసాయ అధికారిని అడగండి. లేబుల్, కోతకు మిగిలిన సమయం చూడండి.',
      late: 'కోత దగ్గరలో పిచికారీ ఆపండి. మందు వాడిన తర్వాత కోత వరకు ఎంత విరామం అవసరమో అధికారిని అడగండి.',
      label: 'అధికారితో చర్చించడానికి భారతీయ లేబుల్ ఉదాహరణ. ఇది తయారుగా వచ్చే ఒకే మందు. విడిగా కలపవద్దు. స్థానిక అనుమతి, పంట దశ, రక్షణ దుస్తులు, తిరిగి పొలంలోకి వెళ్లే సమయం, కోతకు విరామం నిర్ధారించుకోండి. ప్యాక్‌పై సూచనలు పాటించండి.',
      reference: 'భారత ప్రభుత్వ లేబుల్ (PDF)', question: 'ఈ సమస్య ఎలా తగ్గించాలి? మందు పిచికారీ అవసరమా?',
      tips: [
        'మధ్యలో తెల్లగా, చివరలు మొనదేలిన మచ్చలు చూడండి. నత్రజని అధికంగా వేయకండి. విడతలుగా వేసే విధానం గురించి అడగండి.',
        'అండాకార గోధుమ మచ్చలు చూడండి. నీటి కొరత ఉందేమో చూడండి. ఎరువులు వేసే ముందు నేలలో పోషకాల స్థితి పరీక్షించండి.',
        'తెల్లటి చారల దగ్గర ముళ్ల పురుగులు, ఆకులో సొరంగాలు చూడండి. చేతి వలతో పురుగులను సేకరించండి. అధిక ఎరువులు వద్దు.',
        'కొత్త ఆకులను, పక్క మొక్కలను గమనించండి. నష్టం కనిపిస్తే మళ్లీ ఫోటో తీసి కారణాన్ని నిర్ధారించుకోండి.'
      ],
      hispa: 'హిస్పా పురుగు. శిలీంద్రనాశినితో ఉపయోగం లేదు. పురుగుల సంఖ్యను బట్టి పురుగుమందు అవసరమా అని వ్యవసాయ అధికారిని అడగండి.',
      healthy: 'ఈ ఫలితం ఆధారంగా ముందస్తు పిచికారీ అవసరం లేదు. ఇతర సమస్యలు ఉండవచ్చు.'
    },
    {
      title: 'अब क्या करें?', spray: 'क्या छिड़काव करें?', plan: 'जेमिनी से सलाह लें',
      stage: 'फसल की अवस्था', stages: ['पता नहीं', 'नर्सरी', 'कल्ले निकलना', 'बाली बनना या फूल आना', 'दाना भरना', 'कटाई करीब है'],
      status: 'खेत की जाँच', checks: ['अभी जाँच नहीं की', 'लक्षण मिलते हैं', 'लक्षण अलग हैं', 'कृषि विशेषज्ञ ने पुष्टि की है'],
      india: 'मेरा खेत भारत में है', local: 'फसल गाइड', demo: 'नमूना फोटो · केवल सीखने के लिए',
      privacy: 'नतीजा, स्कोर और चुनी गई जानकारी जेमिनी को भेजी जाती है। फोटो यहीं रहती है।',
      mismatch: 'लक्षण अलग हैं। अभी छिड़काव न करें। अन्य प्रभावित पत्तियों की तस्वीरें कृषि विशेषज्ञ को दिखाएँ।',
      hold: 'केवल स्कोर देखकर छिड़काव न करें। कई पौधे जाँचें और फफूंदनाशक पर विचार करने से पहले कारण की पुष्टि करें।',
      confirmed: 'कृषि अधिकारी से पूछें कि इस अवस्था में धान पर फफूंदनाशक की जरूरत है या नहीं। लेबल और कटाई का समय जाँचें।',
      late: 'कटाई के करीब छिड़काव रोकें। कृषि अधिकारी से कटाई से पहले जरूरी प्रतीक्षा अवधि की पुष्टि करें।',
      label: 'चर्चा के लिए भारतीय लेबल का उदाहरण। यह एक तैयार मिश्रण है। अलग दवाएँ न मिलाएँ। स्थानीय अनुमति, फसल की अवस्था, सुरक्षा उपकरण, खेत में दोबारा प्रवेश और कटाई का अंतराल जाँचें। पैक का वर्तमान लेबल मानें।',
      reference: 'भारत सरकार का लेबल (PDF)', question: 'समस्या कैसे कम करूँ? क्या छिड़काव जरूरी है?',
      tips: [
        'हल्के बीच और नुकीले सिरों वाले धब्बे देखें। अधिक नाइट्रोजन न दें। खाद को किस्तों में देने के बारे में पूछें।',
        'अंडाकार भूरे धब्बे देखें। पानी की कमी जाँचें और खाद डालने से पहले मिट्टी के पोषक तत्वों की जाँच करें।',
        'सफेद धारियों पर काँटेदार भृंग और पत्ती में सुरंगें देखें। हाथ के जाल से भृंग पकड़ें। ज्यादा खाद न डालें।',
        'नई पत्तियाँ और आसपास के पौधे देखते रहें। नुकसान दिखे तो फिर फोटो लें और कारण की पुष्टि करें।'
      ],
      hispa: 'हिस्पा एक कीट है। फफूंदनाशक काम नहीं करेगा। कीटनाशक पर विचार करने से पहले स्थानीय अधिकारी से कीटों की संख्या और नुकसान की सीमा जँचवाएँ।',
      healthy: 'केवल इस नतीजे के आधार पर बचाव के लिए छिड़काव न करें। दूसरी समस्याएँ हो सकती हैं।'
    }
  ]
  const sources = [
    'https://www.knowledgebank.irri.org/training/fact-sheets/pest-management/diseases/item/blast-leaf-collar',
    'https://agritech.tnau.ac.in/expert_system/paddy/cpdisbrownspot.html',
    'https://agritech.tnau.ac.in/expert_system/paddy/cppests_ricehispa.html'
  ]
  const panel = document.getElementById('care')
  const pick = id => panel.querySelector('#' + id)
  let scan, ui
  function options(select, items) {
    const current = Math.max(0, select.selectedIndex)
    select.replaceChildren(...items.map((text, i) => new Option(text, String(i))))
    select.selectedIndex = current
  }
  function render() {
    if (!scan) return
    const index = pick('careLang').selectedIndex
    ui = copy[index]
    panel.lang = languages[index]
    for (const node of panel.querySelectorAll('[data-copy]')) node.textContent = ui[node.dataset.copy]
    options(pick('stage'), ui.stages)
    options(pick('check'), ui.checks)
    const k = scan.kind, status = pick('check').selectedIndex, stage = pick('stage').selectedIndex
    pick('careDemo').hidden = !scan.sample
    pick('fieldTip').textContent = ui.tips[k]
    pick('careSource').hidden = !sources[k]
    pick('careSource').href = sources[k] || '#'
    pick('sprayAdvice').textContent = status === 2 ? ui.mismatch : k === 3 ? ui.healthy :
      stage === 5 ? ui.late : k === 2 ? ui.hispa : status === 3 && scan.score >= 70 ? ui.confirmed : ui.hold
    pick('labelExample').hidden = !(k < 2 && scan.score >= 70 && status === 3 && [2, 3].includes(stage) && pick('india').checked && !scan.sample)
  }
  panel.onchange = render
  document.addEventListener('paddy:scan', event => {
    scan = event.detail
    pick('india').checked = false
    pick('stage').selectedIndex = pick('check').selectedIndex = 0
    render()
  })
  pick('careAsk').onclick = () => {
    const context = { ...scan, stage: pick('stage').selectedIndex, check: pick('check').selectedIndex, india: pick('india').checked }
    document.dispatchEvent(new CustomEvent('paddy:plan', { detail: {
      lang: panel.lang, context, question: ui.question + ' — ' + document.getElementById('label').textContent
    }}))
  }
})()
