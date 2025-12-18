import React from 'react'
import ShortcutList from '../components/ShortcutList.jsx'

export default function ShortcutsScreen() {
  return (
    <div className="h-full w-full">
      <div className="mx-auto w-full max-w-[980px] px-8 py-10">
        <ShortcutList />
      </div>
    </div>
  )
}
