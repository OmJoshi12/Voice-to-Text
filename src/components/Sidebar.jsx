import React from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../state/appStore'

function Icon({ name, active }) {
  const common = 'h-5 w-5'

  if (name === 'dictation') {
    return (
      <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M7 11a5 5 0 0 0 10 0"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M12 16v4"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (name === 'history') {
    return (
      <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M8 7h8"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M8 11h8"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M8 15h5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M7 3h10a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (name === 'shortcuts') {
    return (
      <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M6 9V7a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v2"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M6 15v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3v-2"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M7.5 12h9"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (name === 'settings') {
    return (
      <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 15.25a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M19.4 15a7.8 7.8 0 0 0 .06-1l1.44-1.12-1.6-2.76-1.76.38a7.6 7.6 0 0 0-1.02-.6l-.32-1.78h-3.2l-.32 1.78a7.6 7.6 0 0 0-1.02.6l-1.76-.38-1.6 2.76L4.54 14c0 .34.02.67.06 1l-1.44 1.12 1.6 2.76 1.76-.38c.33.22.67.42 1.02.6l.32 1.78h3.2l.32-1.78c.35-.18.7-.38 1.02-.6l1.76.38 1.6-2.76L19.46 15Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  return (
    <svg className={common} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 17h.01"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M12 14c2.5 0 3-1.8 3-3.1 0-1.7-1.5-3.1-3.4-3.1-1.6 0-2.8.7-3.5 2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  )
}

export default function Sidebar() {
  const { state, actions } = useApp()
  const collapsed = state.nav.sidebarCollapsed

  const width = collapsed ? 72 : 248

  const items = [
    { key: 'dictation', label: 'Dictation', icon: 'dictation' },
    { key: 'history', label: 'History', icon: 'history' },
    { key: 'shortcuts', label: 'Shortcuts', icon: 'shortcuts' },
    { key: 'settings', label: 'Settings', icon: 'settings' },
    { key: 'help', label: 'Help', icon: 'help' }
  ]

  return (
    <motion.aside
      className="relative h-full shrink-0 border-r border-border/10 bg-sidebar"
      animate={{ width }}
      transition={{ duration: 0.22, ease: [0.2, 0.9, 0.2, 1] }}
    >
      <div className="flex h-full flex-col px-3 py-4">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-overlay/5">
              <div className="h-2 w-2 rounded-full bg-gradient-to-r from-accentCyan to-accentViolet shadow-[0_0_0_6px_rgba(110,231,255,0.10)]" />
            </div>
            {!collapsed ? (
              <div>
                <div className="text-sm font-semibold text-primary">Voice Studio</div>
                <div className="text-xs text-secondary">Dictation</div>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={actions.toggleSidebar}
            className="rounded-xl border border-border/10 bg-transparent px-2 py-2 text-secondary transition hover:bg-overlay/5"
            aria-label="Toggle sidebar"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d={collapsed ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'}
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {items.map((item) => {
            const active = state.nav.active === item.key
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => actions.navigate(item.key)}
                className={
                  'group relative flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition ' +
                  (active ? 'text-primary' : 'text-secondary hover:text-primary')
                }
              >
                {active ? (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-2xl bg-overlay/5"
                    transition={{ duration: 0.22, ease: [0.2, 0.9, 0.2, 1] }}
                  />
                ) : null}

                {active ? (
                  <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-r from-accentCyan/20 to-accentViolet/20 blur-[10px]" />
                ) : null}

                <div className="relative z-10 flex items-center gap-3">
                  <Icon name={item.icon} active={active} />
                  {!collapsed ? (
                    <span className="text-sm font-medium">{item.label}</span>
                  ) : (
                    <span className="sr-only">{item.label}</span>
                  )}
                </div>
              </button>
            )
          })}
        </nav>

        <div className="mt-4 rounded-2xl border border-border/10 bg-transparent px-3 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-ok shadow-[0_0_0_6px_rgba(34,197,94,0.10)]" />
              {!collapsed ? <div className="text-xs text-secondary">Ready</div> : null}
            </div>
            {!collapsed ? (
              <div className="text-[11px] text-secondary/70">v0.1</div>
            ) : null}
          </div>
        </div>
      </div>
    </motion.aside>
  )
}
