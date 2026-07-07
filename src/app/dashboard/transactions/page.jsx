'use client';

import { useQuery } from '@tanstack/react-query';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CreditCard, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { apiGet } from '@/lib/proxy';
import { formatCurrency, formatDate } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/loading-spinner';
import { useState } from 'react';

async function fetchTransactions(page = 1, limit = 10) {
  return apiGet(`/transactions?page=${page}&limit=${limit}`);
}

export default function TransactionsPage() {
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data, isLoading } = useQuery({
    queryKey: ['transactions', page, limit],
    queryFn: () => fetchTransactions(page, limit),
  });

  const transactions = data?.transactions || [];
  const pagination = data?.pagination;
  const totalPages = pagination?.pages || 1;

  return (
    <ProtectedRoute allowedRoles={['Admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Transactions</h1>
          <p className="text-muted-foreground">View all payment transactions on the platform</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              <CreditCard className="w-5 h-5 inline mr-2" />
              Transaction History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-4 font-medium">Transaction ID</th>
                        <th className="text-left p-4 font-medium">Property</th>
                        <th className="text-left p-4 font-medium">Tenant</th>
                        <th className="text-left p-4 font-medium">Owner</th>
                        <th className="text-left p-4 font-medium">Amount</th>
                        <th className="text-left p-4 font-medium">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="p-12 text-center text-muted-foreground">
                            No transactions found
                          </td>
                        </tr>
                      ) : (
                        transactions.map((txn) => (
                          <tr key={txn._id} className="border-b last:border-0">
                            <td className="p-4">
                              <code className="text-xs bg-muted px-2 py-1 rounded">
                                {txn.transactionId}
                              </code>
                            </td>
                            <td className="p-4">
                              <p className="font-medium">{txn.propertyName}</p>
                            </td>
                            <td className="p-4">
                              <div>
                                <p className="font-medium">{txn.tenantName}</p>
                                <p className="text-sm text-muted-foreground">{txn.tenantEmail}</p>
                              </div>
                            </td>
                            <td className="p-4">
                              <div>
                                <p className="font-medium">{txn.ownerName}</p>
                                <p className="text-sm text-muted-foreground">{txn.ownerEmail}</p>
                              </div>
                            </td>
                            <td className="p-4 font-semibold">{formatCurrency(txn.amount)}</td>
                            <td className="p-4 text-sm">{formatDate(txn.date)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {pagination && pagination.pages > 1 && (
                  <div className="flex items-center justify-between mt-6">
                    <p className="text-sm text-muted-foreground">
                      Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} transactions
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Previous
                      </Button>
                      <span className="text-sm">
                        Page {page} of {totalPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                      >
                        Next
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
