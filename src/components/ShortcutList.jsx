import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../state/appStore'

function Keycap({ children }) {
  return (
    <span className="inline-flex items-center justify-center rounded-lg border border-border/15 bg-overlay/5 px-2 py-1 text-[11px] font-medium text-primary">
      {children}
    </span>
  )
}

function SplitKeys({ combo }) {
  const parts = useMemo(() => {
    return (combo || '')
      .split('+')
      .map((p) => p.trim())
      .filter(Boolean)
  }, [combo])

  return (
    <div className="flex flex-wrap gap-1.5">
      {parts.map((p, idx) => (
        <Keycap key={idx}>{p}</Keycap>
      ))}
    </div>
  )
}

function Row({ title, description, combo, onClickEdit }) {
  return (
    <div className="group flex items-center justify-between gap-6 rounded-3xl border border-border/10 bg-surface/60 px-6 py-5 transition hover:bg-overlay/5">
      <div>
        <div className="text-sm font-semibold text-primary">{title}</div>
        <div className="mt-1 text-sm text-secondary">{description}</div>
      </div>
      <div className="flex items-center gap-3">
        <SplitKeys combo={combo} />
        <motion.button
          type="button"
          className="rounded-xl border border-border/10 bg-transparent px-3 py-2 text-xs font-medium text-secondary opacity-0 transition group-hover:opacity-100 hover:bg-overlay/5"
          whileTap={{ scale: 0.98 }}
          onClick={onClickEdit}
        >
          Edit
        </motion.button>
      </div>
    </div>
  )
}

export default function ShortcutList() {
  const { state, actions } = useApp()
  const [editing, setEditing] = useState(null)

  const rows = [
    {
      key: 'toggleDictation',
      title: 'Start / Stop Dictation',
      description: 'Toggles the microphone recording state.'
    },
    {
      key: 'copyTranscript',
      title: 'Copy Transcript',
      description: 'Copies the most recent transcript to clipboard.'
    },
    {
      key: 'toggleFloating',
      title: 'Toggle Floating Window',
      description: 'Shows or hides the minimal floating recorder.'
    }
  ]

  return (
    <div>
      <div className="mb-6">
        <div className="text-xs font-medium tracking-[0.16em] text-secondary/80">SHORTCUTS</div>
        <div className="mt-2 text-xl font-semibold text-primary">Keyboard</div>
        <div className="mt-1 text-sm text-secondary">
          Shortcut editing is a frontend-only simulation (no OS-level registration yet).
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {rows.map((row) => (
          <Row
            key={row.key}
            title={row.title}
            description={row.description}
            combo={state.shortcuts[row.key]}
            onClickEdit={() => {
              setEditing(row.key)
              actions.toast('Shortcut editing is UI-only in this build.', 'neutral')
            }}
          />
        ))}
      </div>

      {editing ? (
        <div className="mt-6 rounded-3xl border border-border/10 bg-overlay/5 p-5 text-sm text-secondary">
          Editing UI is intentionally visual-only. In a Tauri build, this will be wired to a global shortcut
          plugin.
        </div>
      ) : null}
    </div>
  )
}
