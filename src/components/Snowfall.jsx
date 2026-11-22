// FILE: src/components/Snowfall.jsx
// Seasonal decoration: a light, non-interactive snowfall over the page.
// Pure CSS animation (no timers), hidden for visitors who prefer reduced motion.
import React, { useMemo } from 'react'

const FLAKE_COUNT = 36

// Small deterministic PRNG so flakes keep the same layout between renders.
function random(seed) {
  let t = seed
  return () => {
    t = (t + 0x6d2b79f5) | 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

export default function Snowfall() {
  const flakes = useMemo(() => {
    const rand = random(2026)
    return Array.from({ length: FLAKE_COUNT }, (_, i) => {
      const size = 3 + rand() * 5 // 3–8px
      const duration = 12 + rand() * 14 // 12–26s; bigger flakes are "closer" and fall a bit faster
      return {
        id: i,
        left: `${rand() * 100}%`,
        size: `${size}px`,
        opacity: 0.35 + rand() * 0.5,
        blur: size > 6.5 ? '1px' : '0px',
        duration: `${duration - size}s`,
        delay: `${-rand() * duration}s`, // negative delay: flakes are already mid-fall on load
        drift: `${(rand() - 0.5) * 120}px`,
      }
    })
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden motion-reduce:hidden" aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={f.id}
          className="absolute -top-4 animate-snowfall rounded-full bg-sky-300 shadow-[0_0_6px_rgb(125_211_252/0.6)] dark:bg-white dark:shadow-[0_0_6px_rgb(255_255_255/0.5)]"
          style={{
            left: f.left,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            filter: `blur(${f.blur})`,
            animationDuration: f.duration,
            animationDelay: f.delay,
            '--drift': f.drift,
          }}
        />
      ))}
    </div>
  )
}
