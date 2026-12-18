# Development and deployment

[Project home](../README.md) · [Architecture](architecture.md)

## Local scanner

From the repository root, serve only the web directory.

```bash
python -m http.server 8000 --bind 127.0.0.1 --directory web
```

Visit [localhost:8000](http://localhost:8000). Opening the HTML directly from disk can block the weight fetch. Keep local secrets outside any directory served by a static server.

## Deploy the web app

1. Import the repository into Vercel. Select the intended branch and set **Root Directory** to `web`.
2. Choose **Other** as the framework preset and leave build and output overrides unset. The files are already browser-ready. Vercel handles `api/chat.js` as a Node.js function.
3. Create a [Gemini key](https://aistudio.google.com/apikey) for your own project. Add `GEMINI_API_KEY` as a **Secret** in Vercel for the intended environment. Use separate credentials if enabling preview deployments.
4. Optionally set `GEMINI_MODEL`. The default is `gemini-3.1-flash-lite`. A replacement must support the generation settings in the handler.
5. Deploy again after changing environment variables. Test a custom question on the deployed HTTPS domain to distinguish a live response from the local guide.

The [environment template](../web/.env.example) lists names only. Do not commit keys, put them in client code or include them in issue screenshots. Vercel and Gemini usage limits are independent.

## Rebuild the CNN binary

Use a full checkout or add the original checkpoint directory with `git sparse-checkout add model`. In a Python virtual environment, run the following commands from the repository root.

```bash
python -m pip install numpy h5py
python tools/export_cnn.py
git diff --stat -- web/assets/models/leaf.bin
```

The exporter reads `model/cnn_weights.hdf5` and replaces `web/assets/models/leaf.bin`. With the original checkpoint the output should match the committed binary. Review any difference before committing it.

## Release checks

- Run `node --test tests/chat.test.cjs tests/model.test.cjs tests/care.test.cjs` with Node.js 22 or later.
- Open all six sample photos. In display order, the current model's closest matches are leaf blast, brown spot, healthy, hispa damage, brown spot and healthy. These are regression examples, not ground-truth annotations.
- Upload a supported photo. Check reset, an unsupported file, and the size limit.
- Check gallery and camera access on a phone, then keyboard navigation on desktop.
- Ask a new question in each language. Verify the reply, follow-up context, cancellation, clear action and optional speech controls.
- Confirm that the network request to the chat function contains only locale, text and optional care-plan metadata. Check the scanner still works without a Gemini key.
- Update the [screenshots](screenshots/) when the UI changes. Keep credentials and personal images out of captures.
