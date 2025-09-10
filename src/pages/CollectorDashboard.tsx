import React, { useState, useEffect } from 'react';
import { InteractiveMap } from '@/components/InteractiveMap';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { CollectionEvent, Location } from '@/types/traceability';
import { getCurrentLocation } from '@/utils/geolocation';
import { Leaf, MapPin, Clock, CheckCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const HERB_SPECIES = [
  'Ashwagandha',
  'Turmeric',
  'Neem',
  'Brahmi',
  'Tulsi',
  'Ginger',
  'Amla',
  'Triphala Herbs',
  'Other'
];

export const CollectorDashboard: React.FC = () => {
  const [location, setLocation] = useState<Location | null>(null);
  const [formData, setFormData] = useState({
    collectorId: 'COL-001', // In real app, this would come from auth
    species: '',
    freshness: 5,
    maturity: 5,
    condition: '',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recentCollections, setRecentCollections] = useState<CollectionEvent[]>([]);

  useEffect(() => {
    // Load recent collections from localStorage
    const saved = localStorage.getItem('collectionEvents');
    if (saved) {
      setRecentCollections(JSON.parse(saved));
    }
  }, []);

  const handleLocationChange = (newLocation: Location) => {
    setLocation(newLocation);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!location) {
      toast.error('Please capture your location first');
      return;
    }

    if (!formData.species || !formData.condition) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      const collectionEvent: CollectionEvent = {
        id: uuidv4(),
        batchId: `BATCH-${Date.now()}`,
        collectorId: formData.collectorId,
        species: formData.species,
        location,
        qualityMetrics: {
          freshness: formData.freshness,
          maturity: formData.maturity,
          condition: formData.condition
        },
        timestamp: new Date().toISOString()
      };

      // Simulate blockchain submission (in real app, this would call API)
      const existingEvents = JSON.parse(localStorage.getItem('collectionEvents') || '[]');
      const updatedEvents = [collectionEvent, ...existingEvents].slice(0, 10); // Keep last 10
      localStorage.setItem('collectionEvents', JSON.stringify(updatedEvents));
      setRecentCollections(updatedEvents);

      // Reset form
      setFormData({
        ...formData,
        species: '',
        condition: '',
        notes: ''
      });
      setLocation(null);

      toast.success(`Collection event recorded! Batch ID: ${collectionEvent.batchId}`);
      
    } catch (error) {
      toast.error('Failed to submit collection event');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-2">
          <Leaf className="h-8 w-8 text-nature-primary" />
          Herb Collection Portal
        </h1>
        <p className="text-muted-foreground">
          Record herb collection events with precise geo-location for blockchain traceability
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Collection Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-nature-primary" />
              New Collection Event
            </CardTitle>
            <CardDescription>
              Capture herb collection details with GPS coordinates
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Location Capture */}
              <div className="space-y-2">
                <Label>Collection Location *</Label>
                <InteractiveMap
                  location={location}
                  onLocationChange={handleLocationChange}
                  showCurrentLocation
                  editable
                  height="250px"
                />
              </div>

              {/* Species Selection */}
              <div className="space-y-2">
                <Label htmlFor="species">Herb Species *</Label>
                <Select value={formData.species} onValueChange={(value) => setFormData({...formData, species: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select herb species" />
                  </SelectTrigger>
                  <SelectContent>
                    {HERB_SPECIES.map((species) => (
                      <SelectItem key={species} value={species}>
                        {species}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Quality Metrics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="freshness">Freshness (1-10)</Label>
                  <Input
                    id="freshness"
                    type="number"
                    min="1"
                    max="10"
                    value={formData.freshness}
                    onChange={(e) => setFormData({...formData, freshness: parseInt(e.target.value)})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maturity">Maturity (1-10)</Label>
                  <Input
                    id="maturity"
                    type="number"
                    min="1"
                    max="10"
                    value={formData.maturity}
                    onChange={(e) => setFormData({...formData, maturity: parseInt(e.target.value)})}
                  />
                </div>
              </div>

              {/* Condition */}
              <div className="space-y-2">
                <Label htmlFor="condition">Overall Condition *</Label>
                <Input
                  id="condition"
                  placeholder="e.g., Excellent, Good, Fair"
                  value={formData.condition}
                  onChange={(e) => setFormData({...formData, condition: e.target.value})}
                />
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">Additional Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Any additional observations..."
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                />
              </div>

              <Button 
                type="submit" 
                variant="nature" 
                className="w-full" 
                disabled={isSubmitting || !location}
              >
                {isSubmitting ? (
                  <>
                    <Clock className="h-4 w-4 animate-spin" />
                    Submitting to Blockchain...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    Record Collection Event
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Recent Collections */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-nature-primary" />
              Recent Collections
            </CardTitle>
            <CardDescription>
              Your latest collection events
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {recentCollections.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No collections recorded yet
                </p>
              ) : (
                recentCollections.map((collection) => (
                  <div key={collection.id} className="p-3 border border-border rounded-lg bg-gradient-earth">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium text-foreground">{collection.species}</h4>
                        <p className="text-sm text-muted-foreground">
                          Batch: {collection.batchId}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(collection.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">
                          Quality: {collection.qualityMetrics.condition}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {collection.location.latitude.toFixed(4)}, {collection.location.longitude.toFixed(4)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};