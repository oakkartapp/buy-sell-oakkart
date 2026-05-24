import { cn } from '@/lib/utils/cn'

const STEP_LABELS = ['Category', 'Details', 'Photos', 'Location']

interface PostProgressBarProps {
  currentStep: number
  totalSteps?: number
}

export default function PostProgressBar({ currentStep, totalSteps = 4 }: PostProgressBarProps) {
  return (
    <div className="mb-8">
      <div className="flex justify-between mb-2">
        {STEP_LABELS.map((label, i) => (
          <span
            key={label}
            className={cn(
              'text-xs font-medium',
              i + 1 <= currentStep ? 'text-primary' : 'text-gray-400'
            )}
          >
            {label}
          </span>
        ))}
      </div>

      <div className="h-1.5 bg-gray-200 rounded-full">
        <div
          className="h-full bg-primary rounded-full transition-all duration-300"
          style={{ width: `${(currentStep / totalSteps) * 100}%` }}
        />
      </div>

      <p className="text-xs text-gray-500 mt-2 text-right">
        Step {currentStep} of {totalSteps}
      </p>
    </div>
  )
}
