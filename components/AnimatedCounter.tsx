'use client'

import { useEffect, useState } from 'react'
import { animate } from 'framer-motion'

export function AnimatedCounter({ value }: { value: number }) {
  const isStatic = process.env.NODE_ENV === 'test' || process.env.NEXT_PUBLIC_CI === 'true'
  const [displayValue, setDisplayValue] = useState(0)

  useEffect(() => {
    if (isStatic) return

    const controls = animate(0, value, {
      duration: 1.5,
      delay: 0.2,
      ease: [0.33, 1, 0.68, 1],
      onUpdate: (latest) => setDisplayValue(Math.round(latest))
    })

    return () => controls.stop()
  }, [value, isStatic])

  return <span>{isStatic ? value : displayValue}</span>
}