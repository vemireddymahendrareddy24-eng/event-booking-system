'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { Button } from '@/components/ui/Button';
import { Header } from '@/components/Header';
import { useRouter } from 'next/navigation';
import { 
  CalendarIcon, 
  MapPinIcon, 
  DollarSignIcon,
  ClockIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  CreditCardIcon,
  SmartphoneIcon,
  BuildingIcon,
  ArrowRightIcon,
  HomeIcon,
  TrashIcon,
  AlertTriangleIcon
} from 'lucide-react';

interface Booking {
  id: string;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  event: {
    id: string;
    title: string;
    date: string;
    location: string;
    category: string;
    image?: string;
    status: string;
  };
  tickets: {
    id: string;
    ticketType: {
      name: string;
      price: number;
    };
    quantity: number;
  }[];
}

export default function CustomerDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed' | 'pending'>('upcoming');

  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user]);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/bookings/user', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setBookings(data.bookings);
      } else {
        console.error('Failed to fetch bookings');
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'text-green-600 bg-green-50';
      case 'PENDING':
        return 'text-yellow-600 bg-yellow-50';
      case 'CANCELLED':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'text-green-600';
      case 'PENDING':
        return 'text-orange-600';
      case 'FAILED':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const filteredBookings = bookings.filter(booking => {
    if (activeTab === 'upcoming') {
      return new Date(booking.event.date) > new Date() && booking.status !== 'CANCELLED';
    } else if (activeTab === 'completed') {
      return booking.paymentStatus === 'COMPLETED';
    } else if (activeTab === 'pending') {
      return booking.paymentStatus === 'PENDING';
    }
    return false;
  });

  const handlePayment = (bookingId: string) => {
    router.push(`/payment/${bookingId}`);
  };

  const handleViewEvent = (eventId: string) => {
    router.push(`/events/${eventId}`);
  };

  const handleDeleteBooking = async (bookingId: string) => {
    if (!confirm('Are you sure you want to delete this booking? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Refresh bookings
        fetchBookings();
        alert('Booking deleted successfully');
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to delete booking');
      }
    } catch (error) {
      console.error('Delete booking error:', error);
      alert('Failed to delete booking');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Please Login</h1>
          <p className="text-gray-600">You need to be logged in to view your dashboard.</p>
          <Button onClick={() => router.push('/auth')} className="mt-4">
            Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Customer Dashboard</h1>
            <p className="text-gray-600">Manage your bookings and payments</p>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-full">
                  <CalendarIcon className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">Upcoming Events</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {bookings.filter(b => new Date(b.event.date) > new Date() && b.status !== 'CANCELLED').length}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-full">
                  <CheckCircleIcon className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">Completed Bookings</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {bookings.filter(b => b.paymentStatus === 'COMPLETED').length}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-3 bg-yellow-100 rounded-full">
                  <AlertCircleIcon className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">Pending Payments</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {bookings.filter(b => b.paymentStatus === 'PENDING').length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white shadow rounded-lg">
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8 px-6">
                <button
                  onClick={() => setActiveTab('upcoming')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'upcoming'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Upcoming Events
                </button>
                <button
                  onClick={() => setActiveTab('completed')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'completed'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Completed Bookings
                </button>
                <button
                  onClick={() => setActiveTab('pending')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === 'pending'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Pending Payments
                </button>
              </nav>
            </div>

            <div className="p-6">
              {filteredBookings.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    {activeTab === 'upcoming' && <CalendarIcon className="h-12 w-12 mx-auto" />}
                    {activeTab === 'completed' && <CheckCircleIcon className="h-12 w-12 mx-auto" />}
                    {activeTab === 'pending' && <AlertCircleIcon className="h-12 w-12 mx-auto" />}
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {activeTab === 'upcoming' && 'No Upcoming Events'}
                    {activeTab === 'completed' && 'No Completed Bookings'}
                    {activeTab === 'pending' && 'No Pending Payments'}
                  </h3>
                  <p className="text-gray-600">
                    {activeTab === 'upcoming' && 'You haven\'t registered for any upcoming events.'}
                    {activeTab === 'completed' && 'You don\'t have any completed bookings yet.'}
                    {activeTab === 'pending' && 'You don\'t have any pending payments.'}
                  </p>
                  <Button onClick={() => router.push('/')} className="mt-4">
                    Browse Events
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredBookings.map((booking) => (
                    <div key={booking.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
                        {/* Event Info */}
                        <div className="flex-1 mb-4 lg:mb-0 lg:mr-6">
                          <div className="flex items-start space-x-4">
                            {booking.event.image && (
                              <img
                                src={booking.event.image}
                                alt={booking.event.title}
                                className="w-20 h-20 rounded-lg object-cover"
                              />
                            )}
                            <div className="flex-1">
                              <h3 className="text-lg font-medium text-gray-900 mb-2">
                                {booking.event.title}
                              </h3>
                              <div className="space-y-2">
                                <div className="flex items-center text-sm text-gray-600">
                                  <CalendarIcon className="h-4 w-4 mr-2" />
                                  {new Date(booking.event.date).toLocaleDateString()}
                                </div>
                                <div className="flex items-center text-sm text-gray-600">
                                  <MapPinIcon className="h-4 w-4 mr-2" />
                                  {booking.event.location}
                                </div>
                                <div className="flex items-center text-sm text-gray-600">
                                  <DollarSignIcon className="h-4 w-4 mr-2" />
                                  ₹{booking.totalAmount}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Status and Actions */}
                        <div className="flex flex-col items-end space-y-3">
                          {/* Event Status */}
                          <div className="text-right">
                            <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${getStatusColor(booking.event.status)}`}>
                              {booking.event.status}
                            </span>
                          </div>

                          {/* Payment Status */}
                          <div className="text-right">
                            <span className={`text-sm font-medium ${getPaymentStatusColor(booking.paymentStatus)}`}>
                              Payment: {booking.paymentStatus}
                            </span>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-col space-y-2">
                            {booking.paymentStatus === 'PENDING' && (
                              <Button
                                onClick={() => handlePayment(booking.id)}
                                size="sm"
                                className="w-full"
                              >
                                <div className="flex items-center">
                                  <CreditCardIcon className="h-4 w-4 mr-2" />
                                  Complete Payment
                                </div>
                              </Button>
                            )}
                            
                            <Button
                              onClick={() => handleViewEvent(booking.event.id)}
                              variant="outline"
                              size="sm"
                              className="w-full"
                            >
                              <div className="flex items-center">
                                <ArrowRightIcon className="h-4 w-4 mr-2" />
                                View Event
                              </div>
                            </Button>

                            {booking.paymentStatus !== 'COMPLETED' && (
                              <Button
                                onClick={() => handleDeleteBooking(booking.id)}
                                variant="outline"
                                size="sm"
                                className="w-full text-red-600 border-red-300 hover:bg-red-50"
                              >
                                <div className="flex items-center">
                                  <TrashIcon className="h-4 w-4 mr-2" />
                                  Delete Booking
                                </div>
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Booking Details */}
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <h4 className="text-sm font-medium text-gray-900 mb-2">Booking Details</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Booking ID:</span>
                            <span className="ml-2 font-medium text-gray-900">{booking.id}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Booked on:</span>
                            <span className="ml-2 font-medium text-gray-900">
                              {new Date(booking.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="md:col-span-2">
                            <span className="text-gray-600">Tickets:</span>
                            <div className="mt-1">
                              {booking.tickets.map((ticket, index) => (
                                <div key={index} className="text-gray-900">
                                  {ticket.quantity}x {ticket.ticketType.name} (₹{ticket.ticketType.price} each)
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
