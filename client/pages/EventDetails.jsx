import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Star, 
  Share2, 
  Heart,
  Minus,
  Plus,
  CreditCard,
  Shield
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import toast from 'react-hot-toast';

// Initialize Stripe (use your test publishable key)
const stripePromise = loadStripe('pk_test_TLyAuLWLkjMF9FQT5PpHp5O0'); // Replace with your actual test key

const eventData = {
  '1': {
    id: '1',
    title: 'Summer Music Festival 2024',
    date: '2024-07-15',
    time: '18:00',
    location: 'Central Park, New York',
    price: 89.99,
    image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200&h=800&fit=crop',
    category: 'Music',
    rating: 4.8,
    attendees: 2500,
    description: 'Experience the biggest summer music festival with top artists from around the world.',
    longDescription: 'Join us for an unforgettable night of music under the stars! This summer music festival features over 20 world-class artists across multiple stages, gourmet food trucks, craft beer gardens, and interactive art installations. From indie rock to electronic dance music, this festival has something for everyone. VIP packages include backstage access, meet & greets, and premium viewing areas.',
    organizer: 'Music Events NYC',
    venue: 'Central Park Great Lawn',
    tags: ['Outdoor', 'Multi-Genre', 'Food & Drinks', 'Family Friendly']
  },
  '2': {
    id: '2',
    title: 'Tech Innovation Summit',
    date: '2024-08-20',
    time: '09:00',
    location: 'Convention Center, San Francisco',
    price: 299.99,
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=800&fit=crop',
    category: 'Technology',
    rating: 4.9,
    attendees: 1200,
    description: 'Join industry leaders and innovators for the future of technology.',
    longDescription: 'The premier technology conference bringing together the brightest minds in tech. Featuring keynotes from CEOs of major tech companies, hands-on workshops, startup pitch competitions, and networking opportunities. Topics include AI, blockchain, cybersecurity, and the future of work. All attendees receive exclusive access to beta products and special offers.',
    organizer: 'TechCorp Events',
    venue: 'Moscone Convention Center',
    tags: ['Professional', 'Networking', 'Workshops', 'Innovation']
  },
  '3': {
    id: '3',
    title: 'Food & Wine Festival',
    date: '2024-09-10',
    time: '16:00',
    location: 'Waterfront Plaza, Miami',
    price: 125.50,
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200&h=800&fit=crop',
    category: 'Food & Drink',
    rating: 4.7,
    attendees: 800,
    description: 'Savor exquisite cuisines and premium wines from renowned chefs.',
    longDescription: 'Indulge in a culinary journey featuring the finest chefs from around the world. This festival offers wine tastings, cooking demonstrations, live music, and gourmet food from award-winning restaurants. Experience unique flavors, learn from master chefs, and enjoy a sophisticated atmosphere perfect for food enthusiasts.',
    organizer: 'Culinary Events Miami',
    venue: 'Waterfront Plaza',
    tags: ['Gourmet', 'Wine Tasting', 'Culinary Arts', 'Premium Experience']
  },
  '4': {
    id: '4',
    title: 'Art Gallery Opening',
    date: '2024-07-22',
    time: '19:00',
    location: 'Modern Art Museum, Chicago',
    price: 45.00,
    image: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=1200&h=800&fit=crop',
    category: 'Arts & Culture',
    rating: 4.6,
    attendees: 300,
    description: 'Discover contemporary art from emerging and established artists.',
    longDescription: 'Join us for an exclusive opening night featuring contemporary artworks from both emerging and established artists. Enjoy wine, hors d\'oeuvres, and the opportunity to meet the artists. This exhibition showcases diverse mediums including paintings, sculptures, digital art, and interactive installations.',
    organizer: 'Chicago Art Society',
    venue: 'Modern Art Museum',
    tags: ['Contemporary Art', 'Gallery Opening', 'Artist Meet & Greet', 'Cultural']
  },
  '5': {
    id: '5',
    title: 'Basketball Championship',
    date: '2024-08-05',
    time: '20:00',
    location: 'Sports Arena, Los Angeles',
    price: 150.00,
    image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=1200&h=800&fit=crop',
    category: 'Sports',
    rating: 4.9,
    attendees: 15000,
    description: 'Watch the most exciting basketball championship of the year.',
    longDescription: 'Experience the intensity and excitement of professional basketball at its finest. This championship game features top teams competing for the ultimate prize. Enjoy premium arena amenities, concessions, and the electric atmosphere of playoff basketball. Don\'t miss this once-in-a-lifetime sporting event.',
    organizer: 'LA Sports Events',
    venue: 'Sports Arena',
    tags: ['Professional Sports', 'Championship', 'Live Action', 'Premium Seating']
  },
  '6': {
    id: '6',
    title: 'Jazz Night at Blue Note',
    date: '2024-07-18',
    time: '20:30',
    location: 'Blue Note Jazz Club, New York',
    price: 65.00,
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=1200&h=800&fit=crop',
    category: 'Music',
    rating: 4.8,
    attendees: 150,
    description: 'An intimate evening with world-class jazz musicians.',
    longDescription: 'Experience the magic of live jazz in the iconic Blue Note setting. Tonight features renowned musicians performing classic and contemporary jazz pieces. Enjoy craft cocktails, fine dining, and the intimate atmosphere that has made Blue Note a legendary venue for jazz lovers worldwide.',
    organizer: 'Blue Note Entertainment',
    venue: 'Blue Note Jazz Club',
    tags: ['Live Jazz', 'Intimate Setting', 'Fine Dining', 'Classic Venue']
  },
  '7': {
    id: '7',
    title: 'Local Food Market',
    date: '2024-07-25',
    time: '10:00',
    location: 'City Center, Nakuru',
    price: 15.00,
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1200&h=800&fit=crop',
    category: 'Food & Drink',
    rating: 4.5,
    attendees: 500,
    description: 'Explore local Kenyan cuisine and fresh produce.',
    longDescription: 'Discover the rich flavors of Kenyan cuisine at this vibrant local food market. Sample traditional dishes, fresh produce, and handcrafted items from local vendors. Learn about Kenyan food culture, meet local chefs, and enjoy live music and cultural performances throughout the day.',
    organizer: 'Nakuru Cultural Society',
    venue: 'City Center Plaza',
    tags: ['Local Cuisine', 'Cultural Experience', 'Fresh Produce', 'Community Event']
  },
  '8': {
    id: '8',
    title: 'Outdoor Yoga Session',
    date: '2024-07-20',
    time: '07:00',
    location: 'Lake Nakuru National Park',
    price: 20.00,
    image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=1200&h=800&fit=crop',
    category: 'Health & Wellness',
    rating: 4.4,
    attendees: 75,
    description: 'Start your day with peaceful yoga overlooking the beautiful lake.',
    longDescription: 'Begin your morning with a rejuvenating yoga session in the breathtaking setting of Lake Nakuru National Park. Our certified instructor will guide you through a gentle flow suitable for all levels. Enjoy the serene lake views, fresh air, and the sounds of nature as you center yourself for the day ahead.',
    organizer: 'Wellness Kenya',
    venue: 'Lake Nakuru National Park',
    tags: ['Outdoor Yoga', 'Nature Setting', 'All Levels', 'Morning Session']
  }
};

function CheckoutForm({ event, ticketQuantity, totalAmount }) {
  const stripe = useStripe();
  const elements = useElements();
  const [isLoading, setIsLoading] = useState(false);
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerName, setCustomerName] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    if (!customerName || !customerEmail) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsLoading(true);

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.success(`🎉 Successfully purchased ${ticketQuantity} ticket(s) for ${event.title}! Check your email for confirmation.`);
      
      // Reset form
      setCustomerEmail('');
      setCustomerName('');
    } catch (error) {
      toast.error('Payment failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div>
          <Label htmlFor="name">Full Name *</Label>
          <Input
            id="name"
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Enter your full name"
            required
          />
        </div>
        
        <div>
          <Label htmlFor="email">Email Address *</Label>
          <Input
            id="email"
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />
        </div>

        <div>
          <Label>Card Information</Label>
          <div className="border rounded-md p-3 mt-1 bg-gray-50">
            <CardElement 
              options={{
                style: {
                  base: {
                    fontSize: '16px',
                    color: '#424770',
                    '::placeholder': {
                      color: '#aab7c4',
                    },
                  },
                },
              }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Test mode: Use card number 4242424242424242
          </p>
        </div>
      </div>

      <Button 
        type="submit" 
        className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3"
        disabled={!stripe || isLoading}
      >
        {isLoading ? (
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Processing Payment...
          </div>
        ) : (
          <>
            <CreditCard className="h-4 w-4 mr-2" />
            Complete Purchase - ${totalAmount.toFixed(2)}
          </>
        )}
      </Button>

      <div className="flex items-center justify-center text-sm text-gray-500">
        <Shield className="h-4 w-4 mr-1" />
        Secure payment powered by Stripe (Test Mode)
      </div>
    </form>
  );
}

export default function EventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const [isLiked, setIsLiked] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);

  useEffect(() => {
    if (id && eventData[id]) {
      setEvent(eventData[id]);
    }
  }, [id]);

  if (!event) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Event not found</h2>
          <p className="text-gray-600 mb-6">The event you're looking for doesn't exist or has been removed.</p>
          <Link to="/events">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Events
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const totalAmount = event.price * ticketQuantity;
  const serviceFee = 2.99;
  const finalAmount = totalAmount + serviceFee;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link to="/events">
          <Button variant="outline" className="mb-6 hover:bg-purple-50">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Events
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Hero Image */}
            <div className="relative overflow-hidden rounded-2xl">
              <img
                src={event.image}
                alt={event.title}
                className="w-full h-96 object-cover"
              />
              <div className="absolute top-4 left-4">
                <Badge className="bg-purple-600 text-white font-semibold text-sm px-3 py-1">
                  {event.category}
                </Badge>
              </div>
              <div className="absolute top-4 right-4 flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsLiked(!isLiked)}
                  className={`bg-white/90 ${isLiked ? 'text-red-500' : 'text-gray-600'}`}
                >
                  <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
                </Button>
                <Button variant="outline" size="sm" className="bg-white/90 text-gray-600">
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Event Info */}
            <Card className="shadow-xl bg-white dark:bg-gray-800">
              <CardContent className="p-8">
                <div className="space-y-6">
                  <div>
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                      {event.title}
                    </h1>
                    <div className="flex items-center space-x-4 text-gray-600 dark:text-gray-300">
                      <div className="flex items-center">
                        <Star className="h-5 w-5 fill-yellow-400 text-yellow-400 mr-1" />
                        <span className="font-semibold">{event.rating}</span>
                      </div>
                      <div className="flex items-center">
                        <Users className="h-5 w-5 mr-1" />
                        <span>{event.attendees} attending</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center space-x-3">
                        <Calendar className="h-5 w-5 text-purple-600" />
                        <div>
                          <p className="font-semibold">Date</p>
                          <p className="text-gray-600 dark:text-gray-300">
                            {new Date(event.date).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <Clock className="h-5 w-5 text-purple-600" />
                        <div>
                          <p className="font-semibold">Time</p>
                          <p className="text-gray-600 dark:text-gray-300">{event.time}</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-start space-x-3">
                        <MapPin className="h-5 w-5 text-purple-600 mt-1" />
                        <div>
                          <p className="font-semibold">Location</p>
                          <p className="text-gray-600 dark:text-gray-300">{event.venue}</p>
                          <p className="text-sm text-gray-500">{event.location}</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <Users className="h-5 w-5 text-purple-600" />
                        <div>
                          <p className="font-semibold">Organizer</p>
                          <p className="text-gray-600 dark:text-gray-300">{event.organizer}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                      About this event
                    </h2>
                    <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                      {event.longDescription}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                      Event Tags
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {event.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-purple-600 border-purple-200">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Ticket Purchase Sidebar */}
          <div className="lg:col-span-1">
            <Card className="shadow-xl bg-white dark:bg-gray-800 sticky top-24">
              <CardHeader>
                <CardTitle className="text-2xl text-center">
                  Get Your Tickets
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600 mb-2">
                    ${event.price}
                  </div>
                  <p className="text-gray-600 dark:text-gray-300">per ticket</p>
                </div>

                <Separator />

                {!showCheckout ? (
                  <div className="space-y-6">
                    <div>
                      <Label htmlFor="quantity" className="text-sm font-medium">
                        Number of tickets
                      </Label>
                      <div className="flex items-center space-x-3 mt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setTicketQuantity(Math.max(1, ticketQuantity - 1))}
                          disabled={ticketQuantity <= 1}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-12 text-center font-semibold">{ticketQuantity}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setTicketQuantity(Math.min(10, ticketQuantity + 1))}
                          disabled={ticketQuantity >= 10}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Tickets ({ticketQuantity}x):</span>
                        <span>${totalAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Service fee:</span>
                        <span>${serviceFee.toFixed(2)}</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between items-center">
                        <span className="font-semibold">Total Amount:</span>
                        <span className="text-2xl font-bold text-purple-600">
                          ${finalAmount.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <Button
                      onClick={() => setShowCheckout(true)}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3"
                    >
                      Proceed to Checkout
                    </Button>
                  </div>
                ) : (
                  <Elements stripe={stripePromise}>
                    <div className="space-y-4">
                      <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
                        <div className="text-sm space-y-2">
                          <div className="flex justify-between">
                            <span>Tickets ({ticketQuantity}x):</span>
                            <span>${totalAmount.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Service fee:</span>
                            <span>${serviceFee.toFixed(2)}</span>
                          </div>
                          <Separator />
                          <div className="flex justify-between font-bold">
                            <span>Total:</span>
                            <span>${finalAmount.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>

                      <CheckoutForm 
                        event={event} 
                        ticketQuantity={ticketQuantity} 
                        totalAmount={finalAmount} 
                      />

                      <Button
                        variant="outline"
                        onClick={() => setShowCheckout(false)}
                        className="w-full"
                      >
                        Back to Ticket Selection
                      </Button>
                    </div>
                  </Elements>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
