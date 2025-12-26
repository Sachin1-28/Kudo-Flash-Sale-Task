import AdminDashboard from "@/components/admin-dashboard"

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-muted/30 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
            <p className="text-muted-foreground">Real-time sales performance and system health.</p>
          </div>
          <a href="/" className="text-sm font-medium hover:underline text-primary">
            Back to Store
          </a>
        </header>

        <AdminDashboard />
      </div>
    </div>
  )
}
