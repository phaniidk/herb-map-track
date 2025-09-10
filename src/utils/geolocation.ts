import { Location } from '@/types/traceability';

export const getCurrentLocation = (): Promise<Location> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location: Location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: new Date().toISOString()
        };
        
        // Reverse geocoding could be added here
        resolve(location);
      },
      (error) => {
        let message = 'An error occurred while retrieving location';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = 'Location access denied by user';
            break;
          case error.POSITION_UNAVAILABLE:
            message = 'Location information is unavailable';
            break;
          case error.TIMEOUT:
            message = 'Location request timed out';
            break;
        }
        
        reject(new Error(message));
      },
      options
    );
  });
};

export const validateLocation = (location: Location, allowedRegion?: {
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}): boolean => {
  if (!location.latitude || !location.longitude) {
    return false;
  }

  // Basic coordinate validation
  if (location.latitude < -90 || location.latitude > 90) {
    return false;
  }
  
  if (location.longitude < -180 || location.longitude > 180) {
    return false;
  }

  // Region validation if bounds are provided
  if (allowedRegion) {
    const { bounds } = allowedRegion;
    if (
      location.latitude > bounds.north ||
      location.latitude < bounds.south ||
      location.longitude > bounds.east ||
      location.longitude < bounds.west
    ) {
      return false;
    }
  }

  return true;
};

export const calculateDistance = (
  loc1: Location,
  loc2: Location
): number => {
  const R = 6371; // Radius of Earth in kilometers
  const dLat = (loc2.latitude - loc1.latitude) * Math.PI / 180;
  const dLon = (loc2.longitude - loc1.longitude) * Math.PI / 180;
  
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(loc1.latitude * Math.PI / 180) * Math.cos(loc2.latitude * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
    
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;
  
  return distance;
};