# GymLog PWA

Offline-first personal workout tracker with a configurable AI coach. Workout records are stored locally in the browser. AI is optional; logging, history and the equipment-based planner do not require an AI account or internet connection.

## Run locally

Use a local web server (service workers do not work from a `file://` URL):

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000>.

## Install on iPhone

1. Deploy the contents of this folder to a HTTPS host (GitHub Pages is a free option).
2. Open the deployed site in Safari on iPhone.
3. Tap **Share → Add to Home Screen**.
4. Launch GymLog from the Home Screen icon.

## Optional AI Coach setup

The default hosted model is `openai/gpt-oss-20b` through Groq. The model weights are available under Apache 2.0. Groq provides the inference hosting; its free-tier availability and quotas can change, so check the current limits in your Groq Console. The app continues to work without AI or when the AI quota is exhausted.

### 1. Create a Groq API key

Create an API key in the Groq Console. **Do not put this key into the PWA, GitHub repository, or browser settings.** It belongs only in the Cloudflare Worker secret store.

### 2. Deploy the Worker gateway

Install Wrangler and authenticate:

```bash
npm install -g wrangler
wrangler login
```

The project is preconfigured for your GitHub Pages origin: `https://hrs-bit.github.io`. The origin intentionally excludes the repository path `/gymlog-ai`.

Generate a long personal access token:

```bash
openssl rand -hex 32
```

Keep the generated token somewhere safe. Then add both secrets:

```bash
wrangler secret put GROQ_API_KEY
wrangler secret put APP_ACCESS_TOKEN
```

Paste the Groq key when prompted for `GROQ_API_KEY` and the generated random token when prompted for `APP_ACCESS_TOKEN`. Deploy:

```bash
wrangler deploy
```

Wrangler prints your Worker URL, typically `https://gymlog-ai-gateway.<your-subdomain>.workers.dev`.


### GitHub Actions secrets (optional automated Worker deployment)

A `.env.example` and `.dev.vars.example` are included as templates. Copy `.dev.vars.example` to `.dev.vars` only for local Worker development; `.dev.vars` is ignored by Git. **Never commit a real `.env`, `.dev.vars`, Groq key, or access token.** GitHub Pages serves static files and cannot securely read private `.env` values.

For automatic Worker deployment from GitHub, open **Repository → Settings → Secrets and variables → Actions → New repository secret** and add these four secrets:

- `CLOUDFLARE_API_TOKEN` — a Cloudflare API token with permission to deploy Workers.
- `CLOUDFLARE_ACCOUNT_ID` — your Cloudflare account ID.
- `GROQ_API_KEY` — your Groq API key.
- `APP_ACCESS_TOKEN` — the same long random access token entered in GymLog's AI connection settings.

Then run **Actions → Deploy GymLog AI Worker → Run workflow**. The workflow transfers the two application secrets directly into Cloudflare Workers; it does not place them in the website bundle or repository files.

### 3. Connect the PWA

In GymLog, open **Coach → AI connection**. Enter the Worker URL (append `/coach` if desired; the Worker accepts requests on its route) and the same personal access token used for `APP_ACCESS_TOKEN`. Tap **Save AI connection**.

When asking the AI a question, tick **Include my workout history...** only when you want to send your selected equipment, recent workout log, recent weight entries, measurements and saved plan. If it is unticked, only your message is sent. The Groq API key is never sent to the browser.

### Security notes

- The Groq API key is stored as a Cloudflare Worker secret, not in the static site.
- The PWA stores the personal Worker access token in this browser's local storage. Do not share your device or export this token into code.
- CORS origin checking is an additional browser safeguard, not a substitute for the personal access token.
- Avoid sending sensitive medical information. AI-generated fitness guidance can be wrong; review recommendations and do not treat the coach as a medical professional.
- The AI provider receives the message and any context you choose to share. Read its current data-retention terms before use.

## Data and backups

Workout records and AI conversation history are saved in local browser storage. Export a JSON backup regularly. Clearing Safari website data can erase local records. The Worker URL and personal access token are stored separately from the workout backup and are not included in the exported JSON.
