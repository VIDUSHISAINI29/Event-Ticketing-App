import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, MapPin, Calendar, Clock, Star, Users, Grid, List, Navigation, Map, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { getCurrentLocation, calculateDistance, sortEventsByDistance } from '@/lib/location';
import toast from 'react-hot-toast';

const allEvents = [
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
    id: '4',
    title: 'Art Gallery Opening',
    date: '2024-07-22',
    time: '19:00',
    location: 'Modern Art Museum, Chicago',
    coordinates: { lat: 41.8781, lng: -87.6298 },
    price: 45.00,
    image: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800&h=600&fit=crop',
    category: 'Arts & Culture',
    rating: 4.6,
    attendees: 300,
    description: 'Discover contemporary art from emerging and established artists.'
  },
  {
    id: '5',
    title: 'Basketball Championship',
    date: '2024-08-05',
    time: '20:00',
    location: 'Sports Arena, Los Angeles',
    coordinates: { lat: 34.0522, lng: -118.2437 },
    price: 150.00,
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&h=600&fit=crop',
    category: 'Sports',
    rating: 4.9,
    attendees: 15000,
    description: 'Watch the most exciting basketball championship of the year.'
  },
  {
    id: '6',
    title: 'Jazz Night at Blue Note',
    date: '2024-07-18',
    time: '20:30',
    location: 'Blue Note Jazz Club, New York',
    coordinates: { lat: 40.7614, lng: -73.9776 },
    price: 65.00,
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=600&fit=crop',
    category: 'Music',
    rating: 4.8,
    attendees: 150,
    description: 'An intimate evening with world-class jazz musicians.'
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
const sortOptions = ['Relevance', 'Date', 'Distance', 'Price: Low to High', 'Price: High to Low', 'Rating', 'Popularity'];

export default function Events() {
  const [displayedEvents, setDisplayedEvents] = useState(allEvents);
  const [allEventsWithDistance, setAllEventsWithDistance] = useState(allEvents);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('Relevance');
  const [viewMode, setViewMode] = useState('grid');
  const [userLocation, setUserLocation] = useState(null);
  const [locationRadius, setLocationRadius] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [showMap, setShowMap] = useState(false);
  const [nearbyOnly, setNearbyOnly] = useState(false);

  // Location detection effect
  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const location = await getCurrentLocation();
        setUserLocation(location);
        
        // Calculate distances for all events
        const eventsWithDistance = allEvents.map(event => {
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
        });
        
        setAllEventsWithDistance(eventsWithDistance);
        setDisplayedEvents(eventsWithDistance);
        toast.success(`Location detected: ${location.city || 'Unknown'}, ${location.country || 'Unknown'}`);
      } catch (error) {
        console.error('Location detection failed:', error);
        setAllEventsWithDistance(allEvents);
        setDisplayedEvents(allEvents);
      }
    };

    fetchLocation();
  }, []);

  // Filtering and sorting effect
  useEffect(() => {
    let filteredEvents = [...allEventsWithDistance];

    // Filter by search term
    if (searchTerm) {
      filteredEvents = filteredEvents.filter(event =>
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'All') {
      filteredEvents = filteredEvents.filter(event => event.category === selectedCategory);
    }

    // Filter by location radius
    if (locationRadius !== 'all' && userLocation) {
      const radius = parseInt(locationRadius);
      filteredEvents = filteredEvents.filter(event => 
        event.distance !== undefined && event.distance <= radius
      );
    }

    // Filter by price range
    if (priceRange !== 'all') {
      const [min, max] = priceRange.split('-').map(Number);
      filteredEvents = filteredEvents.filter(event => {
        if (max) {
          return event.price >= min && event.price <= max;
        } else {
          return event.price >= min;
        }
      });
    }

    // Filter nearby only
    if (nearbyOnly && userLocation) {
      filteredEvents = filteredEvents.filter(event => 
        event.distance !== undefined && event.distance <= 50 // Within 50km
      );
    }

    // Sort events
    switch (sortBy) {
      case 'Distance':
        if (userLocation) {
          filteredEvents.sort((a, b) => (a.distance || 999) - (b.distance || 999));
        }
        break;
      case 'Price: Low to High':
        filteredEvents.sort((a, b) => a.price - b.price);
        break;
      case 'Price: High to Low':
        filteredEvents.sort((a, b) => b.price - a.price);
        break;
      case 'Rating':
        filteredEvents.sort((a, b) => b.rating - a.rating);
        break;
      case 'Popularity':
        filteredEvents.sort((a, b) => b.attendees - a.attendees);
        break;
      case 'Relevance':
        // Sort by featured first, then by distance if available
        filteredEvents.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          if (userLocation && a.distance !== undefined && b.distance !== undefined) {
            return a.distance - b.distance;
          }
          return 0;
        });
        break;
      default: // Date
        filteredEvents.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }

    setDisplayedEvents(filteredEvents);
  }, [allEventsWithDistance, searchTerm, selectedCategory, sortBy, locationRadius, priceRange, nearbyOnly, userLocation]);

  const requestLocation = async () => {
    try {
      const location = await getCurrentLocation();
      setUserLocation(location);
      
      // Recalculate distances
      const eventsWithDistance = allEvents.map(event => {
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
      });
      
      setAllEventsWithDistance(eventsWithDistance);
      toast.success(`Location updated: ${location.city || 'Unknown'}, ${location.country || 'Unknown'}`);
    } catch (error) {
      toast.error('Could not access location. Please enable location services.');
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setSortBy('Relevance');
    setLocationRadius('all');
    setPriceRange('all');
    setNearbyOnly(false);
    toast.success('All filters cleared');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Discover Amazing Events
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Find events happening near you with smart location-based search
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

        {/* Enhanced Search and Filters */}
        <div className="mb-8 space-y-6">
          {/* Main Search and Location */}
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                type="text"
                placeholder="Search events, locations, or categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 rounded-full border-purple-200 focus:border-purple-400"
              />
            </div>
            
            {!userLocation ? (
              <Button
                onClick={requestLocation}
                variant="outline"
                className="border-purple-600 text-purple-600 hover:bg-purple-50"
              >
                <Navigation className="h-4 w-4 mr-2" />
                Enable Location
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button
                  variant={nearbyOnly ? "default" : "outline"}
                  onClick={() => setNearbyOnly(!nearbyOnly)}
                  className="border-purple-600 text-purple-600 hover:bg-purple-50"
                >
                  <Compass className="h-4 w-4 mr-2" />
                  Nearby Only
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowMap(!showMap)}
                  className="border-purple-600 text-purple-600 hover:bg-purple-50"
                >
                  <Map className="h-4 w-4 mr-2" />
                  {showMap ? 'Hide' : 'Show'} Map
                </Button>
              </div>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2 justify-center">
            {categories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 transition-all duration-300 ${
                  selectedCategory === category
                    ? 'bg-purple-600 text-white shadow-lg scale-105'
                    : 'hover:bg-purple-50 hover:border-purple-300 hover:scale-105'
                }`}
              >
                {category}
              </Button>
            ))}
          </div>

          {/* Advanced Filters */}
          <div className="flex flex-col lg:flex-row justify-between items-center space-y-4 lg:space-y-0 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-gray-600" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filters:</span>
              </div>
              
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
                    <SelectItem value="100">Within 100km</SelectItem>
                  </SelectContent>
                </Select>
              )}

              <Select value={priceRange} onValueChange={setPriceRange}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Price Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Prices</SelectItem>
                  <SelectItem value="0-25">$0 - $25</SelectItem>
                  <SelectItem value="25-50">$25 - $50</SelectItem>
                  <SelectItem value="50-100">$50 - $100</SelectItem>
                  <SelectItem value="100-200">$100 - $200</SelectItem>
                  <SelectItem value="200">$200+</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={clearFilters}
                className="text-purple-600 hover:bg-purple-50"
              >
                Clear Filters
              </Button>
              
              <div className="flex items-center border rounded-full p-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    'rounded-full',
                    viewMode === 'grid' && 'bg-purple-600 text-white'
                  )}
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className={cn(
                    'rounded-full',
                    viewMode === 'list' && 'bg-purple-600 text-white'
                  )}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Active Filters Display */}
          {(selectedCategory !== 'All' || searchTerm || locationRadius !== 'all' || priceRange !== 'all' || nearbyOnly) && (
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-sm text-gray-600 dark:text-gray-300">Active filters:</span>
              {selectedCategory !== 'All' && (
                <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                  Category: {selectedCategory}
                </Badge>
              )}
              {searchTerm && (
                <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                  Search: "{searchTerm}"
                </Badge>
              )}
              {locationRadius !== 'all' && (
                <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                  Within {locationRadius}km
                </Badge>
              )}
              {priceRange !== 'all' && (
                <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                  Price: ${priceRange.replace('-', ' - $')}
                </Badge>
              )}
              {nearbyOnly && (
                <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                  Nearby Events Only
                </Badge>
              )}
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6 flex justify-between items-center">
          <p className="text-gray-600 dark:text-gray-300">
            Found <span className="font-bold text-purple-600">{displayedEvents.length}</span> events
            {userLocation && ` near ${userLocation.city || 'your location'}`}
          </p>
          {userLocation && sortBy === 'Distance' && (
            <p className="text-sm text-gray-500">
              Sorted by distance from your location
            </p>
          )}
        </div>

        {/* Events Grid/List */}
        <div className={cn(
          "grid gap-6",
          viewMode === 'grid' 
            ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" 
            : "grid-cols-1"
        )}>
          {displayedEvents.map((event) => (
            <Card 
              key={event.id} 
              className={cn(
                "group overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 bg-white dark:bg-gray-800",
                viewMode === 'grid' ? "rounded-2xl" : "rounded-xl",
                viewMode === 'list' && "flex flex-row",
                event.featured && "ring-2 ring-purple-200 ring-opacity-50"
              )}
            >
              <div className={cn(
                "relative overflow-hidden",
                viewMode === 'list' ? "w-1/3" : ""
              )}>
                <img 
                  src={event.image} 
                  alt={event.title}
                  className={cn(
                    "object-cover transition-transform duration-500 group-hover:scale-110",
                    viewMode === 'grid' ? "w-full h-48" : "w-full h-full"
                  )}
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
              
              <CardContent className={cn(
                "p-6",
                viewMode === 'list' ? "flex-1 flex flex-col justify-between" : ""
              )}>
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-purple-600 transition-colors duration-300">
                    {event.title}
                  </h3>
                  
                  <p className="text-gray-600 dark:text-gray-300 line-clamp-2">
                    {event.description}
                  </p>
                  
                  <div className={cn(
                    "space-y-2",
                    viewMode === 'list' && "grid grid-cols-1 md:grid-cols-3 gap-2"
                  )}>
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

        {displayedEvents.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Search className="h-12 w-12 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300 mb-2">
              No events found
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Try adjusting your search criteria or filters
            </p>
            <Button onClick={clearFilters} className="bg-purple-600 hover:bg-purple-700 text-white">
              Clear All Filters
            </Button>
          </div>
        )}

        {/* Location-based recommendations */}
        {userLocation && displayedEvents.length > 0 && (
          <div className="mt-12 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Based on your location
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                <h4 className="font-semibold text-purple-900 dark:text-purple-100">Nearest Event</h4>
                {displayedEvents.find(e => e.distance)?.title || 'No events with location data'}
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                <h4 className="font-semibold text-blue-900 dark:text-blue-100">Average Distance</h4>
                {displayedEvents.filter(e => e.distance).length > 0 
                  ? `${(displayedEvents.filter(e => e.distance).reduce((sum, e) => sum + e.distance, 0) / displayedEvents.filter(e => e.distance).length).toFixed(1)}km`
                  : 'No location data'
                }
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                <h4 className="font-semibold text-green-900 dark:text-green-100">Events Within 25km</h4>
                {displayedEvents.filter(e => e.distance && e.distance <= 25).length}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
