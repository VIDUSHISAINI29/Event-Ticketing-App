// Calculate distance between two points using Haversine formula
export function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 10) / 10; // Round to 1 decimal place
}

// Get user's current location
export async function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        // Try to get city/country information using reverse geocoding
        try {
          const cityInfo = await reverseGeocode(location.lat, location.lng);
          location.city = cityInfo.city;
          location.country = cityInfo.country;
        } catch (error) {
          console.log('Could not retrieve city information:', error);
        }

        resolve(location);
      },
      (error) => {
        let errorMessage = 'Location access denied';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied by user';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information unavailable';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out';
            break;
        }
        reject(new Error(errorMessage));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  });
}

// Check location permission status
export async function checkLocationPermission() {
  if (!navigator.permissions) {
    return { granted: false, denied: false, prompt: true };
  }

  try {
    const permission = await navigator.permissions.query({ name: 'geolocation' });
    return {
      granted: permission.state === 'granted',
      denied: permission.state === 'denied',
      prompt: permission.state === 'prompt'
    };
  } catch (error) {
    return { granted: false, denied: false, prompt: true };
  }
}

// Simple reverse geocoding (you might want to use a proper service like Google Maps API)
async function reverseGeocode(lat, lng) {
  try {
    // This is a simple implementation using a free service
    // In production, you should use a proper geocoding service
    const response = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
    );
    
    if (!response.ok) {
      throw new Error('Geocoding request failed');
    }
    
    const data = await response.json();
    return {
      city: data.city || data.locality,
      country: data.countryName
    };
  } catch (error) {
    console.error('Reverse geocoding failed:', error);
    return {};
  }
}

// Sort events by distance from user location
export function sortEventsByDistance(events, userLocation, eventLocations) {
  return events.map(event => {
    const eventCoords = eventLocations[event.location];
    const distance = eventCoords 
      ? calculateDistance(userLocation.lat, userLocation.lng, eventCoords.lat, eventCoords.lng)
      : 999; // Far distance for unknown locations
    
    return {
      ...event,
      distance
    };
  }).sort((a, b) => a.distance - b.distance);
}
