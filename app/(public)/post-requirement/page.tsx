import type { Metadata } from 'next'
import { MessageSquare, Users, Clock } from 'lucide-react'
import PostRequirementForm from './PostRequirementForm'

export const metadata: Metadata = {
  title: 'Post a Requirement | Oakkart',
  description:
    "Tell us what you're looking for and let verified sellers come to you on WhatsApp. Free, fast and no registration needed.",
}

const BENEFITS = [
  { icon: MessageSquare, text: 'Sellers contact you on WhatsApp' },
  { icon: Users, text: 'Multiple sellers respond with best offers' },
  { icon: Clock, text: 'Usually hear back within a few hours' },
]

export default function PostRequirementPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-display font-bold text-3xl text-gray-900 mb-2">
            Post a Requirement
          </h1>
          <p className="text-gray-500 text-sm max-w-md mx-auto">
            Tell us what you need and verified sellers will contact you directly on WhatsApp with
            their best offers. Free to post, no registration required.
          </p>
        </div>

        {/* Benefits strip */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          {BENEFITS.map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-2 bg-white border border-gray-200 rounded-full px-4 py-2 text-sm text-gray-600"
            >
              <Icon className="w-4 h-4 text-primary shrink-0" />
              {text}
            </div>
          ))}
        </div>

        {/* Form card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8">
          <PostRequirementForm />
        </div>
      </div>
    </main>
  )
}
