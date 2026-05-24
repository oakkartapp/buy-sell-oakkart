import { forwardRef } from 'react'
import { cn } from '@/lib/utils/cn'

interface InputOwnProps {
  label?: string
  error?: string
  hint?: string
  inputPrefix?: React.ReactNode
  inputSuffix?: React.ReactNode
}

type InputProps = InputOwnProps & Omit<React.InputHTMLAttributes<HTMLInputElement>, keyof InputOwnProps>

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, inputPrefix, inputSuffix, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-dark mb-1.5"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {inputPrefix && (
            <div className="absolute left-3 text-muted flex items-center">
              {inputPrefix}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full rounded-card border border-border bg-white px-3 py-2.5 text-sm text-dark placeholder:text-muted',
              'focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
              'disabled:bg-gray-50 disabled:text-muted disabled:cursor-not-allowed',
              'transition-colors duration-150',
              'min-h-[44px]',
              inputPrefix && 'pl-10',
              inputSuffix && 'pr-10',
              error && 'border-error focus:ring-error',
              className
            )}
            {...props}
          />
          {inputSuffix && (
            <div className="absolute right-3 text-muted flex items-center">
              {inputSuffix}
            </div>
          )}
        </div>
        {error && <p className="mt-1 text-xs text-error">{error}</p>}
        {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      </div>
    )
  }
)

Input.displayName = 'Input'
export default Input
