<div align="center">
  <h1>PaddyLens</h1>
  <p>Scan a rice leaf in your browser. Ask follow-up questions in English, తెలుగు or हिन्दी.</p>
  <p>
    <a href="https://paddylens-vamshi.vercel.app/"><strong>Open live demo ↗</strong></a> &nbsp;·&nbsp;
    <a href="#quick-start">Quick start</a> &nbsp;·&nbsp;
    <a href="docs/architecture.md">Architecture</a> &nbsp;·&nbsp;
    <a href="docs/development.md">Developer guide</a>
  </p>
</div>

[![PaddyLens home screen with a photo drop zone, six sample photos and the chat launcher](docs/screenshots/paddylens-home.jpg)](https://paddylens-vamshi.vercel.app/)

## Try a scan

1. Open the [live demo](https://paddylens-vamshi.vercel.app/) and choose the first sample, or upload a clear rice leaf photo in JPG, PNG or WebP format up to 10 MB.
2. Compare the scores for **leaf blast**, **brown spot**, **hispa damage** and **healthy**. Use **Compare symptoms** to check the visible marks against the crop guide.
3. Open **Ask PaddyLens** and select **Explain my scan**. Review the suggested question before sending it. The assistant receives the label as text. The photo stays on your device.

| Model output | Crop guide |
| :---: | :---: |
| ![First sample with leaf blast ranked first at 78.4 percent](docs/screenshots/paddylens-result.jpg) | ![Crop guide comparing the appearance of three types of rice leaf damage](docs/screenshots/paddylens-guide.jpg) |

The first sample illustrates why the full score distribution matters. Leaf blast ranks first at 78.4%, while healthy still receives 21.1%. These values describe one prediction. They do not measure overall model accuracy.

> [!IMPORTANT]
> The classifier always picks one of four labels, even for an unrelated photo. It cannot rule out other conditions. Confirm suspected damage with a local agricultural expert before choosing a treatment.

## Farmer care plan

After a scan, select English, తెలుగు or हिन्दी under **What should I do next?** Choose the growth stage and describe whether the field symptoms match. Select **Ask Gemini for a care plan** for field checks, practical prevention steps and a spray decision. This starts a fresh discussion and sends the label, rounded score, sample flag and selected field details. The photo stays on the device.

The advice card works even when chat is unavailable. It distinguishes insect damage from fungal disease and flags a symptom mismatch or approaching harvest. An Indian label example is shown only under limited conditions for discussion with an agricultural officer. A high score alone never establishes a diagnosis or a need to spray.

[Blast guidance](https://www.knowledgebank.irri.org/training/fact-sheets/pest-management/diseases/item/blast-leaf-collar) · [Brown spot guidance](https://agritech.tnau.ac.in/expert_system/paddy/cpdisbrownspot.html) · [Rice hispa guidance](https://agritech.tnau.ac.in/expert_system/paddy/cppests_ricehispa.html) · [Indian label reference](https://ppqs.gov.in/sites/default/files/azoxystrobin_16.7_tricyclazole_33.3_sc93fcrystal_crop_protection_ltd_1-merged.pdf#page=12)

## Ask PaddyLens

<img align="right" src="docs/screenshots/paddylens-chat.jpg" alt="A Telugu conversation about photographing rice leaves" width="250">

The assistant streams replies as Gemini generates them. Choose a language, type a question or dictate it, then edit the text before sending. Enable read-aloud to hear replies on supported devices.

Try asking the same question in three languages.

- **English** — How should I photograph a rice leaf?
- **తెలుగు** — వరి ఆకుల ఫోటో ఎలా తీయాలి?
- **हिन्दी** — धान की पत्ती की फोटो कैसे लें?

The browser sends the question and up to three recent exchanges to the chat service. Voice recognition may use the browser's speech provider. Available voices vary by device.

If Gemini is unavailable, the assistant can answer a small set of common questions from a labeled local guide.

<br clear="right">

## Quick start

The scanner runs from a static HTTP server. Use Git and Python 3.10 or newer. A sparse checkout downloads the web app without the training dataset.

```bash
git clone --filter=blob:none --sparse https://github.com/Vamshi-2404/paddydisease.git
cd paddydisease
git sparse-checkout set web tests tools docs
python -m http.server 8000 --bind 127.0.0.1 --directory web
```

Open [localhost:8000](http://localhost:8000) and select a sample. The scanner needs neither an API key nor a Python ML installation. The static server does not run the Gemini endpoint.

For **live chat**, follow the [Vercel setup](docs/development.md#deploy-the-web-app). For the original **Tkinter application**, see the [desktop guide](desktop/README.md).

## How it works

| Component | Implementation | Where it runs |
| --- | --- | --- |
| [Image classifier](web/js/model.js) | JavaScript CNN with a 330,456-byte weight file | Browser |
| [Scanner](web/js/scanner.js) | Camera, file picker, drag and drop, score display | Browser |
| [Assistant](web/js/chat.js) | Streaming text, voice controls and local guide | Browser |
| [Chat endpoint](web/api/chat.js) | Node.js function calling Gemini with a server-side secret | Vercel |
| [Model experiments](desktop/PaddyDisease.py) | Python, Tkinter, Keras and OpenCV | Desktop |

The [architecture notes](docs/architecture.md) cover the model layout, class order, chat request format and privacy boundaries.

## Repository guide

| Path | Contents |
| --- | --- |
| [web/](web/) | Deployable site, API, styles, scripts, sample photos and exported CNN |
| [desktop/](desktop/) | Original training and comparison interface, dependencies and Windows launcher |
| [tools/](tools/) | Keras checkpoint exporter |
| [tests/](tests/) | Offline tests for inference, bundled samples and chat streaming |
| [docs/](docs/) | Screenshots, technical notes and [original reports](docs/reports/) |
| [Dataset/](Dataset/) · [model/](model/) · [testImages/](testImages/) | Original training images, checkpoints, cached arrays and desktop examples |

## Verification

Run the checks from the repository root with Node.js 22 or newer. They use the bundled weights and a simulated Gemini stream. No API key or network access is required.

```bash
node --test tests/chat.test.cjs tests/model.test.cjs tests/care.test.cjs
```

See [development and deployment](docs/development.md) for the model export procedure and manual release checks.

---

Maintained by [Gundagoni Vamshi](https://github.com/Vamshi-2404) · [Report an issue](https://github.com/Vamshi-2404/paddydisease/issues)

© 2026 Vamshi. All rights reserved.
