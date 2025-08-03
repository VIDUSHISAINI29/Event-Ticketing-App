import { useState, useRef, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { Calendar as CalendarIcon, MapPin, Clock, Users, Filter, Plus, Search, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import toast from 'react-hot-toast';
import { getCurrentLocation, calculateDistance } from '@/lib/location';

const events = [
  {
    id: '1',
    title: 'Summer Music Festival 2024',
    start: '2024-07-15T18:00:00',
    end: '2024-07-15T23:00:00',
    backgroundColor: '#8b5cf6',
    borderColor: '#7c3aed',
    extendedProps: {
      location: 'Central Park, New York',
      coordinates: { lat: 40.7829, lng: -73.9654 },
      price: 89.99,
      category: 'Music',
      attendees: 2500,
      description: 'Experience the biggest summer music festival with top artists from around the world.',
      organizer: 'Music Events NYC',
      image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&h=600&fit=crop'
    }
  },
  {
    id: '2',
    title: 'Tech Innovation Summit',
    start: '2024-08-20T09:00:00',
    end: '2024-08-20T17:00:00',
    backgroundColor: '#06b6d4',
    borderColor: '#0891b2',
    extendedProps: {
      location: 'Convention Center, San Francisco',
      coordinates: { lat: 37.7749, lng: -122.4194 },
      price: 299.99,
      category: 'Technology',
      attendees: 1200,
      description: 'Join industry leaders and innovators for the future of technology.',
      organizer: 'TechCorp Events',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop'
    }
  },
  {
    id: '3',
    title: 'Food & Wine Festival',
    start: '2024-09-10T16:00:00',
    end: '2024-09-10T22:00:00',
    backgroundColor: '#f59e0b',
    borderColor: '#d97706',
    extendedProps: {
      location: 'Waterfront Plaza, Miami',
      coordinates: { lat: 25.7617, lng: -80.1918 },
      price: 125.50,
      category: 'Food & Drink',
      attendees: 800,
      description: 'Savor exquisite cuisines and premium wines from renowned chefs.',
      organizer: 'Culinary Events Miami',
      image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&h=600&fit=crop'
    }
  },
  {
    id: '4',
    title: 'Art Gallery Opening',
    start: '2024-07-22T19:00:00',
    end: '2024-07-22T22:00:00',
    backgroundColor: '#ec4899',
    borderColor: '#db2777',
    extendedProps: {
      location: 'Modern Art Museum, Chicago',
      coordinates: { lat: 41.8781, lng: -87.6298 },
      price: 45.00,
      category: 'Arts & Culture',
      attendees: 300,
      description: 'Discover contemporary art from emerging and established artists.',
      organizer: 'Chicago Art Society',
      image: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800&h=600&fit=crop'
    }
  },
  {
    id: '5',
    title: 'Basketball Championship',
    start: '2024-08-05T20:00:00',
    end: '2024-08-05T22:30:00',
    backgroundColor: '#10b981',
    borderColor: '#059669',
    extendedProps: {
      location: 'Sports Arena, Los Angeles',
      coordinates: { lat: 34.0522, lng: -118.2437 },
      price: 150.00,
      category: 'Sports',
      attendees: 15000,
      description: 'Watch the most exciting basketball championship of the year.',
      organizer: 'LA Sports Events',
      image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&h=600&fit=crop'
    }
  }
];

export default function Calendar() {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [view, setView] = useState('dayGridMonth');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const [locationRadius, setLocationRadius] = useState('all');
  const [isAddEventOpen, setIsAddEventOpen] = useState(false);
  const [eventsWithDistance, setEventsWithDistance] = useState(events);
  const [newEvent, setNewEvent] = useState({
    title: '',
    start: '',
    end: '',
    location: '',
    category: 'Music',
    description: '',
    price: ''
  });
  const calendarRef = useRef(null);

  useEffect(() => {
    // Get user's location and calculate distances
    const fetchLocation = async () => {
      try {
        const location = await getCurrentLocation();
        setUserLocation(location);
        
        // Calculate distances for all events
        const eventsWithDist = events.map(event => {
          if (event.extendedProps.coordinates) {
            const distance = calculateDistance(
              location.lat,
              location.lng,
              event.extendedProps.coordinates.lat,
              event.extendedProps.coordinates.lng
            );
            return {
              ...event,
              extendedProps: {
                ...event.extendedProps,
                distance
              }
            };
          }
          return event;
        });
        
        setEventsWithDistance(eventsWithDist);
        toast.success(`Location detected: ${location.city || 'Unknown'}, ${location.country || 'Unknown'}`);
      } catch (error) {
        console.error('Location detection failed:', error);
        toast.error('Could not detect location. Showing all events.');
        setEventsWithDistance(events);
      }
    };

    fetchLocation();
  }, []);

  const filteredEvents = eventsWithDistance.filter(event => {
    // Category filter
    if (categoryFilter !== 'all' && 
        event.extendedProps.category.toLowerCase().replace(' & ', '-').replace(' ', '-') !== categoryFilter) {
      return false;
    }
    
    // Search filter
    if (searchTerm && !event.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !event.extendedProps.location.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    
    // Location radius filter
    if (locationRadius !== 'all' && event.extendedProps.distance) {
      const radius = parseInt(locationRadius);
      if (event.extendedProps.distance > radius) {
        return false;
      }
    }
    
    return true;
  });

  const handleEventClick = (info) => {
    const event = eventsWithDistance.find(e => e.id === info.event.id);
    if (event) {
      setSelectedEvent(event);
    }
  };

  const handleDateClick = (info) => {
    setNewEvent({
      ...newEvent,
      start: info.dateStr + 'T09:00',
      end: info.dateStr + 'T10:00'
    });
    setIsAddEventOpen(true);
  };

  const handleAddEvent = () => {
    if (!newEvent.title || !newEvent.start || !newEvent.location) {
      toast.error('Please fill in all required fields');
      return;
    }

    const eventToAdd = {
      id: `custom-${Date.now()}`,
      title: newEvent.title,
      start: newEvent.start,
      end: newEvent.end || newEvent.start,
      backgroundColor: '#8b5cf6',
      borderColor: '#7c3aed',
      extendedProps: {
        location: newEvent.location,
        price: parseFloat(newEvent.price) || 0,
        category: newEvent.category,
        attendees: 0,
        description: newEvent.description,
        organizer: 'You',
        isCustom: true
      }
    };

    setEventsWithDistance([...eventsWithDistance, eventToAdd]);
    setIsAddEventOpen(false);
    setNewEvent({
      title: '',
      start: '',
      end: '',
      location: '',
      category: 'Music',
      description: '',
      price: ''
    });
    toast.success('Event added successfully!');
  };

  const changeView = (newView) => {
    setView(newView);
    const calendarApi = calendarRef.current?.getApi();
    if (calendarApi) {
      calendarApi.changeView(newView);
    }
  };

  const requestLocation = async () => {
    try {
      const location = await getCurrentLocation();
      setUserLocation(location);
      
      // Recalculate distances
      const eventsWithDist = eventsWithDistance.map(event => {
        if (event.extendedProps.coordinates) {
          const distance = calculateDistance(
            location.lat,
            location.lng,
            event.extendedProps.coordinates.lat,
            event.extendedProps.coordinates.lng
          );
          return {
            ...event,
            extendedProps: {
              ...event.extendedProps,
              distance
            }
          };
        }
        return event;
      });
      
      setEventsWithDistance(eventsWithDist);
      toast.success(`Location updated: ${location.city || 'Unknown'}, ${location.country || 'Unknown'}`);
    } catch (error) {
      toast.error('Could not access location. Please enable location services.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Interactive Event Calendar
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            View, search, and add events with location-based filtering
          </p>
          {userLocation && (
            <div className="flex items-center justify-center text-purple-600 mt-4">
              <MapPin className="h-5 w-5 mr-2" />
              <span>
                Located in {userLocation.city || 'Unknown'}, {userLocation.country || 'Unknown'}
              </span>
            </div>
          )}
        </div>

        {/* Enhanced Controls */}
        <div className="mb-8 space-y-4">
          {/* Search and Location */}
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Search events or locations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 rounded-full border-purple-200 focus:border-purple-400"
              />
            </div>
            
            {!userLocation && (
              <Button
                onClick={requestLocation}
                variant="outline"
                className="border-purple-600 text-purple-600 hover:bg-purple-50"
              >
                <Navigation className="h-4 w-4 mr-2" />
                Enable Location
              </Button>
            )}

            <Dialog open={isAddEventOpen} onOpenChange={setIsAddEventOpen}>
              <DialogTrigger asChild>
                <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Event
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Add New Event</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="title">Event Title *</Label>
                    <Input
                      id="title"
                      value={newEvent.title}
                      onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                      placeholder="Enter event title"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="start">Start Date & Time *</Label>
                      <Input
                        id="start"
                        type="datetime-local"
                        value={newEvent.start}
                        onChange={(e) => setNewEvent({...newEvent, start: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="end">End Date & Time</Label>
                      <Input
                        id="end"
                        type="datetime-local"
                        value={newEvent.end}
                        onChange={(e) => setNewEvent({...newEvent, end: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="location">Location *</Label>
                    <Input
                      id="location"
                      value={newEvent.location}
                      onChange={(e) => setNewEvent({...newEvent, location: e.target.value})}
                      placeholder="Enter event location"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Select value={newEvent.category} onValueChange={(value) => setNewEvent({...newEvent, category: value})}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Music">Music</SelectItem>
                          <SelectItem value="Technology">Technology</SelectItem>
                          <SelectItem value="Food & Drink">Food & Drink</SelectItem>
                          <SelectItem value="Sports">Sports</SelectItem>
                          <SelectItem value="Arts & Culture">Arts & Culture</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="price">Price ($)</Label>
                      <Input
                        id="price"
                        type="number"
                        value={newEvent.price}
                        onChange={(e) => setNewEvent({...newEvent, price: e.target.value})}
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      value={newEvent.description}
                      onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
                      placeholder="Enter event description"
                    />
                  </div>
                  
                  <Button onClick={handleAddEvent} className="w-full bg-purple-600 hover:bg-purple-700">
                    Add Event
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* View and Filter Controls */}
          <div className="flex flex-col lg:flex-row justify-between items-center space-y-4 lg:space-y-0">
            {/* View Controls */}
            <div className="flex items-center space-x-4">
              <Button
                variant={view === 'dayGridMonth' ? 'default' : 'outline'}
                onClick={() => changeView('dayGridMonth')}
                className="rounded-full"
              >
                Month
              </Button>
              <Button
                variant={view === 'timeGridWeek' ? 'default' : 'outline'}
                onClick={() => changeView('timeGridWeek')}
                className="rounded-full"
              >
                Week
              </Button>
              <Button
                variant={view === 'timeGridDay' ? 'default' : 'outline'}
                onClick={() => changeView('timeGridDay')}
                className="rounded-full"
              >
                Day
              </Button>
            </div>

            {/* Filter Controls */}
            <div className="flex items-center space-x-4">
              <Filter className="h-5 w-5 text-gray-600" />
              
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="music">Music</SelectItem>
                  <SelectItem value="technology">Technology</SelectItem>
                  <SelectItem value="food-drink">Food & Drink</SelectItem>
                  <SelectItem value="sports">Sports</SelectItem>
                  <SelectItem value="arts-culture">Arts & Culture</SelectItem>
                </SelectContent>
              </Select>

              {userLocation && (
                <Select value={locationRadius} onValueChange={setLocationRadius}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Distance" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Distances</SelectItem>
                    <SelectItem value="5">Within 5km</SelectItem>
                    <SelectItem value="10">Within 10km</SelectItem>
                    <SelectItem value="25">Within 25km</SelectItem>
                    <SelectItem value="50">Within 50km</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Calendar */}
          <div className="lg:col-span-3">
            <Card className="shadow-xl bg-white dark:bg-gray-800">
              <CardContent className="p-6">
                <FullCalendar
                  ref={calendarRef}
                  plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                  initialView="dayGridMonth"
                  headerToolbar={{
                    left: 'prev,next today',
                    center: 'title',
                    right: ''
                  }}
                  events={filteredEvents}
                  eventClick={handleEventClick}
                  dateClick={handleDateClick}
                  height="auto"
                  eventDisplay="block"
                  dayMaxEvents={3}
                  moreLinkClick="popover"
                  eventTimeFormat={{
                    hour: 'numeric',
                    minute: '2-digit',
                    meridiem: 'short'
                  }}
                  eventDidMount={(info) => {
                    info.el.style.cursor = 'pointer';
                    info.el.style.borderRadius = '8px';
                    info.el.style.border = 'none';
                    info.el.style.fontWeight = '600';
                    
                    // Add distance info if available
                    if (info.event.extendedProps.distance !== undefined) {
                      const distanceEl = document.createElement('div');
                      distanceEl.className = 'text-xs opacity-75';
                      distanceEl.textContent = `${info.event.extendedProps.distance}km away`;
                      info.el.appendChild(distanceEl);
                    }
                  }}
                />
              </CardContent>
            </Card>
          </div>

          {/* Event Details Sidebar */}
          <div className="lg:col-span-1">
            <Card className="shadow-xl bg-white dark:bg-gray-800 sticky top-24">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CalendarIcon className="h-5 w-5 mr-2" />
                  Event Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedEvent ? (
                  <div className="space-y-4">
                    {selectedEvent.extendedProps.image && (
                      <img 
                        src={selectedEvent.extendedProps.image} 
                        alt={selectedEvent.title}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    )}
                    
                    <div>
                      <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                        {selectedEvent.title}
                      </h3>
                      <Badge className="mt-2" style={{ backgroundColor: selectedEvent.backgroundColor }}>
                        {selectedEvent.extendedProps.category}
                      </Badge>
                      {selectedEvent.extendedProps.isCustom && (
                        <Badge variant="outline" className="ml-2">Custom Event</Badge>
                      )}
                    </div>

                    <p className="text-gray-600 dark:text-gray-300 text-sm">
                      {selectedEvent.extendedProps.description}
                    </p>

                    <div className="space-y-3">
                      <div className="flex items-center text-gray-600 dark:text-gray-300">
                        <Clock className="h-4 w-4 mr-2" />
                        <span className="text-sm">
                          {new Date(selectedEvent.start).toLocaleString()}
                        </span>
                      </div>

                      <div className="flex items-center text-gray-600 dark:text-gray-300">
                        <MapPin className="h-4 w-4 mr-2" />
                        <span className="text-sm">{selectedEvent.extendedProps.location}</span>
                      </div>

                      {selectedEvent.extendedProps.distance !== undefined && (
                        <div className="flex items-center text-purple-600">
                          <Navigation className="h-4 w-4 mr-2" />
                          <span className="text-sm font-semibold">
                            {selectedEvent.extendedProps.distance}km away
                          </span>
                        </div>
                      )}

                      <div className="flex items-center text-gray-600 dark:text-gray-300">
                        <Users className="h-4 w-4 mr-2" />
                        <span className="text-sm">{selectedEvent.extendedProps.attendees} attending</span>
                      </div>

                      <div className="text-gray-600 dark:text-gray-300">
                        <span className="text-sm">Organized by: {selectedEvent.extendedProps.organizer}</span>
                      </div>
                    </div>

                    <div className="pt-4 border-t">
                      <div className="text-2xl font-bold text-purple-600 mb-4">
                        ${selectedEvent.extendedProps.price}
                      </div>
                      {!selectedEvent.extendedProps.isCustom && (
                        <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-full">
                          Get Tickets
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                    <CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Click on an event to view details</p>
                    <p className="text-xs mt-2">Or click on a date to add a new event</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
