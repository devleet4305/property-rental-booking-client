'use client';

import { useQuery } from '@tanstack/react-query';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import SummaryCard from '@/components/dashboard/SummaryCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Calendar, DollarSign, Download } from 'lucide-react';
import { apiGet } from '@/lib/proxy';
import { formatCurrency } from '@/lib/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import LoadingSpinner from '@/components/ui/loading-spinner';
import jsPDF from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import { useAuth } from '@/providers/AuthProvider';

async function fetchAnalytics(email) {
  return apiGet(`/analytics/owner/${email}`);
}

async function fetchMonthlyEarnings(email) {
  return apiGet(`/analytics/owner/monthly-earnings/${email}`);
}

export default function OwnerHomePage() {
  const { user } = useAuth();

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['owner-analytics', user?.email],
    queryFn: () => fetchAnalytics(user?.email),
    enabled: !!user?.email,
  });

  const { data: monthlyEarnings } = useQuery({
    queryKey: ['monthly-earnings', user?.email],
    queryFn: () => fetchMonthlyEarnings(user?.email),
    enabled: !!user?.email,
  });

  const handleDownloadReport = () => {
    const doc = new jsPDF();
    const title = 'Monthly Earnings Report';
    const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    // Header
    doc.setFontSize(18);
    doc.text(title, 14, 20);
    doc.setFontSize(11);
    doc.text(`Generated: ${date}`, 14, 28);
    doc.text(`Owner: ${user?.name} (${user?.email})`, 14, 34);

    // Summary
    doc.text(`Total Earnings: ${formatCurrency(analytics?.totalEarnings || 0)}`, 14, 42);
    doc.text(`Total Properties: ${analytics?.totalProperties || 0}`, 14, 48);
    doc.text(`Total Bookings: ${analytics?.totalBookings || 0}`, 14, 54);

    // Table
    const tableData = monthlyEarnings?.map((item) => [
      item.month,
      formatCurrency(item.earnings),
    ]) || [];

    autoTable(doc, {
      head: [['Month', 'Earnings']],
      body: tableData,
      startY: 62,
      theme: 'grid',
      headStyles: { fillColor: [59, 130, 246] },
    });

    doc.save('monthly-earnings-report.pdf');
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['Owner', 'Admin']}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Owner Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {user?.name}</p>
          </div>
          <Button onClick={handleDownloadReport} variant="outline" size="sm">
            <Download className="w-4 h-4 mr-2" />
            Download Report
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <SummaryCard
            title="Total Earnings"
            value={formatCurrency(analytics?.totalEarnings || 0)}
            icon={DollarSign}
            trend="up"
            trendValue="+12%"
          />
          <SummaryCard
            title="Total Properties"
            value={analytics?.totalProperties || 0}
            icon={Building2}
          />
          <SummaryCard
            title="Total Bookings"
            value={analytics?.totalBookings || 0}
            icon={Calendar}
          />
        </div>

        {/* Monthly Earnings Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Earnings (Last 12 Months)</CardTitle>
          </CardHeader>
          <CardContent>
            {monthlyEarnings && monthlyEarnings.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyEarnings}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-sm" />
                  <YAxis className="text-sm" tickFormatter={(value) => `$${value}`} />
                  <Tooltip
                    formatter={(value) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="earnings"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                No earnings data available yet
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <a
            href="/dashboard/add-property"
            className="p-6 bg-card rounded-xl border hover:border-primary/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Building2 className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Add New Property</h3>
                <p className="text-sm text-muted-foreground">List a new rental property</p>
              </div>
            </div>
          </a>

          <a
            href="/dashboard/booking-requests"
            className="p-6 bg-card rounded-xl border hover:border-primary/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">View Booking Requests</h3>
                <p className="text-sm text-muted-foreground">Manage incoming bookings</p>
              </div>
            </div>
          </a>
        </div>
      </div>
    </ProtectedRoute>
  );
}
