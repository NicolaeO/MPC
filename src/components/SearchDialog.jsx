// FILE: src/components/SearchDialog.jsx
// Command-palette style article search (⌘K / Ctrl+K / "/").
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from './Icon'
import CategoryBadge from './CategoryBadge'
import { searchPosts } from '../lib/search.mjs'
import { usePosts } from '../lib/posts'

export default function SearchDialog({ open, onClose }) {
  if (!open) return null
  return <SearchPanel onClose={onClose} />
}

function SearchPanel({ onClose }) {
  const navigate = useNavigate()
  const { posts, loading, error } = usePosts()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  const matches = useMemo(() => searchPosts(posts, query), [posts, query])
  const results = matches.slice(0, 8)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    inputRef.current?.focus()
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = overflow
    }
  }, [])

  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [active, query])

  const go = (post) => {
    onClose()
    navigate(`/post/${post.slug}`)
  }

  const onKeyDown = (e) => {
    if (e.nativeEvent.isComposing || !results.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault()
      go(results[active])
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Search articles"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="fixed inset-x-0 top-[10dvh] mx-auto my-0 max-h-[85dvh] w-[calc(100%-2rem)] max-w-xl rounded-2xl bg-transparent p-0 shadow-2xl backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm"
    >
      <div className="animate-scale-in overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 dark:border-slate-800">
          <Icon name="search" className="h-5 w-5 text-slate-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
            placeholder="Search guides…"
            className="my-2 h-10 min-w-0 flex-1 rounded-lg bg-transparent px-2 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
            role="combobox"
            aria-label="Search articles"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={results[active] ? `search-${results[active].slug}` : undefined}
          />
          <button type="button" className="icon-btn" aria-label="Close search" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>

        <div role="status" className="text-center text-sm text-slate-500 dark:text-slate-400">
          {loading && <p className="p-6">Loading articles…</p>}
          {error && <p className="p-6">Couldn’t load articles. Close and reopen search to retry.</p>}
          {!loading && !error && results.length === 0 && (
            <p className="break-words p-6">No articles match “{query}”. Try a broader word like “tax” or “credit”.</p>
          )}
        </div>
        <ul id="search-results" ref={listRef} role="listbox" aria-label="Articles" className="max-h-[55dvh] overflow-y-auto p-2 empty:hidden">
          {results.map((post, i) => (
            <li
              key={post.slug}
              id={`search-${post.slug}`}
              role="option"
              aria-selected={i === active}
              data-active={i === active}
              onMouseMove={() => setActive(i)}
              onClick={() => go(post)}
              className={`flex cursor-pointer items-start gap-3 rounded-xl px-3 py-3 transition ${
                i === active ? 'bg-brand-50 dark:bg-brand-500/15' : ''
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="line-clamp-2 font-medium sm:line-clamp-1 text-slate-900 dark:text-white">{post.title}</div>
                <div className="mt-0.5 line-clamp-1 text-sm text-slate-500 dark:text-slate-400">{post.excerpt}</div>
              </div>
              <CategoryBadge category={post.category} className="mt-0.5 hidden sm:inline-flex" />
            </li>
          ))}
        </ul>

        <div className={`${matches.length > results.length ? 'flex' : 'hidden sm:flex'} items-center gap-4 border-t border-slate-200 px-4 py-2.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400`}>
          <span className="hidden sm:inline">
            <kbd className="font-sans">↑</kbd> <kbd className="font-sans">↓</kbd> to navigate
          </span>
          <span className="hidden sm:inline">
            <kbd className="font-sans">↵</kbd> to open
          </span>
          {matches.length > results.length && (
            <button
              type="button"
              className="ml-auto py-1 font-semibold text-brand-700 dark:text-brand-300"
              onClick={() => {
                onClose()
                navigate(query.trim() ? `/articles?q=${encodeURIComponent(query.trim())}` : '/articles')
              }}
            >
              View all {matches.length} articles →
            </button>
          )}
        </div>
      </div>
    </dialog>
  )
}
