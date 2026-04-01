'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Header } from '@/components/Header';
import { CalendarIcon, MapPinIcon, DollarSignIcon, HomeIcon } from 'lucide-react';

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
  };
  tickets: {
    id: string;
    ticketType: {
      name: string;
      price: number;
    };
  }[];
}

export default function AccountPage() {
  const { user, logout } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUPI, setEditingUPI] = useState(false);
  const [upiAddress, setUpiAddress] = useState(user?.upiAddress || '');

  useEffect(() => {
    if (user) {
      fetchBookings();
      setUpiAddress(user.upiAddress || '');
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
      }
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateUPIAddress = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/user/upi', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ upiAddress }),
      });

      if (response.ok) {
        setEditingUPI(false);
        alert('UPI address updated successfully!');
      } else {
        alert('Failed to update UPI address');
      }
    } catch (error) {
      alert('Failed to update UPI address');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Please Login</h1>
          <p className="text-gray-600">You need to be logged in to view your account.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="mb-8 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">My Account</h1>
              <p className="text-gray-600">Manage your profile and bookings</p>
            </div>
            <Button
              variant="outline"
              onClick={() => window.location.href = '/'}
              className="flex items-center space-x-2"
            >
              <HomeIcon className="h-4 w-4" />
              <span>Home</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Profile Section */}
            <div className="lg:col-span-1">
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Profile Information</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Name</label>
                    <p className="mt-1 text-sm text-gray-900">{user.name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <p className="mt-1 text-sm text-gray-900">{user.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Account Type</label>
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                      {user.role}
                    </span>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">UPI Address</label>
                    {editingUPI ? (
                      <div className="space-y-2">
                        <Input
                          type="text"
                          value={upiAddress}
                          onChange={(e) => setUpiAddress(e.target.value)}
                          placeholder="your-upi@paytm"
                        />
                        <div className="flex space-x-2">
                          <Button size="sm" onClick={updateUPIAddress}>
                            Save
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setEditingUPI(false)}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-900">
                          {upiAddress || 'Not set'}
                        </p>
                        <Button size="sm" variant="outline" onClick={() => setEditingUPI(true)}>
                          Edit
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bookings Section */}
            <div className="lg:col-span-2">
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">My Bookings</h2>
                
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : bookings.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No bookings found</p>
                    <Button
                      className="mt-4"
                      onClick={() => window.location.href = '/'}
                    >
                      Browse Events
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookings.map((booking) => (
                      <div key={booking.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="text-lg font-medium text-gray-900">{booking.event.title}</h3>
                            <div className="flex items-center text-sm text-gray-500 mt-1">
                              <CalendarIcon className="h-4 w-4 mr-1" />
                              {new Date(booking.event.date).toLocaleDateString()}
                            </div>
                            <div className="flex items-center text-sm text-gray-500 mt-1">
                              <MapPinIcon className="h-4 w-4 mr-1" />
                              {booking.event.location}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-medium text-gray-900">${booking.totalAmount}</p>
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              booking.paymentStatus === 'COMPLETED' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {booking.paymentStatus}
                            </span>
                          </div>
                        </div>
                        
                        <div className="border-t pt-3">
                          <p className="text-sm font-medium text-gray-700 mb-2">Tickets:</p>
                          <div className="space-y-1">
                            {booking.tickets.map((ticket) => (
                              <div key={ticket.id} className="flex justify-between text-sm">
                                <span className="text-gray-600">{ticket.ticketType.name}</span>
                                <span className="text-gray-900">${ticket.ticketType.price}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        
                        <div className="mt-3 flex justify-between items-center text-sm text-gray-500">
                          <span>Booked on {new Date(booking.createdAt).toLocaleDateString()}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            booking.status === 'CONFIRMED' 
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {booking.status}
                          </span>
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
    </div>
  );
}
