# PaddyLens architecture

[Project home](../README.md) · [Development](development.md)

## Two independent paths

```mermaid
flowchart TD
  A[Photo or sample] --> B[Resize and normalize]
  B --> C[Browser CNN]
  C --> D[Four class scores]
  D --> E[Crop guide]
  D -->|Optional care plan| K1[Scan metadata and field details]
  K1 --> H
  D -->|Optional label only| F[Editable question]
  G[Typed or dictated text] --> F
  F -->|Send| H[Vercel chat function]
  H --> I[Gemini]
  I -->|Streaming text| H
  H --> J[Chat panel]
  J --> K[Optional read-aloud]
```

The web scanner never submits image bytes to the chat endpoint. A scan can finish even if the Gemini key is missing. The browser still needs access to the site assets and the CNN weights.

## Inference

[model.js](../web/js/model.js) reads the photo through a canvas, samples a 32 × 32 grid with bilinear interpolation, uses BGR channel order to match OpenCV and scales channel values by 255 into the 0–1 range.

| Stage | Output shape | Operation |
| --- | --- | --- |
| Input | 32 × 32 × 3 | BGR image |
| Block 1 | 16 × 16 × 25 | 5 × 5 convolution, ReLU, max pooling |
| Block 2 | 4 × 4 × 50 | 5 × 5 stride-2 convolution, ReLU, pooling, batch normalization |
| Block 3 | 1 × 1 × 70 | 3 × 3 stride-2 convolution, ReLU, pooling, batch normalization |
| Classifier | 4 | Flatten, two 100-unit ReLU layers, dense output and softmax |

The four output indices correspond to Blast, BrownSpot, Hispa and Normal in the desktop code. The UI displays Leaf blast, Brown spot, Hispa damage and Healthy in that order. Hispa is insect damage.

The [exporter](../tools/export_cnn.py) writes 82,614 little-endian float32 values. It folds each batch normalization layer into scale and offset vectors using epsilon 0.001. The binary contains no architecture metadata. Change the exporter and browser reader together when changing layer sizes.

The desktop prediction action uses ResNet101. The web app uses the smaller CNN. Their predictions can differ. No independent field accuracy estimate is claimed.

## Care plan

The optional `field` object supplies class index, rounded top score, sample flag, growth stage, symptom confirmation and an India checkbox. The server maps the indices to predefined descriptions. Each new scan resets chat context. Starting a care plan uses the selected language and clears previous messages.

The label example is gated to uploaded images with reported expert confirmation, India selected, a fungal match, tillering or booting/flowering, and a score of at least 70. The cutoff is a conservative UI filter, not a validated treatment threshold. The label must still be checked for exact crop stage, registration and harvest restrictions. The assistant is instructed to avoid generating pesticide names and dosages.

## Chat contract

The browser posts JSON to `/api/chat` on the same HTTPS origin. A sample body follows.

```json
{
  "lang": "en-IN",
  "messages": ["What should I look for on a rice leaf?"]
}
```

- Supported locales are `en-IN`, `te-IN` and `hi-IN`.
- The array alternates user and assistant text, beginning and ending with the user. It allows one to seven messages. User messages can contain 800 characters and assistant history entries 2,000.
- The [handler](../web/api/chat.js) reads the Gemini event stream and returns incremental UTF-8 plain text. It stops the upstream request after 35 seconds or when the connection closes.
- The client keeps conversation history in page memory. Clearing the conversation or changing languages resets that history. These actions do not delete data already sent to external providers.

| HTTP status | What to check |
| --- | --- |
| 400, 405, 415 | Locale, text length, alternating roles, POST method and JSON content type |
| 403 | Origin and host match, including HTTPS |
| 429 | Local request limit or Gemini quota |
| 502 | Upstream configuration, model availability or interrupted response |
| 503 | Missing server-side key |

The in-memory limiter allows ten requests per IP per minute per running function instance. Multiple instances and cold starts can reset or split these counts. Configure provider quotas and monitor usage before inviting heavy traffic.
