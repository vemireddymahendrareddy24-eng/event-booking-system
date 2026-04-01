'use client';

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { ArrowLeftIcon } from 'lucide-react';

export default function DummyPaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const eventId = searchParams.get('eventId');
  const tickets = searchParams.get('tickets');
  const amount = searchParams.get('amount');

  const handlePaymentMethod = (method: string) => {
    // Just show a message and redirect back to events
    alert(`${method} payment simulation complete. This is a demo website with no real payments.`);
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="max-w-md w-full p-6">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-8"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          <span>Back</span>
        </button>

        {/* Payment Title */}
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Payment</h1>
          <p className="text-lg text-gray-600 mb-2">This is a demo payment page</p>
          <p className="text-sm text-gray-500">No real payments will be processed</p>
        </div>

        {/* Order Summary */}
        <div className="bg-gray-50 rounded-lg p-6 mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Event ID:</span>
              <span className="text-gray-900">{eventId || 'N/A'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Tickets:</span>
              <span className="text-gray-900">{tickets || 'N/A'}</span>
            </div>
            <div className="flex justify-between font-medium text-base pt-2 border-t">
              <span className="text-gray-900">Total Amount:</span>
              <span className="text-gray-900">₹{amount || '0'}</span>
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="space-y-4">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Select Payment Method</h2>
          
          {/* UPI Button */}
          <Button
            onClick={() => handlePaymentMethod('UPI')}
            className="w-full h-16 text-lg"
            size="lg"
          >
            Pay with UPI
          </Button>

          {/* Card Button */}
          <Button
            onClick={() => handlePaymentMethod('Card')}
            className="w-full h-16 text-lg"
            size="lg"
          >
            Pay with Card
          </Button>

          {/* Net Banking Button */}
          <Button
            onClick={() => handlePaymentMethod('Net Banking')}
            className="w-full h-16 text-lg"
            size="lg"
          >
            Pay with Net Banking
          </Button>
        </div>

        {/* Demo Notice */}
        <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800 text-center">
            <strong>Demo Notice:</strong> This is a development website for testing purposes only. 
            No actual payments are processed.
          </p>
        </div>
      </div>
    </div>
  );
}
