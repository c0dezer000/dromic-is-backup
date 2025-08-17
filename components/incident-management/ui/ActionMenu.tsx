"use client";
import React, { useEffect, useRef, useState } from 'react'
import { MoreHorizontal } from 'lucide-react'

type Action = {
  label: string
  onClick: () => void
  danger?: boolean
}

export default function ActionMenu({ actions }: { actions: Action[] }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function onDocumentClick(e: MouseEvent) {
      if (!ref.current) return
      if (!ref.current.contains(e.target as Node)) setOpen(false)
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('click', onDocumentClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onDocumentClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <div ref={ref} className="relative inline-block text-left">
      <button
        aria-haspopup="true"
        aria-expanded={open}
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v) }}
        className="p-2 rounded hover:bg-slate-100"
      >
        <MoreHorizontal className="h-5 w-5 text-slate-700" />
      </button>

      {open && (
        <div className="origin-top-right absolute right-0 mt-2 w-40 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10">
          <div className="py-1">
            {actions.map((a, i) => (
              <button
                key={i}
                onClick={(ev) => { ev.stopPropagation(); setOpen(false); a.onClick() }}
                className={`w-full text-left px-4 py-2 text-sm ${a.danger ? 'text-red-600' : 'text-slate-700'} hover:bg-slate-50`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
