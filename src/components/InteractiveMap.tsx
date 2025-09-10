import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Location } from '@/types/traceability';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Navigation, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface InteractiveMapProps {
  location?: Location;
  onLocationChange?: (location: Location) => void;
  showCurrentLocation?: boolean;
  editable?: boolean;
  height?: string;
  className?: string;
  markers?: Array<{
    location: Location;
    title: string;
    description?: string;
    color?: 'green' | 'blue' | 'red' | 'orange';
  }>;
}

// Component to handle map clicks for location selection
function LocationSelector({ onLocationChange }: { onLocationChange: (location: Location) => void }) {
  useMapEvents({
    click: (e) => {
      const newLocation: Location = {
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
        timestamp: new Date().toISOString(),
      };
      onLocationChange(newLocation);
      toast.success('Location updated!');
    },
  });
  return null;
}

// Component to center map on current location
function MapController({ location }: { location?: Location }) {
  const map = useMap();
  
  useEffect(() => {
    if (location) {
      map.setView([location.latitude, location.longitude], 15);
    }
  }, [location, map]);
  
  return null;
}

const createColoredIcon = (color: string) => {
  return L.divIcon({
    html: `
      <div style="
        background-color: ${color};
        width: 25px;
        height: 25px;
        border-radius: 50% 50% 50% 0;
        border: 2px solid white;
        transform: rotate(-45deg);
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
      ">
        <div style="
          background-color: white;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          position: absolute;
          top: 6px;
          left: 6px;
        "></div>
      </div>
    `,
    className: 'custom-div-icon',
    iconSize: [25, 25],
    iconAnchor: [12, 25],
  });
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  location,
  onLocationChange,
  showCurrentLocation = true,
  editable = false,
  height = "400px",
  className = "",
  markers = [],
}) => {
  const [currentLocation, setCurrentLocation] = useState<Location | null>(location || null);
  const [isLoading, setIsLoading] = useState(false);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by this browser');
      return;
    }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const newLocation: Location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: new Date().toISOString(),
        };
        setCurrentLocation(newLocation);
        onLocationChange?.(newLocation);
        toast.success('Current location captured!');
        setIsLoading(false);
      },
      (error) => {
        toast.error('Failed to get current location: ' + error.message);
        setIsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  const displayLocation = currentLocation || location;

  return (
    <Card className={`overflow-hidden ${className}`}>
      <div className="p-4 bg-gradient-earth border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-nature-primary" />
            <h3 className="font-semibold text-foreground">Location</h3>
          </div>
          {showCurrentLocation && (
            <Button
              onClick={getCurrentLocation}
              disabled={isLoading}
              variant="nature"
              size="sm"
            >
              <Navigation className="h-4 w-4" />
              {isLoading ? 'Getting Location...' : 'Use Current Location'}
            </Button>
          )}
        </div>
        
        {displayLocation && (
          <div className="mt-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-nature-primary" />
              <span>
                Lat: {displayLocation.latitude.toFixed(6)}, 
                Lng: {displayLocation.longitude.toFixed(6)}
              </span>
            </div>
            {displayLocation.accuracy && (
              <div className="text-xs mt-1">
                Accuracy: ±{displayLocation.accuracy.toFixed(0)}m
              </div>
            )}
          </div>
        )}
      </div>
      
      <div style={{ height }}>
        <MapContainer
          center={displayLocation ? [displayLocation.latitude, displayLocation.longitude] : [20.0, 77.0]}
          zoom={displayLocation ? 15 : 5}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          
          {displayLocation && <MapController location={displayLocation} />}
          {editable && onLocationChange && <LocationSelector onLocationChange={onLocationChange} />}
          
          {/* Current/selected location marker */}
          {displayLocation && (
            <Marker
              position={[displayLocation.latitude, displayLocation.longitude]}
              icon={createColoredIcon('#22c55e')}
            >
              <Popup>
                <div className="text-center">
                  <strong>Selected Location</strong>
                  <br />
                  {displayLocation.latitude.toFixed(6)}, {displayLocation.longitude.toFixed(6)}
                  <br />
                  <small>{new Date(displayLocation.timestamp).toLocaleString()}</small>
                </div>
              </Popup>
            </Marker>
          )}
          
          {/* Additional markers */}
          {markers.map((marker, index) => {
            const colors = {
              green: '#22c55e',
              blue: '#3b82f6',
              red: '#ef4444',
              orange: '#f97316',
            };
            
            return (
              <Marker
                key={index}
                position={[marker.location.latitude, marker.location.longitude]}
                icon={createColoredIcon(colors[marker.color || 'blue'])}
              >
                <Popup>
                  <div className="text-center">
                    <strong>{marker.title}</strong>
                    {marker.description && (
                      <>
                        <br />
                        <span className="text-sm">{marker.description}</span>
                      </>
                    )}
                    <br />
                    <small>
                      {marker.location.latitude.toFixed(6)}, {marker.location.longitude.toFixed(6)}
                    </small>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </Card>
  );
};