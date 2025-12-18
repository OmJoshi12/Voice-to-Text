import React from 'react'

function Card({ title, children }) {
  return (
    <div className="rounded-3xl border border-border/10 bg-surface/60 p-6">
      <div className="text-sm font-semibold text-primary">{title}</div>
      <div className="mt-2 text-sm leading-relaxed text-secondary">{children}</div>
    </div>
  )
}

export default function HelpScreen() {
  return (
    <div className="h-full w-full">
      <div className="mx-auto w-full max-w-[980px] px-8 py-10">
        <div className="mb-6">
          <div className="text-xs font-medium tracking-[0.16em] text-secondary/80">HELP</div>
          <div className="mt-2 text-xl font-semibold text-primary">About</div>
          <div className="mt-1 text-sm text-secondary">
            This is a Wispr Flow–inspired UI clone built with React + Tailwind + Framer Motion.
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Card title="Dictation">
            Use the microphone button to start a simulated dictation session. The waveform and transcript
            preview update live.
          </Card>
          <Card title="History">
            Every dictation is saved locally. Browse your previous transcripts and copy them with one click.
          </Card>
          <Card title="Floating Window">
            Toggle the floating overlay from Dictation or via the shortcut. In a full Tauri build this can be
            always-on-top.
          </Card>
          <Card title="Shortcuts">
            Shortcut editing is intentionally UI-only in this build. Later we’ll wire it to global shortcuts via
            Tauri.
          </Card>
        </div>

        <div className="mt-6 rounded-3xl border border-border/10 bg-overlay/5 p-6 text-sm text-secondary">
          Note: Your original Deepgram streaming implementation still exists in the codebase. This UI mode is
          currently running a simulated “streaming transcript” for UX fidelity.
        </div>
      </div>
    </div>
  )
}
