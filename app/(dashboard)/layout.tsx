import Header from '@/components/layout/Header'
import DashboardSidebar from '@/components/dashboard/DashboardSidebar'
import DashboardMobileNav from '@/components/dashboard/DashboardMobileNav'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          <DashboardSidebar />

          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>

      <DashboardMobileNav />
    </div>
  )
}
