# Voice Studio (Tauri + Deepgram)

A **Wispr Flow–inspired** voice dictation desktop app UI with real-time speech-to-text powered by **Deepgram Realtime WebSocket**.

It captures microphone audio, streams **16kHz PCM (linear16)** to Deepgram, displays **interim + final** transcripts, and saves completed dictations to **History**.

## Video Demonstration

Watch the full project demo here:  
[Project Demo Video](https://drive.google.com/file/d/1q4UwTWUs26TeexSMz9DydJ_xhs_QcyGj/view?usp=sharing)


## Tech Stack

- **Tauri (v1)**: cross-platform desktop shell
- **React + Vite**: UI
- **Tailwind CSS**: styling
- **Framer Motion**: animations
- **Deepgram Realtime API (WebSocket)**: transcription

## Features

- **Dictation**
  - Live interim + final transcript
  - Mic button + visual state feedback
  - Floating recorder overlay
- **History**
  - Completed transcripts saved locally (localStorage)
  - Copy/delete
- **Shortcuts**
  - Global hotkey handling in-app (config UI)
- **Settings**
  - Light/dark mode toggle
  - Appearance variants (Midnight / Obsidian / Graphite)
- **Error handling**
  - Missing API key, mic permission denial, audio blocked, Deepgram connection errors

## Setup

### 1) Install Node dependencies

```bash
npm install
```

### 2) Configure Deepgram API key

Create a file named `.env` in the project root (same folder as `package.json`).

```bash
VITE_DEEPGRAM_API_KEY=YOUR_KEY_HERE
```

Security note: this is a client-side desktop app, so the key is accessible to anyone with access to the app bundle. Use a restricted key.

After changing `.env`, you must **restart** the dev server / Tauri dev.

### 3) Windows prerequisites (required for Tauri)

On Windows you typically need:

- **Rust toolchain** (Cargo)
- **Visual Studio Build Tools** with **Desktop development with C++** (MSVC + Windows SDK)

If `tauri dev` fails with compiler/linker errors, install the MSVC toolchain.

## Run

### Web Dev (browser)

```bash
npm run dev
```

Vite runs on:

- `http://localhost:5173`

### Desktop Dev (Tauri)

```bash
npm run tauri:dev
```

This runs Vite (port **5173**) and launches the Tauri desktop window.

## Build (Desktop Release)

```bash
npm run tauri:build
```

## Theming

- **Color mode**: `dark` / `light` (applied via `html.theme-dark` and `html.theme-light`)
- **Appearance variants**: `Midnight` / `Obsidian` / `Graphite` (applied via `html[data-variant="..."]`)
- Theme tokens are CSS variables in `src/styles/index.css` and are consumed via Tailwind colors.

## Architecture (Separation of Concerns)

- **App state**: `src/state/appStore.js`
  - Navigation, settings, transcript history, overlay, recording UI state
  - Persistence via localStorage
- **Screens**: `src/screens/`
  - Dictation / History / Shortcuts / Settings / Help
- **UI components**: `src/components/`
  - Sidebar, MicButton, Waveform, Transcript views, FloatingRecorder, SettingsPanel, etc.
- **Audio capture**: `src/audio/recorder.js`
  - `getUserMedia()` for permission + mic stream
  - `ScriptProcessorNode` for chunking
  - Resample to **16kHz** and convert to **16-bit PCM (linear16)**
- **Deepgram streaming**: `src/services/deepgram.js`
  - WebSocket connection to `wss://api.deepgram.com/v1/listen`
  - Streams PCM16 chunks
  - Parses interim/final transcript events
- **Orchestration/state**: `src/hooks/useRecorder.js`
  - Connect/disconnect lifecycle
  - Session safety (avoids late events updating UI)
  - User-friendly error messages

## Troubleshooting

### No transcription / no text appears

- Confirm `.env` contains `VITE_DEEPGRAM_API_KEY=...` and you **restarted** `npm run dev` / `npm run tauri:dev`.
- In Dictation, check the subtitle for connection state:
  - `connecting` then `open` is expected
  - If it stays `closed` or shows an error banner, follow the message
- On Windows, check:
  - Settings → Privacy & security → Microphone → allow desktop apps
  - Ensure the correct input device is selected

### “No audio detected from your microphone”

- Click the app window once before starting dictation (some environments block audio until user gesture).
- Ensure microphone access is allowed.

### Tauri `generate_context!()` icon error

If you ever see an icon decode error, delete `src-tauri/icons/icon.ico` and rerun `npm run tauri:dev`.

### Port already in use

This project uses port **5173** in development. If you need to change it, update all three:

- `vite.config.js`
- `src-tauri/tauri.conf.json` (`build.devPath`)
- restart dev

## Known Limitations / Notes

- **True “insert into other apps” (system-wide typing)** is not implemented. The app provides **Copy to clipboard** as the minimal “insert” workflow.
- `ScriptProcessorNode` is deprecated but widely supported and sufficient for an interview-quality implementation.
- Mic processing (AGC/Noise suppression) may vary per OS/driver.

## Deliverables (for the assignment)

- **Repository**: this codebase + this README
- **Demo video**: screen recording showing
  - microphone permission
  - press/hold to talk
  - realtime transcript appearing
  - copy/clear controls

## Project Structure

```text
src/
  components/
  audio/
  services/
  hooks/
  screens/
  state/
  styles/
  App.jsx
  main.jsx
src-tauri/
  src/main.rs
  tauri.conf.json
  Cargo.toml
```
