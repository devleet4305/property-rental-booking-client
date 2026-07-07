'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Shield, RefreshCw } from 'lucide-react';
import { apiGet, apiPatch } from '@/lib/proxy';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import LoadingSpinner from '@/components/ui/loading-spinner';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

async function fetchUsers() {
  return apiGet('/users');
}

async function updateUserRole(id, role) {
  return apiPatch(`/users/role/${id}`, { role });
}

export default function AllUsersPage() {
  const queryClient = useQueryClient();
  const [showRoleModal, setShowRoleModal] = useState(null);

  const { data: users, isLoading } = useQuery({
    queryKey: ['all-users'],
    queryFn: fetchUsers,
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }) => updateUserRole(id, role),
    onSuccess: () => {
      toast.success('User role updated successfully');
      queryClient.invalidateQueries(['all-users']);
      setShowRoleModal(null);
    },
    onError: () => {
      toast.error('Failed to update user role');
    },
  });

  const getRoleBadge = (role) => {
    const roleStyles = {
      Admin: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      Owner: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      Tenant: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
    };
    return roleStyles[role] || roleStyles.Tenant;
  };

  return (
    <ProtectedRoute allowedRoles={['Admin']}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">All Users</h1>
          <p className="text-muted-foreground">Manage user accounts and roles</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>User Accounts ({users?.length || 0})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 font-medium">User</th>
                      <th className="text-left p-4 font-medium">Email</th>
                      <th className="text-left p-4 font-medium">Role</th>
                      <th className="text-left p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users?.map((user) => (
                      <tr key={user._id} className="border-b last:border-0">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={user.photo || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`}
                              alt={user.name}
                              className="w-10 h-10 rounded-full"
                            />
                            <span className="font-medium">{user.name}</span>
                          </div>
                        </td>
                        <td className="p-4 text-sm">{user.email}</td>
                        <td className="p-4">
                          <span className={cn('px-2 py-1 rounded-full text-xs font-medium', getRoleBadge(user.role))}>
                            {user.role}
                          </span>
                        </td>
                        <td className="p-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowRoleModal(user._id)}
                          >
                            <Shield className="w-4 h-4 mr-2" />
                            Change Role
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Role Change Modal */}
      <AnimatePresence>
        {showRoleModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card rounded-xl shadow-xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Change User Role</h3>
                <div className="space-y-2 mb-6">
                  {['Tenant', 'Owner', 'Admin'].map((role) => {
                    const user = users?.find(u => u._id === showRoleModal);
                    const isCurrentRole = user?.role === role;
                    return (
                      <button
                        key={role}
                        onClick={() => roleMutation.mutate({ id: showRoleModal, role })}
                        disabled={isCurrentRole || roleMutation.isPending}
                        className={cn(
                          'w-full p-3 rounded-lg border text-left transition-colors',
                          isCurrentRole
                            ? 'bg-primary text-primary-foreground border-primary'
                            : 'hover:bg-accent'
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span>{role}</span>
                          {isCurrentRole && <RefreshCw className="w-4 h-4" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <Button
                  variant="outline"
                  onClick={() => setShowRoleModal(null)}
                  className="w-full"
                  disabled={roleMutation.isPending}
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </ProtectedRoute>
  );
}
