# Kissa: chats into anonymous cartoons

One file (`index.html`) that runs in any phone browser. No server, no database.

**Flow:** everyone ticks consent → record (or upload a phone-call recording) → Gemini writes an anonymous cartoon script → you review and fix it → AI voices or Babble voices → cartoon renders → everyone approves → export MP4 → share to WhatsApp.

## Put it online (5 minutes, free)
1. On GitHub, create a new **public** repo, e.g. `kissa`.
2. Upload `index.html` to it.
3. Go to Settings → Pages → Source: *Deploy from a branch* → `main` / root → Save.
4. Open `https://<your-username>.github.io/kissa/` on your phone. Use Share → *Add to Home Screen* to get an app icon.

It has to be served over https (GitHub Pages does that); the microphone won't work from a local file.

## Gemini key
- Get a free key at https://aistudio.google.com/apikey, open Kissa → Settings → paste → **Check key and pick models** → Save.
- The key is stored only in that phone's browser. Each friend can use their own key, or you can type yours into their phone. Never put the key in `index.html`.

## Free tier limits
- Script writing: generous free quota.
- AI voices: Google's free TTS quota is about **10 requests a day per project**. One 2-person cartoon uses 1 request; 3–4 people use 2–3 (Gemini voices at most 2 speakers per request).
- When that runs out, switch to **Babble** voices. They're free, unlimited, offline, and the most anonymous option.

## Transcription (default: on the phone, free)
- **On this phone (default):** Whisper runs in the browser (transformers.js). It's free, unlimited, and the audio never leaves the phone. The first run downloads the model once: about 80 MB for Fast, about 250 MB for Accurate (Settings). After that it's cached. Only the text transcript goes to Gemini to write the script, which uses very few tokens.
- **Gemini (better Hinglish):** sends the audio to Gemini instead. It's more accurate on mixed-language speech and figures out who is talking from the voices, but it uses audio tokens.
- Whisper on a phone is weaker on Hinglish than Gemini, and it doesn't tell speakers apart (the script writer infers turns from context). Setting **Main language** helps a lot.
- Formats Safari can't read are converted on the phone with ffmpeg.wasm (a one-time 32 MB download, in `vendor/ffmpeg`).

## Privacy, straight
- In on-phone mode the audio never leaves the device; in Gemini mode it's sent once. Either way it's dropped from memory once the script is written. Kissa never saves the recording or the transcript.
- Names in your "double-check" list are replaced with [name] on the phone before the transcript is sent.
- No speaker labels exist anywhere. Turns are tracked only as A/B/C/D inside the running page, and characters are shuffled each time.
- **Free tier:** Google may use what you send to improve its products, and human reviewers may see it. Fine for testing with your own chats. **Before friends use it for real, turn on billing** for the key's Google Cloud project; paid use isn't used for training. It costs roughly a few cents per video.
- The optional "names to double-check" list never leaves the phone. It catches names the AI missed.

## Known limits (v0)
- Video export records in real time (a 60 s cartoon takes about 65 s), so keep the tab open while it runs. iPhone exports MP4; some Android browsers export WebM, which WhatsApp also accepts.
- In AI-voice mode, who-speaks-when inside one voice clip is estimated from pauses. It's usually right, but now and then a mouth may start a beat early.
- Uploads over about 7 minutes go through Google's file upload. If the browser blocks that, trim the clip.
- Model names change often, so use **Check key and pick models** rather than typing them.
