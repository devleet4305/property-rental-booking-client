'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { motion } from 'framer-motion';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import LoadingSpinner from '@/components/ui/loading-spinner';
import { apiGet, apiPost } from '@/lib/proxy';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';
import { Lock, CreditCard } from 'lucide-react';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PK);

async function fetchProperty(id) {
  return apiGet(`/properties/${id}`);
}

async function createPaymentIntent(propertyId, amount) {
  return apiPost('/payments/create-payment-intent', {
    propertyId,
    amount,
  });
}

function CheckoutForm({ property, amount }) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setProcessing(true);
    setError(null);

    if (!stripe || !elements) {
      return;
    }

    const cardElement = elements.getElement(CardElement);
    const { error: stripeError, paymentMethod } = await stripe.createPaymentMethod({
      type: 'card',
      card: cardElement,
    });

    if (stripeError) {
      setError(stripeError.message);
      setProcessing(false);
      return;
    }

    // Confirm payment
    const { error: confirmError, paymentIntent } = await stripe.confirmCardPayment(
      (await createPaymentIntent(property._id, amount)).clientSecret,
      {
        payment_method: paymentMethod.id,
      }
    );

    if (confirmError) {
      setError(confirmError.message);
      setProcessing(false);
      return;
    }

    // Get pending booking data from sessionStorage
    const pendingBooking = JSON.parse(sessionStorage.getItem('pendingBooking') || '{}');

    // Process successful payment
    try {
      await apiPost('/payments/success', {
        paymentIntentId: paymentIntent.id,
        propertyId: property._id,
        moveInDate: pendingBooking.moveInDate,
        contactNumber: pendingBooking.contactNumber,
        additionalNotes: pendingBooking.additionalNotes,
      });

      sessionStorage.removeItem('pendingBooking');
      router.push('/payment-success');
    } catch {
      setError('Failed to process booking. Please contact support.');
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Card Element */}
      <div className="space-y-2">
        <label className="text-sm font-medium flex items-center gap-2">
          <CreditCard className="w-4 h-4" />
          Card Details
        </label>
        <div className="p-4 border rounded-lg bg-background">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: '16px',
                  color: '#424770',
                  '::placeholder': {
                    color: '#aab7c4',
                  },
                },
                invalid: {
                  color: '#9e2148',
                  iconColor: '#9e2148',
                },
              },
            }}
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={processing || !stripe}
        className="w-full bg-primary text-primary-foreground py-4 rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {processing ? <LoadingSpinner size="sm" /> : `Pay ${formatCurrency(amount)}`}
      </button>

      {/* Security Notice */}
      <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <Lock className="w-3 h-3" />
        <span>Secured by Stripe. Your payment information is safe.</span>
      </div>
    </form>
  );
}

export default function PaymentPage() {
  const params = useParams();
  const router = useRouter();
  const [clientSecret, setClientSecret] = useState(null);
  const [amount, setAmount] = useState(0);

  const { data: property, isLoading } = useQuery({
    queryKey: ['property', params.propertyId],
    queryFn: () => fetchProperty(params.propertyId),
    enabled: !!params.propertyId,
  });

  useEffect(() => {
    // Check for pending booking data
    const pendingBooking = sessionStorage.getItem('pendingBooking');
    if (!pendingBooking) {
      router.push('/properties/' + params.propertyId);
    }
  }, [params.propertyId, router]);

  useEffect(() => {
    if (property) {
      createPaymentIntent(params.propertyId, property.rent)
        .then((data) => {
          setClientSecret(data.clientSecret);
          setAmount(data.amount);
        })
        .catch(() => {
          toast.error('Failed to initialize payment');
        });
    }
  }, [property, params.propertyId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Property Not Found</h2>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-muted/30 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-xl shadow-lg p-8 space-y-8"
            >
              {/* Header */}
              <div>
                <h1 className="text-2xl font-bold">Complete Your Payment</h1>
                <p className="text-muted-foreground">Secure payment powered by Stripe</p>
              </div>

              {/* Order Summary */}
              <div className="p-6 bg-muted rounded-xl space-y-4">
                <h3 className="font-semibold">Order Summary</h3>
                <div className="flex items-start gap-4">
                  <img
                    src={property.images?.[0] || 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=200'}
                    alt={property.title}
                    className="w-20 h-20 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-medium">{property.title}</p>
                    <p className="text-sm text-muted-foreground">{property.location}</p>
                    <p className="text-sm text-muted-foreground">{property.propertyType}</p>
                  </div>
                </div>
                <div className="flex justify-between font-semibold">
                  <span>Total Amount</span>
                  <span className="text-primary">{formatCurrency(amount)}</span>
                </div>
              </div>

              {/* Payment Form */}
              {clientSecret ? (
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <CheckoutForm property={property} amount={amount} />
                </Elements>
              ) : (
                <div className="flex justify-center">
                  <LoadingSpinner size="md" />
                </div>
              )}

              {/* Cancel */}
              <button
                onClick={() => router.back()}
                className="text-sm text-muted-foreground hover:text-foreground mx-auto block"
              >
                Cancel and return
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
