'use client';

import React from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { Button } from '@/components/ui/Button';
import { LogOutIcon, UserIcon, CalendarIcon } from 'lucide-react';

export function Header() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <CalendarIcon className="h-8 w-8 text-blue-600 mr-3" />
            <h1 className="text-xl font-bold text-gray-900">Event Booking</h1>
          </div>

          <nav className="flex items-center space-x-4">
            {user ? (
              <>
                <div className="flex items-center space-x-2">
                  <UserIcon className="h-5 w-5 text-gray-500" />
                  <span className="text-sm text-gray-700">
                    {user.name}
                    <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      {user.role}
                    </span>
                  </span>
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.location.href = '/account'}
                >
                  Account
                </Button>
                
                {user.role === 'ORGANIZER' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.location.href = '/organizer'}
                  >
                    Dashboard
                  </Button>
                )}
                
                {user.role === 'CUSTOMER' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.location.href = '/customer'}
                  >
                    My Bookings
                  </Button>
                )}
                
                {user.role === 'ADMIN' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.location.href = '/admin'}
                  >
                    Admin Panel
                  </Button>
                )}
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="flex items-center space-x-1"
                >
                  <LogOutIcon className="h-4 w-4" />
                  <span>Logout</span>
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.location.href = '/auth'}
                >
                  Sign Up
                </Button>
                <Button
                  size="sm"
                  onClick={() => window.location.href = '/auth'}
                >
                  Sign In
                </Button>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
