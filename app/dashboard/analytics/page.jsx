import { ActivityChart } from "@/components/dashboard/activity-chart";

export default function AnalyticsPage() {
  return (
    <div className="space-y-4">
      <header>
        <h2 className="text-lg font-semibold">Analytics</h2>
        <p className="text-sm text-muted-foreground">
          Overview of recent activity and tag distribution.
        </p>
      </header>

      <ActivityChart />
    </div>
  );
}
