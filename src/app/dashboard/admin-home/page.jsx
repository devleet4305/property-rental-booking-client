'use client';

import { useQuery } from '@tanstack/react-query';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import SummaryCard from '@/components/dashboard/SummaryCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Building2, Calendar, CreditCard, TrendingUp } from 'lucide-react';
import { apiGet } from '@/lib/proxy';
import { formatCurrency } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import LoadingSpinner from '@/components/ui/loading-spinner';

async function fetchAnalytics() {
  return apiGet('/analytics/admin');
}

export default function AdminHomePage() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: fetchAnalytics,
  });

  const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444'];

  const propertyStatusData = analytics ? [
    { name: 'Approved', value: analytics.approvedProperties || 0 },
    { name: 'Pending', value: analytics.pendingProperties || 0 },
    { name: 'Rejected', value: analytics.rejectedProperties || 0 },
  ] : [];

  const bookingStatusData = analytics ? [
    { name: 'Approved', value: analytics.approvedBookings || 0 },
    { name: 'Pending', value: analytics.pendingBookings || 0 },
    { name: 'Rejected', value: analytics.rejectedBookings || 0 },
  ] : [];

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
    <ProtectedRoute allowedRoles={['Admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Overview of platform statistics</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <SummaryCard
            title="Total Users"
            value={analytics?.totalUsers || 0}
            icon={Users}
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
          <SummaryCard
            title="Transactions"
            value={analytics?.totalTransactions || 0}
            icon={CreditCard}
          />
          <SummaryCard
            title="Total Revenue"
            value={formatCurrency(analytics?.totalRevenue || 0)}
            icon={TrendingUp}
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Properties by Status</CardTitle>
            </CardHeader>
            <CardContent>
              {propertyStatusData.some(d => d.value > 0) ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={propertyStatusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {propertyStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                  No data available
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Bookings by Status</CardTitle>
            </CardHeader>
            <CardContent>
              {bookingStatusData.some(d => d.value > 0) ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={bookingStatusData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="name" className="text-sm" />
                    <YAxis className="text-sm" />
                    <Tooltip />
                    <Bar dataKey="value" fill="hsl(var(--primary))" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                  No data available
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/dashboard/all-users"
            className="p-6 bg-card rounded-xl border hover:border-primary/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Manage Users</h3>
                <p className="text-sm text-muted-foreground">View and manage user accounts</p>
              </div>
            </div>
          </a>

          <a
            href="/dashboard/all-properties"
            className="p-6 bg-card rounded-xl border hover:border-primary/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <Building2 className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Review Properties</h3>
                <p className="text-sm text-muted-foreground">Approve or reject listings</p>
              </div>
            </div>
          </a>

          <a
            href="/dashboard/transactions"
            className="p-6 bg-card rounded-xl border hover:border-primary/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-lg">
                <CreditCard className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">View Transactions</h3>
                <p className="text-sm text-muted-foreground">Monitor all transactions</p>
              </div>
            </div>
          </a>
        </div>
      </div>
    </ProtectedRoute>
  );
}
