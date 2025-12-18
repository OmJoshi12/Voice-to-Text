import React from 'react'
import SettingsPanel from '../components/SettingsPanel.jsx'

export default function SettingsScreen() {
  return (
    <div className="h-full w-full">
      <div className="mx-auto w-full max-w-[1120px] px-8 py-10">
        <SettingsPanel />
      </div>
    </div>
  )
}
