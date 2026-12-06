# কথা (Kotha) — Tech Stack, in Plain English

**What Kotha is:** a voice-first Bangla mobile app for practicing bKash-style money tasks
(send money, cash out, pay bill, check balance). You talk to it in Bangla, it talks back,
and it does the task — no typing needed.

This doc explains, in simple terms, **what tools we used, why, and what each one does**, so
anyone reading it can answer basic questions about the app.

---

## Summary table

| Layer | What we used | Its job (plain English) | Why this one |
|---|---|---|---|
| App screens | **React + Vite + TypeScript** | Draws the buttons, pages, and text you see | Fast, popular, easy to build UIs |
| Mobile app | **Capacitor** | Wraps the web app into a real Android APK | Reuse the same web code as a phone app |
| Fingerprint login | **capacitor-native-biometric** | Unlocks the app with your fingerprint, no PIN | Uses Android's built-in secure fingerprint |
| Backend (brain) | **Node.js + Express** | The server that handles logic, accounts, money | Simple, fast, one language (JS) front-to-back |
| Database | **sql.js (SQLite)** | Remembers accounts, balances, transactions | Lightweight; survives restarts on a saved disk |
| Speech → Text (STT) | **Google Cloud Speech (bn-BD)** | Understands your spoken Bangla | Best accuracy for **Bangladeshi** Bangla |
| Text → Speech (TTS) | **Google Cloud TTS (Chirp3-HD)** | Speaks replies in a natural Bangla voice | Fast (~1s) and one consistent voice |
| Understanding commands | **Fuzzy match + AI helper (gpt-4o-mini)** | Figures out what you meant ("send money" etc.) | Handles typos/variations in speech |
| Hosting | **Render (cloud)** | Runs the server on the internet 24/7 | Always-on, simple deploys, keeps data saved |

---

## The pieces, one by one

### Frontend (what you see) — React + Vite
React builds the screens. Vite bundles it fast. It's just a web page under the hood.

### Mobile wrapper — Capacitor
Instead of writing a separate Android app, Capacitor takes our web app and puts it inside a
real Android APK (a "WebView"). **One codebase → runs on the phone.** It also gives the web
code access to phone features like the microphone and the fingerprint sensor.

### Login — Fingerprint only (capacitor-native-biometric)
No password to remember. Your account is tied to your fingerprint, stored safely in Android's
secure keystore. First time you make an account (name + number); after that, one touch = in.

### Backend — Node.js + Express
The "brain" on the server. Same language as the frontend (JavaScript/TypeScript), so the whole
project is one language — simpler to build and maintain. Express handles the requests (login,
send money, get the spoken reply, etc.).

### Database — sql.js
A tiny database that stores accounts, balances, and transaction history. On the cloud it's saved
to a persistent disk, so your account and balance **survive server restarts**.

### Voice IN — Speech-to-Text (Google Cloud, `bn-BD`)
When you talk, your voice is streamed live to Google's Bangla speech engine, which turns it into
text in **real time** (word by word, using a WebSocket + gRPC stream). We use `bn-BD` because it's
tuned for **Bangladeshi** Bangla. *(OpenAI `gpt-4o-transcribe` is kept as a backup.)*

### Voice OUT — Text-to-Speech (the Cartesia → Google story)
This is the part we changed, so it's worth explaining:

- **First we used Cartesia** (model **Sonic-3**, voice "Pooja"). Why? It had the most **natural,
  Bangladeshi-sounding** Bangla voice available.
- **The problem:** it got very slow — sometimes **~20 seconds** to speak one line, and it would
  randomly fall back to other voices, so the **tone kept changing** between sentences.
- **So we switched to Google Cloud TTS** (voice **`bn-IN-Chirp3-HD-Aoede`**). It speaks the same
  line in **~1 second**, and it's always the **same voice** (we retry Google itself instead of
  jumping to a different voice). Trade-off: Google only has **Indian** Bangla (`bn-IN`), so the
  accent is slightly less Bangladeshi than Cartesia — but it's fast and consistent.

### Understanding what you said
First a **fuzzy matcher** compares your words to known commands (so small mispronunciations still
work). If it's unsure, a small AI model (**gpt-4o-mini**) decides what you meant.

### Hosting — Render
The server runs on Render in the cloud, always-on (no cold starts), with a saved disk so accounts
persist. We push code to GitHub and Render deploys it automatically.

---

## How performance improved

- **Voice reply: ~20s → ~1s.** Switching TTS from Cartesia to Google Cloud removed the long hang.
- **Consistent voice.** Retrying Google (instead of switching providers) stopped the tone from
  jumping around mid-conversation.
- **Real-time listening.** Streaming speech-to-text (live) instead of "record → upload → wait"
  makes turn-taking feel like a conversation.
- **Snappier turn-taking.** After you stop talking it reacts in ~0.55s (was ~0.9s).
- **Instant login.** Fingerprint goes straight in; no server round-trip for a password, and a
  12-second safety timeout means it never freezes on the loading spinner.
- **Correct audio routing.** The reply always plays on the **loudspeaker** (earlier it sometimes
  went to the quiet earpiece and sounded silent).

---

## One-line cheat sheet

> Kotha is a **React web app wrapped by Capacitor** into an Android APK, talking to a
> **Node.js/Express** server on **Render**, using **Google Cloud** for both understanding speech
> (`bn-BD`) and speaking replies (Chirp3-HD), with **fingerprint** login and a small **SQLite**
> database. We started TTS on **Cartesia Sonic-3** for a natural Bangladeshi voice but moved to
> **Google** because it was ~20× faster and more consistent.
