'use client';

import { useState } from 'react';
import { useAuth } from '@/providers/AuthProvider';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User, Mail, Shield, Calendar, Camera, Edit2, Check, X } from 'lucide-react';
import { getInitials } from '@/lib/utils';
import { useMutation } from '@tanstack/react-query';
import { apiPatch } from '@/lib/proxy';
import { toast } from 'sonner';
import LoadingSpinner from '@/components/ui/loading-spinner';

async function updateUserProfile({ email, data }) {
  return apiPatch(`/users/${email}`, data);
}

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState({
    name: user?.name || '',
    photo: user?.photo || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });

  const mutation = useMutation({
    mutationFn: updateUserProfile,
    onSuccess: (data) => {
      toast.success('Profile updated successfully!');
      updateUser(data.data);
      setIsEditing(false);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    },
  });

  const handleSave = () => {
    mutation.mutate({
      email: user?.email,
      data: editedUser,
    });
  };

  const handleCancel = () => {
    setEditedUser({
      name: user?.name || '',
      photo: user?.photo || '',
      phone: user?.phone || '',
      address: user?.address || '',
    });
    setIsEditing(false);
  };

  return (
    <ProtectedRoute>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">My Profile</h1>
            <p className="text-muted-foreground">Manage your account information</p>
          </div>
          {!isEditing && (
            <Button onClick={() => setIsEditing(true)} variant="outline">
              <Edit2 className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          )}
        </div>

        <div className="max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Avatar */}
              <div className="flex items-center gap-6">
                <div className="relative">
                  {user?.photo ? (
                    <img
                      src={user.photo}
                      alt={user.name}
                      className="w-24 h-24 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-3xl font-bold">
                      {getInitials(user?.name)}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{user?.name}</h3>
                  <p className="text-muted-foreground">Member since {new Date().getFullYear()}</p>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-4">
                {/* Name */}
                <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                  <User className="w-5 h-5 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Full Name</p>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedUser.name}
                        onChange={(e) => setEditedUser({ ...editedUser, name: e.target.value })}
                        className="mt-1 px-3 py-2 rounded border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary w-full"
                      />
                    ) : (
                      <p className="font-medium">{user?.name}</p>
                    )}
                  </div>
                </div>

                {/* Email - Read Only */}
                <div className="flex items-center gap-4 p-4 bg-muted rounded-lg opacity-75">
                  <Mail className="w-5 h-5 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Email Address</p>
                    <p className="font-medium">{user?.email}</p>
                    <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
                  </div>
                </div>

                {/* Photo URL */}
                <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                  <Camera className="w-5 h-5 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Photo URL</p>
                    {isEditing ? (
                      <input
                        type="url"
                        value={editedUser.photo}
                        onChange={(e) => setEditedUser({ ...editedUser, photo: e.target.value })}
                        placeholder="https://example.com/photo.jpg"
                        className="mt-1 px-3 py-2 rounded border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary w-full"
                      />
                    ) : (
                      <p className="font-medium text-sm break-all">{user?.photo || 'Not set'}</p>
                    )}
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                  <User className="w-5 h-5 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Phone Number</p>
                    {isEditing ? (
                      <input
                        type="tel"
                        value={editedUser.phone}
                        onChange={(e) => setEditedUser({ ...editedUser, phone: e.target.value })}
                        placeholder="+1 234 567 8900"
                        className="mt-1 px-3 py-2 rounded border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary w-full"
                      />
                    ) : (
                      <p className="font-medium">{user?.phone || 'Not set'}</p>
                    )}
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                  <User className="w-5 h-5 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Address</p>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedUser.address}
                        onChange={(e) => setEditedUser({ ...editedUser, address: e.target.value })}
                        placeholder="123 Main St, City, State"
                        className="mt-1 px-3 py-2 rounded border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary w-full"
                      />
                    ) : (
                      <p className="font-medium">{user?.address || 'Not set'}</p>
                    )}
                  </div>
                </div>

                {/* Role - Read Only */}
                <div className="flex items-center gap-4 p-4 bg-muted rounded-lg opacity-75">
                  <Shield className="w-5 h-5 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Account Type</p>
                    <p className="font-medium">{user?.role}</p>
                  </div>
                </div>

                {/* Member Since - Read Only */}
                <div className="flex items-center gap-4 p-4 bg-muted rounded-lg opacity-75">
                  <Calendar className="w-5 h-5 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground">Member Since</p>
                    <p className="font-medium">{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>
                  </div>
                </div>
              </div>

              {/* Edit Actions */}
              {isEditing && (
                <div className="flex gap-3 pt-4">
                  <Button
                    onClick={handleSave}
                    disabled={mutation.isPending}
                    className="flex-1"
                  >
                    {mutation.isPending ? <LoadingSpinner size="sm" /> : <><Check className="w-4 h-4 mr-2" /> Save Changes</>}
                  </Button>
                  <Button
                    onClick={handleCancel}
                    variant="outline"
                    disabled={mutation.isPending}
                    className="flex-1"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
