export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-surface">
      <div className="container-page py-8">{children}</div>
    </div>
  )
}
