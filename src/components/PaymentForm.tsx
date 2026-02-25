import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Loader2, CheckCircle, CreditCard } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { apiUrl, apiFetch } from '@/lib/api';

interface PaymentFormProps {
  courseTitle: string;
  amount: number;
  courseId: string;
  onCancel: () => void;
}

const PaymentForm: React.FC<PaymentFormProps> = ({
  courseTitle,
  amount,
  courseId,
  onCancel,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Generate payment reference using courseId
      const paymentRef = String(courseId);

      // Build the POST request URL with query parameters
      const params = new URLSearchParams({
        amount: String(amount),
        paymentRef: paymentRef,
      });

      const fullUrl = apiUrl(`api/Payment/payment?${params.toString()}`);

      console.debug('[PaymentForm] Course unlock:', {
        courseId: courseId,
        courseIdType: typeof courseId,
        paymentRef: paymentRef,
        amount: amount,
      });
      console.debug('[PaymentForm] Full payment URL:', fullUrl);

      // Send POST request using apiFetch to include auth headers
      const response = await apiFetch(`api/Payment/payment?${params.toString()}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amount,
          paymentRef: paymentRef,
        }),
      });

      if (!response.ok) {
        throw new Error(`Payment initiation failed: ${response.statusText}`);
      }

      // Log response details for debugging
      const contentType = response.headers.get('content-type');
      const responseText = await response.text();

      console.debug('[PaymentForm] Response status:', response.status);
      console.debug('[PaymentForm] Response content-type:', contentType);
      console.debug('[PaymentForm] Response text:', responseText);
      console.debug('[PaymentForm] Response text length:', responseText.length);

      // If we got a 200 response with empty body, check for Location header or redirect URL
      if (response.status === 200 && (!responseText || !responseText.trim())) {
        const locationHeader = response.headers.get('location');

        console.log('[PaymentForm] Payment initiated successfully (200 OK with empty response)');
        console.log('[PaymentForm] Location header:', locationHeader);

        if (locationHeader) {
          // Redirect to the URL in Location header (e.g., Pesapal)
          console.log('[PaymentForm] Redirecting to location header:', locationHeader);
          window.location.href = locationHeader;
          return;
        }

        // If no Location header, show success and wait for manual redirect or page refresh
        toast({
          title: 'Success',
          description: 'Payment initiated successfully.',
          variant: 'default',
        });
        return;
      }

      let data;

      if (responseText && responseText.trim()) {
        try {
          data = JSON.parse(responseText);
          console.debug('[PaymentForm] Parsed data:', data);
        } catch (parseError) {
          console.error('[PaymentForm] Failed to parse JSON:', parseError);
          console.error('[PaymentForm] Response text:', responseText);
          throw new Error('Invalid response from server - Failed to parse JSON');
        }

        // Redirect to Pesapal payment URL
        if (data.message && typeof data.message === 'string' && data.message.startsWith('http')) {
          window.location.href = data.message;
        } else if (data.redirectUrl) {
          window.location.href = data.redirectUrl;
        } else {
          console.error('[PaymentForm] No redirect URL in response:', data);
          throw new Error('No payment URL received from server');
        }
      } else {
        throw new Error(`Empty response from server (HTTP ${response.status})`);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Payment initiation failed';
      setError(errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
      setLoading(false);
    }
  };

  return (
    <Card className="w-full border border-gray-200 shadow-sm">
      <CardHeader className="bg-gradient-to-r from-teal-50 to-blue-50 border-b border-teal-100 py-4 px-5">
        <div className="flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-amber-600" />
          <CardTitle className="text-base font-semibold text-gray-900">Complete Payment</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Payment Summary */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 space-y-3">
            <div>
              <div className="text-xs font-semibold text-gray-600 mb-1">Course</div>
              <div className="text-sm font-medium text-gray-900">{courseTitle}</div>
            </div>
            <div className="border-t border-gray-200 pt-3">
              <div className="text-xs font-semibold text-gray-600 mb-1">Amount</div>
              <div className="text-lg font-bold text-amber-600">KSh {amount.toLocaleString()}</div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded p-3 flex gap-2">
              <AlertCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-red-700">{error}</div>
            </div>
          )}

          {/* Buttons */}
          <div className="flex gap-2 pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={loading}
              className="flex-1 h-9 text-sm font-medium"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 h-9 text-sm font-medium bg-amber-600 hover:bg-amber-700 text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Pay
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default PaymentForm;
