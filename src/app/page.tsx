'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { Button } from '@/components/ui/Button';
import { Header } from '@/components/Header';
import { SearchIcon, FilterIcon, CalendarIcon, MapPinIcon, DollarSignIcon } from 'lucide-react';

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  category: string;
  status: string;
  image?: string;
  organizer: {
    id: string;
    name: string;
    email: string;
  };
  _count: {
    bookings: number;
  };
  ticketTypes: {
    id: string;
    name: string;
    description?: string;
    price: number;
    quantity: number;
    sold: number;
  }[];
}

export default function HomePage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  useEffect(() => {
    fetchEvents();
  }, [search, category]);

  const fetchEvents = async () => {
    try {
      const params = new URLSearchParams({
        status: 'PUBLISHED',
        ...(search && { search }),
        ...(category && { category }),
      });

      const response = await fetch(`/api/events/public?${params}`);
      
      if (response.ok) {
        const data = await response.json();
        setEvents(data.events);
      }
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setSearch(searchInput);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handleCategoryChange = (newCategory: string) => {
    setCategory(newCategory);
    setSearch(searchInput); // Trigger search with current input
  };

  const bookEvent = async (eventId: string, tickets: { ticketTypeId: string; quantity: number }[]) => {
    if (!user) {
      // Redirect to login page instead of just showing alert
      window.location.href = '/auth?mode=login';
      return;
    }

    // Calculate total amount for dummy payment
    const totalAmount = tickets.reduce((total, ticket) => {
      const ticketType = events.find(e => e.id === eventId)?.ticketTypes.find(t => t.id === ticket.ticketTypeId);
      return total + (ticketType?.price || 0) * ticket.quantity;
    }, 0);

    // Redirect to dummy payment page with booking details
    const params = new URLSearchParams({
      eventId,
      tickets: JSON.stringify(tickets),
      amount: totalAmount.toString()
    });
    
    window.location.href = `/dummy-payment?${params.toString()}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center" style={{ height: 'calc(100vh - 4rem)' }}>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Discover Amazing Events</h1>
            <p className="text-lg text-gray-600">Find and book tickets for the best events in your area</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="flex-1 relative">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search events by name, location, or genre..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">All Categories</option>
              <option value="music">Music</option>
              <option value="sports">Sports</option>
              <option value="arts">Arts & Culture</option>
              <option value="business">Business</option>
              <option value="technology">Technology</option>
              <option value="food">Food & Drink</option>
              <option value="comedy">Comedy</option>
              <option value="theater">Theater</option>
              <option value="workshop">Workshops</option>
              <option value="festival">Festivals</option>
              <option value="conference">Conferences</option>
              <option value="exhibition">Exhibitions</option>
            </select>
            <Button
              onClick={handleSearch}
              className="px-6"
            >
              Search
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <div key={event.id} className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow">
                {event.image && (
                  <img 
                    src={event.image} 
                    alt={event.title}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-medium text-gray-900">{event.title}</h3>
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                      {event.category}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2">{event.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-500">
                      <CalendarIcon className="h-4 w-4 mr-2" />
                      {new Date(event.date).toLocaleDateString()} at {new Date(event.date).toLocaleTimeString()}
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <MapPinIcon className="h-4 w-4 mr-2" />
                      {event.location}
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <DollarSignIcon className="h-4 w-4 mr-2" />
                      {event.ticketTypes.length > 0 ? `$${Math.min(...event.ticketTypes.map(t => t.price))} - $${Math.max(...event.ticketTypes.map(t => t.price))}` : 'Free'}
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <span className="font-medium">{event._count.bookings}</span> people attending
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => setSelectedEvent(event)}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {events.length === 0 && (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
              <p className="text-gray-500">Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      </div>

      {selectedEvent && (
        <EventDetailsModal 
          event={selectedEvent}
          user={user}
          onClose={() => setSelectedEvent(null)}
          onBook={(tickets) => {
            bookEvent(selectedEvent.id, tickets);
            setSelectedEvent(null);
          }}
        />
      )}
    </div>
  );
}

function EventDetailsModal({ 
  event, 
  user,
  onClose, 
  onBook 
}: { 
  event: Event; 
  user: any;
  onClose: () => void; 
  onBook: (tickets: { ticketTypeId: string; quantity: number }[]) => void;
}) {
  const [ticketQuantities, setTicketQuantities] = useState<Record<string, number>>(
    event.ticketTypes.reduce((acc, ticket) => ({ ...acc, [ticket.id]: 0 }), {})
  );

  const updateQuantity = (ticketId: string, quantity: number) => {
    setTicketQuantities(prev => ({ ...prev, [ticketId]: quantity }));
  };

  const getTotalPrice = () => {
    return event.ticketTypes.reduce((total, ticket) => {
      return total + (ticket.price * (ticketQuantities[ticket.id] || 0));
    }, 0);
  };

  const getTotalTickets = () => {
    return Object.values(ticketQuantities).reduce((total, quantity) => total + quantity, 0);
  };

  const handleBook = () => {
    const tickets = Object.entries(ticketQuantities)
      .filter(([_, quantity]) => quantity > 0)
      .map(([ticketTypeId, quantity]) => ({ ticketTypeId, quantity }));
    
    if (tickets.length === 0) {
      alert('Please select at least one ticket');
      return;
    }
    
    onBook(tickets);
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-2/3 shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-medium text-gray-900">{event.title}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 text-2xl"
          >
            ×
          </button>
        </div>

        {!user && (
          <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
            <p className="text-sm text-blue-800">
              <strong>Login required:</strong> Please login to book tickets for this event.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            {event.image && (
              <img 
                src={event.image} 
                alt={event.title}
                className="w-full h-64 object-cover rounded-lg mb-4"
              />
            )}
            <p className="text-gray-600 mb-4">{event.description}</p>
            <div className="space-y-2">
              <div className="flex items-center text-sm text-gray-500">
                <CalendarIcon className="h-4 w-4 mr-2" />
                {new Date(event.date).toLocaleDateString()} at {new Date(event.date).toLocaleTimeString()}
              </div>
              <div className="flex items-center text-sm text-gray-500">
                <MapPinIcon className="h-4 w-4 mr-2" />
                {event.location}
              </div>
              <div className="flex items-center text-sm text-gray-500">
                <span className="font-medium">Organized by:</span> {event.organizer.name}
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-4">Select Tickets</h4>
            <div className="space-y-4">
              {event.ticketTypes.map((ticket) => (
                <div key={ticket.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h5 className="font-medium text-gray-900">{ticket.name}</h5>
                      {ticket.description && (
                        <p className="text-sm text-gray-500">{ticket.description}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-medium text-gray-900">${ticket.price}</p>
                      <p className="text-sm text-gray-500">{ticket.quantity - ticket.sold} available</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => updateQuantity(ticket.id, Math.max(0, ticketQuantities[ticket.id] - 1))}
                      className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                    >
                      -
                    </button>
                    <span className="w-12 text-center">{ticketQuantities[ticket.id] || 0}</span>
                    <button
                      onClick={() => updateQuantity(ticket.id, Math.min(ticket.quantity - ticket.sold, (ticketQuantities[ticket.id] || 0) + 1))}
                      className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t pt-4">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-medium text-gray-900">
                  Total ({getTotalTickets()} tickets)
                </span>
                <span className="text-2xl font-bold text-gray-900">
                  ${getTotalPrice().toFixed(2)}
                </span>
              </div>
              <Button
                onClick={handleBook}
                disabled={getTotalTickets() === 0}
                className="w-full"
              >
                Book Now
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
