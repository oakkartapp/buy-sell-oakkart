'use client'

import { useRef } from 'react'
import { cn } from '@/lib/utils/cn'

interface OTPInputBoxesProps {
  value: string
  onChange: (value: string) => void
}

export default function OTPInputBoxes({ value, onChange }: OTPInputBoxesProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>(new Array(6).fill(null))

  const focusAt = (i: number) => inputRefs.current[i]?.focus()

  const handleChange = (index: number, inputValue: string) => {
    const digit = inputValue.replace(/\D/g, '').slice(-1)
    const chars = value.split('')
    chars[index] = digit
    const next = chars.join('')
    onChange(next)
    if (digit && index < 5) focusAt(index + 1)
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !value[index] && index > 0) focusAt(index - 1)
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const padded = digits.padEnd(6, ' ').slice(0, 6).replace(/ /g, '')
    onChange(padded)
    focusAt(Math.min(digits.length, 5))
  }

  return (
    <div className="flex gap-2 justify-center mb-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <input
          key={i}
          ref={(el) => { inputRefs.current[i] = el }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          autoComplete="one-time-code"
          value={value[i] || ''}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={i === 0 ? handlePaste : undefined}
          className={cn(
            'w-11 h-12 text-center text-lg font-bold rounded-xl border-2 transition-all focus:outline-none focus:ring-2 focus:ring-primary/10',
            value[i]
              ? 'border-primary bg-primary/5 text-primary'
              : 'border-gray-300 text-gray-900 focus:border-primary'
          )}
        />
      ))}
    </div>
  )
}
