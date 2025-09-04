import { OverviewCards } from "@/components/dashboard/overview-cards"
import { ActivityChart } from "@/components/dashboard/activity-chart"
import { RecentTable } from "@/components/dashboard/recent-table"

export default function DashboardHomePage() {
  return (
    <div className="space-y-6">
      <OverviewCards />
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="rounded-lg border p-4">
            <h2 className="text-base font-medium mb-2">Last 30 Days Activity</h2>
            <p className="text-sm text-muted-foreground mb-4">Mock data to preview the UI.</p>
            <ActivityChart />
          </div>
        </div>
        <div className="">
          <div className="rounded-lg border p-4">
            <h2 className="text-base font-medium mb-2">Quick Actions</h2>
            <div className="flex flex-col gap-2">
              <a
                className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-3 text-sm text-primary-foreground"
                href="/dashboard/posts"
              >
                New Post
              </a>
              <a
                className="inline-flex h-9 items-center justify-center rounded-md bg-secondary px-3 text-sm"
                href="/dashboard/profile"
              >
                Profile
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-lg border">
        <div className="p-4">
          <h2 className="text-base font-medium mb-2">Recent Posts</h2>
          <p className="text-sm text-muted-foreground mb-4">Example rows to visualize the table layout.</p>
          <RecentTable />
        </div>
      </section>
    </div>
  )
}
