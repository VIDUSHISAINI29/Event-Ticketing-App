import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Clock, Star, Users, ArrowRight, Navigation, Compass, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { getCurrentLocation, calculateDistance } from '@/lib/location';
import toast from 'react-hot-toast';

const featuredEvents = [
  {
    id: '1',
    title: 'Summer Music Festival 2024',
    date: '2024-07-15',
    time: '18:00',
    location: 'Central Park, New York',
    coordinates: { lat: 40.7829, lng: -73.9654 },
    price: 89.99,
    image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&h=600&fit=crop',
    category: 'Music',
    rating: 4.8,
    attendees: 2500,
    description: 'Experience the biggest summer music festival with top artists from around the world.',
    featured: true
  },
  {
    id: '2',
    title: 'Tech Innovation Summit',
    date: '2024-08-20',
    time: '09:00',
    location: 'Convention Center, San Francisco',
    coordinates: { lat: 37.7749, lng: -122.4194 },
    price: 299.99,
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop',
    category: 'Technology',
    rating: 4.9,
    attendees: 1200,
    description: 'Join industry leaders and innovators for the future of technology.',
    featured: true
  },
  {
    id: '3',
    title: 'Food & Wine Festival',
    date: '2024-09-10',
    time: '16:00',
    location: 'Waterfront Plaza, Miami',
    coordinates: { lat: 25.7617, lng: -80.1918 },
    price: 125.50,
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&h=600&fit=crop',
    category: 'Food & Drink',
    rating: 4.7,
    attendees: 800,
    description: 'Savor exquisite cuisines and premium wines from renowned chefs.'
  },
  {
    id: '7',
    title: 'Local Food Market',
    date: '2024-07-25',
    time: '10:00',
    location: 'City Center, Nakuru',
    coordinates: { lat: -0.3031, lng: 36.0800 },
    price: 15.00,
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&h=600&fit=crop',
    category: 'Food & Drink',
    rating: 4.5,
    attendees: 500,
    description: 'Explore local Kenyan cuisine and fresh produce.'
  },
  {
    id: '8',
    title: 'Outdoor Yoga Session',
    date: '2024-07-20',
    time: '07:00',
    location: 'Lake Nakuru National Park',
    coordinates: { lat: -0.3700, lng: 36.0883 },
    price: 20.00,
    image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&h=600&fit=crop',
    category: 'Health & Wellness',
    rating: 4.4,
    attendees: 75,
    description: 'Start your day with peaceful yoga overlooking the beautiful lake.'
  }
];

const categories = ['All', 'Music', 'Technology', 'Food & Drink', 'Sports', 'Arts & Culture', 'Health & Wellness'];

export default function Index() {
  const [userLocation, setUserLocation] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [nearbyEvents, setNearbyEvents] = useState(featuredEvents);
  const [locationStatus, setLocationStatus] = useState('detecting'); // detecting, granted, denied, unavailable

  useEffect(() => {
    // Get user's location
    const fetchLocation = async () => {
      try {
        setLocationStatus('detecting');
        const location = await getCurrentLocation();
        setUserLocation(location);
        setLocationStatus('granted');
        
        // Calculate distances for all events and sort by proximity
        const eventsWithDistance = featuredEvents.map(event => {
          if (event.coordinates) {
            const distance = calculateDistance(
              location.lat,
              location.lng,
              event.coordinates.lat,
              event.coordinates.lng
            );
            return { ...event, distance };
          }
          return event;
        }).sort((a, b) => (a.distance || 999) - (b.distance || 999));
        
        setNearbyEvents(eventsWithDistance);
        toast.success(`Location detected! Showing events near ${location.city || 'you'}`);
      } catch (error) {
        console.log('Location access denied:', error);
        setLocationStatus('denied');
        setNearbyEvents(featuredEvents);
      }
    };

    fetchLocation();
  }, []);

  const requestLocation = async () => {
    try {
      setLocationStatus('detecting');
      const location = await getCurrentLocation();
      setUserLocation(location);
      setLocationStatus('granted');
      
      const eventsWithDistance = featuredEvents.map(event => {
        if (event.coordinates) {
          const distance = calculateDistance(
            location.lat,
            location.lng,
            event.coordinates.lat,
            event.coordinates.lng
          );
          return { ...event, distance };
        }
        return event;
      }).sort((a, b) => (a.distance || 999) - (b.distance || 999));
      
      setNearbyEvents(eventsWithDistance);
      toast.success(`Location updated! Showing events near ${location.city || 'you'}`);
    } catch (error) {
      setLocationStatus('denied');
      toast.error('Could not access location. Please enable location services.');
    }
  };

  const filteredEvents = selectedCategory === 'All' 
    ? nearbyEvents.slice(0, 3) // Show only 3 featured events on homepage
    : nearbyEvents.filter(event => event.category === selectedCategory).slice(0, 3);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-700 text-white">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight">
                Discover Amazing
                <span className="block bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                  Events Near You
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-purple-100 max-w-3xl mx-auto">
                Find and book tickets for concerts, festivals, conferences, and more. 
                Smart location detection helps you discover events happening around you.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link to="/events">
                <Button size="lg" className="bg-white text-purple-600 hover:bg-purple-50 text-lg px-8 py-4 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 shadow-xl">
                  <Compass className="mr-2 h-5 w-5" />
                  Explore Events
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/calendar">
                <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-purple-600 text-lg px-8 py-4 rounded-full font-semibold transition-all duration-300">
                  <Calendar className="mr-2 h-5 w-5" />
                  View Calendar
                </Button>
              </Link>
            </div>

            {/* Location Status */}
            <div className="mt-8">
              {locationStatus === 'detecting' && (
                <div className="flex items-center justify-center text-purple-200">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  <span>Detecting your location...</span>
                </div>
              )}
              {locationStatus === 'granted' && userLocation && (
                <div className="flex items-center justify-center text-purple-200">
                  <MapPin className="h-5 w-5 mr-2" />
                  <span>
                    Showing events near {userLocation.city || 'your location'}, {userLocation.country || 'Unknown'}
                  </span>
                </div>
              )}
              {locationStatus === 'denied' && (
                <div className="flex flex-col items-center space-y-2">
                  <div className="flex items-center text-yellow-200">
                    <MapPin className="h-5 w-5 mr-2" />
                    <span>Location access disabled - showing all events</span>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={requestLocation}
                    className="border-white text-white hover:bg-white hover:text-purple-600"
                  >
                    <Navigation className="h-4 w-4 mr-2" />
                    Enable Location
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Floating elements */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-yellow-400 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-32 h-32 bg-pink-400 rounded-full opacity-20 animate-bounce"></div>
        <div className="absolute top-1/2 right-10 w-16 h-16 bg-green-400 rounded-full opacity-20 animate-ping"></div>
      </section>

      {/* Smart Location Features */}
      {userLocation && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900 dark:to-purple-800 border-0 shadow-lg">
              <CardContent className="p-6 text-center">
                <Compass className="h-8 w-8 text-purple-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-purple-900 dark:text-purple-100 mb-2">
                  Location-Based Discovery
                </h3>
                <p className="text-purple-700 dark:text-purple-200 text-sm">
                  Events are automatically sorted by distance from your location
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 border-0 shadow-lg">
              <CardContent className="p-6 text-center">
                <Zap className="h-8 w-8 text-blue-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">
                  Real-Time Updates
                </h3>
                <p className="text-blue-700 dark:text-blue-200 text-sm">
                  Get instant notifications about new events in your area
                </p>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900 dark:to-green-800 border-0 shadow-lg">
              <CardContent className="p-6 text-center">
                <MapPin className="h-8 w-8 text-green-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-green-900 dark:text-green-100 mb-2">
                  Smart Filtering
                </h3>
                <p className="text-green-700 dark:text-green-200 text-sm">
                  Filter events by distance, price, and category preferences
                </p>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {/* Category Filter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Browse by Category
          </h2>
        </div>
        <div className="flex flex-wrap gap-3 justify-center">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-6 py-2 transition-all duration-300 ${
                selectedCategory === category
                  ? 'bg-purple-600 text-white shadow-lg scale-105'
                  : 'hover:bg-purple-50 hover:border-purple-300 hover:scale-105'
              }`}
            >
              {category}
            </Button>
          ))}
        </div>
      </section>

      {/* Featured Events */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {userLocation ? 'Events Near You' : 'Featured Events'}
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            {userLocation 
              ? `Discover amazing events happening around ${userLocation.city || 'your location'}`
              : 'Discover the most popular events happening worldwide'
            }
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredEvents.map((event, index) => (
            <Card key={event.id} className="group overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 bg-white dark:bg-gray-800">
              <div className="relative overflow-hidden">
                <img 
                  src={event.image} 
                  alt={event.title}
                  className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  <Badge className="bg-purple-600 text-white font-semibold">
                    {event.category}
                  </Badge>
                  {event.featured && (
                    <Badge className="bg-yellow-500 text-white font-semibold">
                      Featured
                    </Badge>
                  )}
                  {userLocation && index === 0 && (
                    <Badge className="bg-green-500 text-white font-semibold">
                      Nearest
                    </Badge>
                  )}
                </div>
                <div className="absolute top-4 right-4 bg-white/90 dark:bg-gray-800/90 rounded-full p-2">
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-semibold">{event.rating}</span>
                  </div>
                </div>
                {event.distance !== undefined && (
                  <div className="absolute bottom-4 left-4 bg-black/70 text-white rounded-full px-3 py-1 text-sm">
                    <MapPin className="inline h-4 w-4 mr-1" />
                    {event.distance.toFixed(1)}km away
                  </div>
                )}
              </div>
              
              <CardContent className="p-6">
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-purple-600 transition-colors duration-300">
                    {event.title}
                  </h3>
                  
                  <p className="text-gray-600 dark:text-gray-300 line-clamp-2">
                    {event.description}
                  </p>
                  
                  <div className="space-y-2">
                    <div className="flex items-center text-gray-600 dark:text-gray-300">
                      <Calendar className="h-4 w-4 mr-2" />
                      <span>{new Date(event.date).toLocaleDateString()}</span>
                      <Clock className="h-4 w-4 ml-4 mr-2" />
                      <span>{event.time}</span>
                    </div>
                    
                    <div className="flex items-center text-gray-600 dark:text-gray-300">
                      <MapPin className="h-4 w-4 mr-2" />
                      <span className="line-clamp-1">{event.location}</span>
                    </div>
                    
                    <div className="flex items-center text-gray-600 dark:text-gray-300">
                      <Users className="h-4 w-4 mr-2" />
                      <span>{event.attendees} attending</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-4 border-t dark:border-gray-700">
                    <div className="text-2xl font-bold text-purple-600">
                      ${event.price}
                    </div>
                    <Link to={`/event/${event.id}`}>
                      <Button className="bg-purple-600 hover:bg-purple-700 text-white rounded-full px-6 transition-all duration-300 transform hover:scale-105">
                        Get Tickets
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* View All Events Button */}
        <div className="text-center mt-12">
          <Link to="/events">
            <Button size="lg" className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 transform hover:scale-105">
              View All Events
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-purple-600 to-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center space-y-8">
            <h2 className="text-3xl md:text-4xl font-bold">
              Ready to Create Unforgettable Memories?
            </h2>
            <p className="text-xl text-purple-100 max-w-2xl mx-auto">
              Join thousands of event-goers who discover amazing experiences every day
              {userLocation && ` in ${userLocation.city || 'your area'}`}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/events">
                <Button size="lg" className="bg-white text-purple-600 hover:bg-purple-50 text-lg px-8 py-4 rounded-full font-semibold transition-all duration-300 transform hover:scale-105">
                  <Compass className="mr-2 h-5 w-5" />
                  Browse All Events
                </Button>
              </Link>
              {locationStatus === 'denied' && (
                <Button 
                  size="lg" 
                  variant="outline" 
                  onClick={requestLocation}
                  className="border-white text-white hover:bg-white hover:text-purple-600 text-lg px-8 py-4 rounded-full font-semibold transition-all duration-300"
                >
                  <Navigation className="mr-2 h-5 w-5" />
                  Enable Location
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
