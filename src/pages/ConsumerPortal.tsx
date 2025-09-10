import React, { useState } from 'react';
import { InteractiveMap } from '@/components/InteractiveMap';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ProvenanceBundle, CollectionEvent, Location as GeoLocation } from '@/types/traceability';
import { getCollectionEvents, findProvenanceByBatchId } from '@/utils/storage';
import { QrCode, Search, MapPin, Calendar, CheckCircle, Factory, TestTube } from 'lucide-react';

export const ConsumerPortal: React.FC = () => {
  const [qrInput, setQrInput] = useState('');
  const [provenanceData, setProvenanceData] = useState<ProvenanceBundle | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async () => {
    if (!qrInput.trim()) {
      toast.error('Please enter a QR code or batch ID');
      return;
    }

    setIsLoading(true);
    
    try {
      // Check if it's a known batch from localStorage
      const existingProvenance = findProvenanceByBatchId(qrInput);
      
      if (existingProvenance) {
        setProvenanceData(existingProvenance);
        toast.success('Provenance data loaded successfully!');
      } else {
        // Check collection events
        const collectionEvents = getCollectionEvents();
        const matchingEvent = collectionEvents.find(event => 
          event.batchId === qrInput || event.id === qrInput
        );

        if (matchingEvent) {
          // Create mock provenance bundle
          const mockProvenance: ProvenanceBundle = {
            id: matchingEvent.id,
            qrCode: qrInput,
            collectionEvent: matchingEvent,
            processingSteps: [
              {
                id: 'proc-1',
                batchId: matchingEvent.batchId,
                facility: {
                  name: 'Ayurvedic Processing Center',
                  location: {
                    latitude: matchingEvent.location.latitude + 0.01,
                    longitude: matchingEvent.location.longitude + 0.01,
                    timestamp: new Date().toISOString()
                  }
                },
                stepType: 'drying',
                parameters: {
                  temperature: '45°C',
                  humidity: '20%',
                  duration: '48 hours'
                },
                timestamp: new Date(Date.now() + 86400000).toISOString()
              }
            ],
            qualityTests: [
              {
                id: 'test-1',
                batchId: matchingEvent.batchId,
                testType: 'moisture',
                results: {
                  moistureContent: '8.5%',
                  standard: '< 10%',
                  status: 'PASSED'
                },
                timestamp: new Date(Date.now() + 172800000).toISOString(),
                certified: true
              }
            ],
            finalProduct: {
              name: `Organic ${matchingEvent.species} Powder`,
              batch: matchingEvent.batchId,
              expiryDate: new Date(Date.now() + 31536000000).toISOString().split('T')[0]
            },
            sustainability: {
              organicCertified: true,
              fairTrade: true,
              carbonFootprint: 2.3
            },
            createdAt: matchingEvent.timestamp
          };

          setProvenanceData(mockProvenance);
          toast.success('Provenance data loaded successfully!');
        } else {
          // Create a demo provenance bundle for any other input
          const demoProvenance: ProvenanceBundle = {
            id: 'demo-001',
            qrCode: qrInput,
            collectionEvent: {
              id: 'demo-collection',
              batchId: 'DEMO-BATCH-001',
              collectorId: 'COL-DEMO',
              species: 'Turmeric',
              location: {
                latitude: 11.0168,
                longitude: 76.9558, // Kerala, India
                timestamp: '2024-01-15T08:00:00Z'
              },
              qualityMetrics: {
                freshness: 9,
                maturity: 8,
                condition: 'Excellent'
              },
              timestamp: '2024-01-15T08:00:00Z'
            },
            processingSteps: [
              {
                id: 'demo-proc-1',
                batchId: 'DEMO-BATCH-001',
                facility: {
                  name: 'Kerala Spice Processing Unit',
                  location: {
                    latitude: 11.0268,
                    longitude: 76.9658,
                    timestamp: '2024-01-16T10:00:00Z'
                  }
                },
                stepType: 'drying',
                parameters: {
                  temperature: '50°C',
                  humidity: '15%',
                  duration: '72 hours'
                },
                timestamp: '2024-01-16T10:00:00Z'
              }
            ],
            qualityTests: [
              {
                id: 'demo-test-1',
                batchId: 'DEMO-BATCH-001',
                testType: 'dna',
                results: {
                  authenticity: 'Verified Curcuma longa',
                  purity: '99.8%',
                  status: 'CERTIFIED'
                },
                timestamp: '2024-01-17T14:00:00Z',
                certified: true
              }
            ],
            finalProduct: {
              name: 'Premium Organic Turmeric Powder',
              batch: 'DEMO-BATCH-001',
              expiryDate: '2025-01-15'
            },
            sustainability: {
              organicCertified: true,
              fairTrade: true,
              carbonFootprint: 1.8
            },
            createdAt: '2024-01-15T08:00:00Z'
          };

          setProvenanceData(demoProvenance);
          toast.success('Demo provenance data loaded!');
        }
      }
    } catch (error) {
      toast.error('Failed to fetch provenance data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setQrInput('');
    setProvenanceData(null);
  };

  // Prepare map markers for provenance journey
  const getMapMarkers = () => {
    if (!provenanceData) return [];
    
    const markers: Array<{
      location: GeoLocation;
      title: string;
      description?: string;
      color?: 'green' | 'blue' | 'red' | 'orange';
    }> = [
      {
        location: provenanceData.collectionEvent.location,
        title: 'Collection Site',
        description: `${provenanceData.collectionEvent.species} collected by ${provenanceData.collectionEvent.collectorId}`,
        color: 'green'
      }
    ];

    provenanceData.processingSteps.forEach((step, index) => {
      markers.push({
        location: step.facility.location,
        title: step.facility.name,
        description: `${step.stepType.charAt(0).toUpperCase() + step.stepType.slice(1)} processing`,
        color: 'blue'
      });
    });

    return markers;
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-2">
          <Search className="h-8 w-8 text-nature-primary" />
          Product Provenance Portal
        </h1>
        <p className="text-muted-foreground">
          Verify the authenticity and journey of your Ayurvedic products
        </p>
      </div>

      {/* Search Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-nature-primary" />
            Track Your Product
          </CardTitle>
          <CardDescription>
            Enter QR code or batch ID to view complete provenance information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                placeholder="Enter QR code, batch ID, or try 'DEMO' for sample data"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Button onClick={handleSearch} disabled={isLoading} variant="nature">
              {isLoading ? 'Searching...' : 'Track Product'}
            </Button>
            {provenanceData && (
              <Button onClick={handleReset} variant="outline">
                New Search
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Provenance Results */}
      {provenanceData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Product Info & Journey Map */}
          <div className="space-y-6">
            {/* Product Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Product Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg">{provenanceData.finalProduct.name}</h3>
                    <p className="text-muted-foreground">Batch: {provenanceData.finalProduct.batch}</p>
                  </div>
                  
                  <div className="flex flex-wrap gap-2">
                    {provenanceData.sustainability.organicCertified && (
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        Organic Certified
                      </Badge>
                    )}
                    {provenanceData.sustainability.fairTrade && (
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                        Fair Trade
                      </Badge>
                    )}
                    <Badge variant="secondary" className="bg-nature-secondary/20 text-nature-primary">
                      Carbon: {provenanceData.sustainability.carbonFootprint}kg CO₂
                    </Badge>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">
                      Expiry Date: {new Date(provenanceData.finalProduct.expiryDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Journey Map */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-nature-primary" />
                  Product Journey
                </CardTitle>
                <CardDescription>
                  Complete geographical trail from collection to processing
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <InteractiveMap
                  markers={getMapMarkers()}
                  showCurrentLocation={false}
                  height="400px"
                />
              </CardContent>
            </Card>
          </div>

          {/* Timeline & Tests */}
          <div className="space-y-6">
            {/* Collection Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-nature-primary" />
                  Collection Event
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Species:</span>
                    <span className="font-medium">{provenanceData.collectionEvent.species}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Collector:</span>
                    <span className="font-medium">{provenanceData.collectionEvent.collectorId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Date:</span>
                    <span className="font-medium">
                      {new Date(provenanceData.collectionEvent.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Quality:</span>
                    <span className="font-medium">{provenanceData.collectionEvent.qualityMetrics.condition}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Location:</span>
                    <span className="font-medium text-xs">
                      {provenanceData.collectionEvent.location.latitude.toFixed(4)}, 
                      {provenanceData.collectionEvent.location.longitude.toFixed(4)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Processing Steps */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Factory className="h-5 w-5 text-nature-primary" />
                  Processing Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {provenanceData.processingSteps.map((step, index) => (
                    <div key={step.id} className="relative">
                      {index < provenanceData.processingSteps.length - 1 && (
                        <div className="absolute left-4 top-8 w-px h-8 bg-border"></div>
                      )}
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-nature-primary text-white flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-medium">{step.facility.name}</h4>
                          <p className="text-sm text-muted-foreground capitalize">{step.stepType}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(step.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quality Tests */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TestTube className="h-5 w-5 text-nature-primary" />
                  Quality Certifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {provenanceData.qualityTests.map((test) => (
                    <div key={test.id} className="p-3 border border-border rounded-lg bg-gradient-earth">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium capitalize">{test.testType} Test</h4>
                        {test.certified && (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        )}
                      </div>
                      <div className="space-y-1 text-sm">
                        {Object.entries(test.results).map(([key, value]) => (
                          <div key={key} className="flex justify-between">
                            <span className="text-muted-foreground capitalize">{key}:</span>
                            <span className="font-medium">{value as string}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};