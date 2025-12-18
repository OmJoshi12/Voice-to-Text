import React from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../state/appStore'

function Toggle({ enabled, onToggle }) {
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      className={
        'relative inline-flex h-8 w-[52px] items-center rounded-full border transition ' +
        (enabled ? 'border-border/20 bg-overlay/10' : 'border-border/10 bg-transparent')
      }
      whileTap={{ scale: 0.98 }}
      aria-label="toggle"
    >
      <motion.span
        className={
          'inline-block h-6 w-6 rounded-full shadow ' +
          (enabled
            ? 'bg-gradient-to-r from-accentCyan to-accentViolet'
            : 'bg-overlay/10')
        }
        animate={{ x: enabled ? 22 : 4 }}
        transition={{ duration: 0.18, ease: [0.2, 0.9, 0.2, 1] }}
      />
    </motion.button>
  )
}

function Section({ title, description, children }) {
  return (
    <div className="rounded-3xl border border-border/10 bg-surface/60 p-6">
      <div className="mb-5">
        <div className="text-sm font-semibold text-primary">{title}</div>
        <div className="mt-1 text-sm text-secondary">{description}</div>
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  )
}

function Row({ label, detail, control }) {
  return (
    <div className="flex items-center justify-between gap-6">
      <div>
        <div className="text-sm font-medium text-primary">{label}</div>
        {detail ? <div className="mt-1 text-sm text-secondary">{detail}</div> : null}
      </div>
      <div className="shrink-0">{control}</div>
    </div>
  )
}

function Select({ value, options, onChange }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-10 rounded-2xl border border-border/10 bg-bg px-3 text-sm text-primary outline-none focus:border-border/20"
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  )
}

function getVariantSwatch(variant, mode) {
  const light = {
    Midnight: {
      bg: '243 246 255',
      panel2: '235 242 255',
      sidebar: '255 255 255',
      accentCyan: '34 211 238',
      accentViolet: '168 85 247'
    },
    Obsidian: {
      bg: '250 246 244',
      panel2: '246 238 234',
      sidebar: '255 255 255',
      accentCyan: '34 197 94',
      accentViolet: '129 140 248'
    },
    Graphite: {
      bg: '245 246 248',
      panel2: '235 238 243',
      sidebar: '255 255 255',
      accentCyan: '56 189 248',
      accentViolet: '168 85 247'
    }
  }

  const dark = {
    Midnight: {
      bg: '11 15 23',
      panel2: '15 20 33',
      sidebar: '9 13 20',
      accentCyan: '110 231 255',
      accentViolet: '168 85 247'
    },
    Obsidian: {
      bg: '6 8 12',
      panel2: '9 11 17',
      sidebar: '6 8 12',
      accentCyan: '74 222 128',
      accentViolet: '129 140 248'
    },
    Graphite: {
      bg: '10 12 16',
      panel2: '16 19 27',
      sidebar: '12 14 19',
      accentCyan: '56 189 248',
      accentViolet: '168 85 247'
    }
  }

  const palette = mode === 'light' ? light : dark
  return palette[variant] || palette.Midnight
}

export default function SettingsPanel() {
  const { state, actions } = useApp()

  return (
    <div className="flex h-full w-full flex-col gap-5">
      <div>
        <div className="text-xs font-medium tracking-[0.16em] text-secondary/80">SETTINGS</div>
        <div className="mt-2 text-xl font-semibold text-primary">Preferences</div>
        <div className="mt-1 text-sm text-secondary">Changes apply instantly (frontend simulation).</div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Section title="General" description="Dictation behavior and output.">
          <Row
            label="Auto-copy transcript"
            detail="Copies the final transcript to clipboard automatically."
            control={
              <Toggle
                enabled={state.settings.autoCopy}
                onToggle={() => actions.updateSettings({ autoCopy: !state.settings.autoCopy })}
              />
            }
          />
          <Row
            label="Auto-punctuation"
            detail="Adds punctuation while transcribing (visual only)."
            control={
              <Toggle
                enabled={state.settings.autoPunctuation}
                onToggle={() =>
                  actions.updateSettings({ autoPunctuation: !state.settings.autoPunctuation })
                }
              />
            }
          />
        </Section>

        <Section title="Display" description="Switch between dark and light mode.">
          <Row
            label="Color mode"
            detail="Changes the app theme immediately."
            control={
              <Select
                value={state.settings.colorMode}
                options={['dark', 'light']}
                onChange={(v) => actions.updateSettings({ colorMode: v })}
              />
            }
          />
        </Section>

        <Section title="Audio" description="Input device selection (UI only).">
          <Row
            label="Microphone"
            detail="Select an input device. In a Tauri build this will use native device APIs."
            control={
              <Select
                value={state.settings.microphone}
                options={['Default Microphone', 'Studio Mic (Simulated)', 'Headset (Simulated)']}
                onChange={(v) => actions.updateSettings({ microphone: v })}
              />
            }
          />
        </Section>

        <Section title="Appearance" description="Style variants with different tints and accent gradients.">
          <Row
            label="Theme"
            detail="Changes the look of surfaces + accents in both dark and light mode."
            control={
              <Select
                value={state.settings.themeVariant}
                options={['Midnight', 'Obsidian', 'Graphite']}
                onChange={(v) => actions.updateSettings({ themeVariant: v })}
              />
            }
          />
          <div className="grid grid-cols-3 gap-3">
            {['Midnight', 'Obsidian', 'Graphite'].map((variant) => (
              <button
                key={variant}
                type="button"
                onClick={() => actions.updateSettings({ themeVariant: variant })}
                className={
                  'rounded-2xl border p-3 text-left transition ' +
                  (state.settings.themeVariant === variant
                    ? 'border-border/20 bg-overlay/5'
                    : 'border-border/10 bg-transparent hover:bg-overlay/5')
                }
              >
                {(() => {
                  const swatch = getVariantSwatch(variant, state.settings.colorMode)
                  const bg = `rgb(${swatch.bg})`
                  const panel2 = `rgb(${swatch.panel2})`
                  const sidebar = `rgb(${swatch.sidebar})`
                  const accent = `linear-gradient(90deg, rgb(${swatch.accentCyan}), rgb(${swatch.accentViolet}))`
                  return (
                    <div className="overflow-hidden rounded-xl border border-border/10">
                      <div className="h-7" style={{ background: bg }} />
                      <div className="h-7" style={{ background: panel2 }} />
                      <div className="h-7" style={{ background: sidebar }} />
                      <div className="h-[6px]" style={{ background: accent }} />
                    </div>
                  )
                })()}
                <div className="mt-2 text-xs font-medium text-primary">{variant}</div>
              </button>
            ))}
          </div>
        </Section>

        <Section title="Advanced" description="Startup and overlay options.">
          <Row
            label="Launch on startup"
            detail="In a production build this will register startup behavior."
            control={
              <Toggle
                enabled={state.settings.launchOnStartup}
                onToggle={() =>
                  actions.updateSettings({ launchOnStartup: !state.settings.launchOnStartup })
                }
              />
            }
          />
          <Row
            label="Floating window"
            detail="Enable the minimal always-on-top overlay (simulated)."
            control={
              <Toggle
                enabled={state.settings.enableFloating}
                onToggle={() =>
                  actions.updateSettings({ enableFloating: !state.settings.enableFloating })
                }
              />
            }
          />
        </Section>
      </div>
    </div>
  )
}
