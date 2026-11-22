// FILE: src/components/Logo.jsx
import React from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'

export function LogoMark({ className = 'h-10 w-10 text-base' }) {
  return (
    <span
      className={`relative inline-flex flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-950 font-extrabold text-white shadow-md shadow-brand-700/30 ${className}`}
    >
      {/* Winter theme: a snow cap on the tile and a snowflake in place of the yellow dot. */}
      <span className="absolute inset-x-1 top-0 h-1.5 rounded-b-full bg-white/90" aria-hidden="true" />
      M
      <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-frost-500 shadow ring-2 ring-white dark:bg-slate-950 dark:text-frost-300 dark:ring-slate-950">
        <Icon name="snowflake" className="h-3 w-3" strokeWidth={2.25} />
      </span>
    </span>
  )
}

export default function Logo() {
  return (
    <Link to="/" className="group flex items-center gap-3 rounded-xl" aria-label="MPC home">
      <LogoMark />
      <span className="leading-tight">
        <span className="block font-bold tracking-tight text-slate-900 dark:text-white">MPC</span>
        <span className="hidden text-xs text-slate-500 sm:block dark:text-slate-400">Moldovan Professionals Chicago</span>
      </span>
    </Link>
  )
}
