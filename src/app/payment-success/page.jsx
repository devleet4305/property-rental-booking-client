'use client';

import { useAuth } from '@/providers/AuthProvider';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircle, Home, ArrowRight } from 'lucide-react';

export default function PaymentSuccessPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-muted/30 flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full"
        >
          <div className="bg-card rounded-xl shadow-lg p-8 text-center space-y-6">
            {/* Success Icon */}
            <div className="inline-flex p-4 bg-green-100 dark:bg-green-900/30 rounded-full">
              <CheckCircle className="w-16 h-16 text-green-600 dark:text-green-400" />
            </div>

            {/* Message */}
            <div className="space-y-2">
              <h1 className="text-2xl font-bold">Payment Successful!</h1>
              <p className="text-muted-foreground">
                Your booking has been confirmed and payment processed successfully.
              </p>
            </div>

            {/* Info */}
            <div className="p-4 bg-muted rounded-xl space-y-2 text-left">
              <p className="text-sm">
                <span className="font-medium">Booking Status:</span>{' '}
                <span className="text-yellow-600">Pending Approval</span>
              </p>
              <p className="text-sm text-muted-foreground">
                Your booking is now pending approval from the property owner. You will receive a notification once it&apos;s approved.
              </p>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <Button asChild className="w-full" size="lg">
                <Link
                  href={user?.role === 'Tenant' ? '/dashboard/my-bookings' : '/dashboard'}
                >
                  View My Bookings
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href="/all-properties">
                  <Home className="w-4 h-4 mr-2" />
                  Browse More Properties
                </Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </ProtectedRoute>
  );
}
