import { Link } from 'react-router-dom';
import { Home, Search, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900 flex items-center justify-center">
      <div className="max-w-md mx-auto text-center px-4">
        <div className="mb-8">
          <h1 className="text-6xl font-bold text-purple-600 mb-4">404</h1>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Event Not Found
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            The event you're looking for seems to have ended or doesn't exist. 
            Let's help you find something amazing instead!
          </p>
        </div>

        <div className="space-y-4">
          <Link to="/" className="block">
            <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white">
              <Home className="h-4 w-4 mr-2" />
              Go to Homepage
            </Button>
          </Link>
          
          <Link to="/events" className="block">
            <Button variant="outline" className="w-full border-purple-600 text-purple-600 hover:bg-purple-50">
              <Search className="h-4 w-4 mr-2" />
              Browse All Events
            </Button>
          </Link>
          
          <Link to="/calendar" className="block">
            <Button variant="outline" className="w-full border-purple-600 text-purple-600 hover:bg-purple-50">
              <Calendar className="h-4 w-4 mr-2" />
              View Calendar
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
