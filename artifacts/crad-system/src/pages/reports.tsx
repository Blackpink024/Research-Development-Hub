import { useGetReportSummary, useGetClearanceTrends } from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, TrendingUp, CheckCircle, Clock } from "lucide-react";

export default function Reports() {
  const { data: summary, isLoading: loadingSummary } = useGetReportSummary();
  const { data: trends, isLoading: loadingTrends } = useGetClearanceTrends();

  // Transform trend data for Recharts
  const chartData = trends ? trends.labels.map((label, index) => ({
    name: label,
    Submitted: trends.submitted[index],
    Approved: trends.approved[index],
    Rejected: trends.rejected[index],
  })) : [];

  const pieData = summary ? [
    { name: 'Approved', value: summary.approved, color: '#16a34a' },
    { name: 'Under Review', value: summary.underReview, color: '#f97316' },
    { name: 'Pending Payment', value: summary.pendingPayment, color: '#eab308' },
    { name: 'Rejected', value: summary.rejected, color: '#dc2626' },
  ] : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-display">Reports & Analytics</h1>
        <p className="text-muted-foreground">Comprehensive system statistics and performance metrics.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Total Payments", value: `$${summary?.totalPaymentsCollected.toLocaleString() || 0}`, icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-100" },
          { title: "Approval Rate", value: `${summary?.approvalRate || 0}%`, icon: CheckCircle, color: "text-blue-600", bg: "bg-blue-100" },
          { title: "Avg. Review Time", value: `${summary?.averageReviewDays || 0} days`, icon: Clock, color: "text-amber-600", bg: "bg-amber-100" },
          { title: "Active Advisers", value: summary?.activeAdvisers || 0, icon: BarChart3, color: "text-violet-600", bg: "bg-violet-100" },
        ].map((stat, i) => (
          <Card key={i} className="border-none shadow-sm overflow-hidden">
            <CardContent className="p-6 flex items-center gap-4">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground">{stat.title}</p>
                <h3 className="text-2xl font-bold font-display">{stat.value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="col-span-1 lg:col-span-2 shadow-sm border-border/50">
          <CardHeader>
            <CardTitle className="font-display">Clearance Request Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[350px] w-full">
              {loadingTrends ? (
                <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-lg animate-pulse text-muted-foreground font-medium">Loading Chart...</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                    <RechartsTooltip cursor={{fill: '#f3f4f6'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                    <Bar dataKey="Submitted" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Approved" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border/50">
          <CardHeader>
            <CardTitle className="font-display">Status Distribution</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center">
            <div className="h-[250px] w-full">
              {loadingSummary ? (
                <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-lg animate-pulse"></div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="w-full mt-4 space-y-2">
              {pieData.map(item => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{backgroundColor: item.color}}></span>
                    <span className="text-muted-foreground">{item.name}</span>
                  </div>
                  <span className="font-bold">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
