import ExperienceCards from './ExperienceCards'

export default function GatewayHero() {
  return (
    <section className="bg-hero-gradient relative overflow-hidden">
      {/* Radial mesh overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          background:
            'radial-gradient(ellipse 80% 50% at 20% 40%, rgba(34,197,94,0.12) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 60%, rgba(245,158,11,0.08) 0%, transparent 60%)',
        }}
      />

      <div className="relative z-10">
        {/* Heading */}
        <div className="text-center pt-10 pb-6 px-4">
          <p className="text-white/60 text-sm font-body mb-2">
            📍 Mumbai&apos;s Most Trusted Platform
          </p>
          <h1 className="font-display font-bold text-white text-3xl md:text-4xl lg:text-5xl">
            What are you looking for?
          </h1>
        </div>

        {/* Expanding cards */}
        <ExperienceCards />
      </div>
    </section>
  )
}
