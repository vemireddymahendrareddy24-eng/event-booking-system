'use client';

import React, { useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { Button } from '@/components/ui/Button';
import { Header } from '@/components/Header';
import { useRouter } from 'next/navigation';
import { 
  CreditCardIcon, 
  SmartphoneIcon, 
  BuildingIcon,
  ShieldIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  HomeIcon
} from 'lucide-react';

export default function PaymentOptionsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Please Login</h1>
          <p className="text-gray-600">You need to be logged in to view payment options.</p>
          <Button onClick={() => router.push('/auth')} className="mt-4">
            Login
          </Button>
        </div>
      </div>
    );
  }

  const paymentMethods = [
    {
      id: 'upi',
      title: 'UPI Payment',
      description: 'Pay using UPI apps like PhonePe, Paytm, Google Pay, and more',
      icon: SmartphoneIcon,
      features: [
        'Instant payment confirmation',
        'Supports all major UPI apps',
        'No additional charges',
        'Secure and encrypted transactions'
      ],
      apps: [
        { name: 'PhonePe', icon: '📱', color: 'bg-purple-500' },
        { name: 'Paytm', icon: '💰', color: 'bg-blue-500' },
        { name: 'Google Pay', icon: '💚', color: 'bg-green-500' },
        { name: 'Other UPI Apps', icon: '💳', color: 'bg-gray-500' }
      ]
    },
    {
      id: 'card',
      title: 'Credit/Debit Card',
      description: 'Pay using Visa, Mastercard, RuPay, and other major cards',
      icon: CreditCardIcon,
      features: [
        'Supports Visa, Mastercard, RuPay',
        '3D secure authentication',
        'EMI options available',
        'Global acceptance'
      ],
      cards: [
        { name: 'Visa', icon: '💳', color: 'bg-blue-600' },
        { name: 'Mastercard', icon: '💳', color: 'bg-red-600' },
        { name: 'RuPay', icon: '💳', color: 'bg-orange-500' },
        { name: 'American Express', icon: '💳', color: 'bg-blue-800' }
      ]
    },
    {
      id: 'netbanking',
      title: 'Net Banking',
      description: 'Direct bank transfer from your bank account',
      icon: BuildingIcon,
      features: [
        'All major Indian banks supported',
        'Secure bank-level encryption',
        'Transaction history tracking',
        'No card required'
      ],
      banks: [
        { name: 'State Bank of India', icon: '🏦', code: 'SBI', color: 'bg-blue-500' },
        { name: 'HDFC Bank', icon: '🏦', code: 'HDFC', color: 'bg-blue-600' },
        { name: 'ICICI Bank', icon: '🏦', code: 'ICICI', color: 'bg-orange-500' },
        { name: 'Punjab National Bank', icon: '🏦', code: 'PNB', color: 'bg-yellow-600' },
        { name: 'Bank of Baroda', icon: '🏦', code: 'BOB', color: 'bg-red-600' },
        { name: 'Union Bank of India', icon: '🏦', code: 'UBI', color: 'bg-green-600' }
      ]
    }
  ];

  const handleMethodSelect = (methodId: string) => {
    setSelectedMethod(methodId);
  };

  const handleContinue = () => {
    if (selectedMethod === 'upi') {
      router.push('/payment-methods/upi');
    } else if (selectedMethod === 'card') {
      router.push('/payment-methods/card');
    } else if (selectedMethod === 'netbanking') {
      router.push('/payment-methods/netbanking');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-6xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Payment Options</h1>
            <p className="text-lg text-gray-600">
              Choose your preferred payment method for booking events
            </p>
          </div>

          {/* Security Badge */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8">
            <div className="flex items-center justify-center">
              <ShieldIcon className="h-6 w-6 text-green-600 mr-3" />
              <div className="text-center">
                <h3 className="text-lg font-medium text-green-900">Secure Payments</h3>
                <p className="text-green-700">
                  All transactions are encrypted and secure. Your payment information is safe with us.
                </p>
              </div>
            </div>
          </div>

          {/* Payment Methods Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {paymentMethods.map((method) => (
              <div
                key={method.id}
                onClick={() => handleMethodSelect(method.id)}
                className={`bg-white rounded-lg shadow-lg p-6 cursor-pointer transition-all hover:shadow-xl ${
                  selectedMethod === method.id
                    ? 'ring-2 ring-blue-500 border-2 border-blue-500'
                    : 'border-2 border-gray-200 hover:border-blue-300'
                }`}
              >
                {/* Icon and Title */}
                <div className="text-center mb-4">
                  <div className={`inline-flex p-4 rounded-full mb-3 ${
                    method.id === 'upi' ? 'bg-purple-100' :
                    method.id === 'card' ? 'bg-blue-100' :
                    'bg-green-100'
                  }`}>
                    <method.icon className={`h-8 w-8 ${
                      method.id === 'upi' ? 'text-purple-600' :
                      method.id === 'card' ? 'text-blue-600' :
                      'text-green-600'
                    }`} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {method.title}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {method.description}
                  </p>
                </div>

                {/* Features */}
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Features:</h4>
                  <ul className="space-y-2">
                    {method.features.map((feature, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircleIcon className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Supported Apps/Banks */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-3">
                    {method.id === 'upi' ? 'Supported Apps:' :
                     method.id === 'card' ? 'Supported Cards:' :
                     'Supported Banks:'}
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {(method.id === 'upi' ? method.apps :
                      method.id === 'card' ? method.cards :
                      method.banks).map((item, index) => (
                      <div
                        key={index}
                        className={`flex items-center p-2 rounded-lg ${
                          method.id === 'upi' ? item.color :
                          method.id === 'card' ? item.color :
                          ('color' in item ? item.color : 'bg-gray-100')
                        }`}
                      >
                        <span className="text-white text-sm font-medium mr-2">
                          {item.icon}
                        </span>
                        <span className="text-sm text-gray-900">
                          {item.name}
                          {method.id === 'netbanking' && 'code' in item && (
                            <span className="text-xs text-gray-500 ml-1">({item.code})</span>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Selection Indicator */}
                {selectedMethod === method.id && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-center">
                      <CheckCircleIcon className="h-5 w-5 text-green-500 mr-2" />
                      <span className="text-sm font-medium text-green-900">Selected</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Action Button */}
          <div className="text-center">
            <Button
              onClick={handleContinue}
              disabled={!selectedMethod}
              size="lg"
              className="px-8"
            >
              {selectedMethod ? (
                <div className="flex items-center">
                  Continue with {paymentMethods.find(m => m.id === selectedMethod)?.title}
                  <ArrowRightIcon className="h-4 w-4 ml-2" />
                </div>
              ) : (
                'Select a Payment Method'
              )}
            </Button>
          </div>

          {/* Help Section */}
          <div className="mt-12 bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Need Help?</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Payment Issues</h4>
                <p className="text-gray-600">
                  If your payment fails, check your internet connection and try again. 
                  Contact your bank if issues persist.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Security</h4>
                <p className="text-gray-600">
                  Never share your payment details. We'll never ask for your password or OTP.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Refunds</h4>
                <p className="text-gray-600">
                  Refunds are processed within 5-7 business days. Contact support for assistance.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
