import React, { useState, useEffect } from 'react';
import { InteractiveMap } from '@/components/InteractiveMap';
import { QRGenerator } from '@/components/QRGenerator';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ProcessingStep, QualityTest, ProvenanceBundle, CollectionEvent, Location } from '@/types/traceability';
import { getCollectionEvents, saveProvenanceBundle } from '@/utils/storage';
import { Factory, TestTube, Package, CheckCircle, MapPin } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const PROCESSING_STEPS = ['drying', 'grinding', 'storage', 'packaging'] as const;
const TEST_TYPES = ['moisture', 'pesticide', 'dna', 'purity'] as const;

type ProcessingStepType = typeof PROCESSING_STEPS[number];
type TestType = typeof TEST_TYPES[number];

export const ProcessorDashboard: React.FC = () => {
  const [facilityLocation, setFacilityLocation] = useState<Location | null>(null);
  const [availableBatches, setAvailableBatches] = useState<CollectionEvent[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<string>('');
  const [processingForm, setProcessingForm] = useState({
    facilityName: 'Ayurvedic Processing Center',
    stepType: '' as ProcessingStepType | '',
    parameters: '',
    notes: ''
  });
  const [qualityForm, setQualityForm] = useState({
    testType: '' as TestType | '',
    results: '',
    certified: false
  });
  const [generatedBundle, setGeneratedBundle] = useState<ProvenanceBundle | null>(null);

  useEffect(() => {
    setAvailableBatches(getCollectionEvents());
  }, []);

  const handleLocationChange = (location: Location) => {
    setFacilityLocation(location);
  };

  const handleAddProcessingStep = () => {
    if (!selectedBatch || !facilityLocation || !processingForm.stepType) {
      toast.error('Please fill in all required fields');
      return;
    }

    // In a real app, this would be saved to blockchain
    toast.success(`Processing step "${processingForm.stepType}" recorded for batch ${selectedBatch}`);
    
    // Reset form
    setProcessingForm({
      ...processingForm,
      stepType: '',
      parameters: '',
      notes: ''
    });
  };

  const handleAddQualityTest = () => {
    if (!selectedBatch || !qualityForm.testType || !qualityForm.results) {
      toast.error('Please fill in all required fields');
      return;
    }

    toast.success(`Quality test "${qualityForm.testType}" recorded for batch ${selectedBatch}`);
    
    // Reset form
    setQualityForm({
      testType: '',
      results: '',
      certified: false
    });
  };

  const handleGenerateProvenance = () => {
    if (!selectedBatch || !facilityLocation) {
      toast.error('Please select a batch and facility location');
      return;
    }

    const batchEvent = availableBatches.find(b => b.batchId === selectedBatch);
    if (!batchEvent) {
      toast.error('Selected batch not found');
      return;
    }

    // Create provenance bundle
    const provenanceBundle: ProvenanceBundle = {
      id: uuidv4(),
      qrCode: `PROVENANCE-${batchEvent.batchId}`,
      collectionEvent: batchEvent,
      processingSteps: [
        {
          id: uuidv4(),
          batchId: selectedBatch,
          facility: {
            name: processingForm.facilityName,
            location: facilityLocation
          },
          stepType: 'drying',
          parameters: {
            temperature: '45°C',
            humidity: '20%',
            duration: '48 hours'
          },
          timestamp: new Date().toISOString()
        },
        {
          id: uuidv4(),
          batchId: selectedBatch,
          facility: {
            name: 'Quality Control Lab',
            location: facilityLocation
          },
          stepType: 'grinding',
          parameters: {
            meshSize: '80',
            duration: '2 hours'
          },
          timestamp: new Date().toISOString()
        }
      ],
      qualityTests: [
        {
          id: uuidv4(),
          batchId: selectedBatch,
          testType: 'moisture',
          results: {
            moistureContent: '8.5%',
            standard: '< 10%',
            status: 'PASSED'
          },
          timestamp: new Date().toISOString(),
          certified: true
        },
        {
          id: uuidv4(),
          batchId: selectedBatch,
          testType: 'pesticide',
          results: {
            pesticideLevel: 'Not Detected',
            standard: '< 0.1 ppm',
            status: 'PASSED'
          },
          timestamp: new Date().toISOString(),
          certified: true
        }
      ],
      finalProduct: {
        name: `Organic ${batchEvent.species} Powder`,
        batch: selectedBatch,
        expiryDate: new Date(Date.now() + 31536000000).toISOString().split('T')[0]
      },
      sustainability: {
        organicCertified: true,
        fairTrade: true,
        carbonFootprint: 2.1
      },
      createdAt: new Date().toISOString()
    };

    saveProvenanceBundle(provenanceBundle);
    setGeneratedBundle(provenanceBundle);
    toast.success('Provenance bundle generated successfully!');
  };

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-2">
          <Factory className="h-8 w-8 text-nature-primary" />
          Processing Facility Portal
        </h1>
        <p className="text-muted-foreground">
          Record processing steps, quality tests, and generate provenance bundles
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Facility Setup */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-nature-primary" />
                Facility Location
              </CardTitle>
              <CardDescription>
                Set your processing facility location
              </CardDescription>
            </CardHeader>
            <CardContent>
              <InteractiveMap
                location={facilityLocation}
                onLocationChange={handleLocationChange}
                showCurrentLocation
                editable
                height="250px"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Batch Selection</CardTitle>
              <CardDescription>
                Choose a batch to process
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="batch">Available Batches</Label>
                  <Select value={selectedBatch} onValueChange={setSelectedBatch}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a batch to process" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableBatches.map((batch) => (
                        <SelectItem key={batch.batchId} value={batch.batchId}>
                          {batch.batchId} - {batch.species}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                {selectedBatch && (
                  <div className="p-3 bg-gradient-earth rounded-lg">
                    {(() => {
                      const batch = availableBatches.find(b => b.batchId === selectedBatch);
                      return batch ? (
                        <div>
                          <h4 className="font-medium">{batch.species}</h4>
                          <p className="text-sm text-muted-foreground">
                            Collected by: {batch.collectorId}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Quality: {batch.qualityMetrics.condition}
                          </p>
                          <Badge variant="secondary" className="mt-2">
                            {batch.batchId}
                          </Badge>
                        </div>
                      ) : null;
                    })()}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Processing & Quality */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Factory className="h-5 w-5 text-nature-primary" />
                Processing Step
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="facilityName">Facility Name</Label>
                  <Input
                    id="facilityName"
                    value={processingForm.facilityName}
                    onChange={(e) => setProcessingForm({...processingForm, facilityName: e.target.value})}
                  />
                </div>

                <div>
                  <Label htmlFor="stepType">Processing Step</Label>
                  <Select 
                    value={processingForm.stepType} 
                    onValueChange={(value: ProcessingStepType) => 
                      setProcessingForm({...processingForm, stepType: value})
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select processing step" />
                    </SelectTrigger>
                    <SelectContent>
                      {PROCESSING_STEPS.map((step) => (
                        <SelectItem key={step} value={step}>
                          {step.charAt(0).toUpperCase() + step.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="parameters">Parameters</Label>
                  <Textarea
                    id="parameters"
                    placeholder="Temperature: 45°C, Humidity: 20%, Duration: 48 hours"
                    value={processingForm.parameters}
                    onChange={(e) => setProcessingForm({...processingForm, parameters: e.target.value})}
                  />
                </div>

                <Button 
                  onClick={handleAddProcessingStep} 
                  variant="nature" 
                  className="w-full"
                  disabled={!selectedBatch || !facilityLocation || !processingForm.stepType}
                >
                  Add Processing Step
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TestTube className="h-5 w-5 text-nature-primary" />
                Quality Test
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="testType">Test Type</Label>
                  <Select 
                    value={qualityForm.testType} 
                    onValueChange={(value: TestType) => 
                      setQualityForm({...qualityForm, testType: value})
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select test type" />
                    </SelectTrigger>
                    <SelectContent>
                      {TEST_TYPES.map((test) => (
                        <SelectItem key={test} value={test}>
                          {test.charAt(0).toUpperCase() + test.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="results">Test Results</Label>
                  <Textarea
                    id="results"
                    placeholder="Moisture: 8.5%, Status: PASSED"
                    value={qualityForm.results}
                    onChange={(e) => setQualityForm({...qualityForm, results: e.target.value})}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="certified"
                    checked={qualityForm.certified}
                    onChange={(e) => setQualityForm({...qualityForm, certified: e.target.checked})}
                    className="rounded border-border"
                  />
                  <Label htmlFor="certified">Certified by Lab</Label>
                </div>

                <Button 
                  onClick={handleAddQualityTest} 
                  variant="earth" 
                  className="w-full"
                  disabled={!selectedBatch || !qualityForm.testType || !qualityForm.results}
                >
                  Add Quality Test
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-nature-primary" />
                Generate Provenance Bundle
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={handleGenerateProvenance}
                variant="forest"
                className="w-full"
                disabled={!selectedBatch || !facilityLocation}
              >
                <CheckCircle className="h-4 w-4" />
                Create Provenance Bundle & QR Code
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Generated Provenance Bundle */}
      {generatedBundle && (
        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                Provenance Bundle Generated
              </CardTitle>
              <CardDescription>
                Bundle ID: {generatedBundle.id}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3">Bundle Details</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Product:</span>
                      <span>{generatedBundle.finalProduct.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Batch:</span>
                      <span>{generatedBundle.finalProduct.batch}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Processing Steps:</span>
                      <span>{generatedBundle.processingSteps.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Quality Tests:</span>
                      <span>{generatedBundle.qualityTests.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Carbon Footprint:</span>
                      <span>{generatedBundle.sustainability.carbonFootprint}kg CO₂</span>
                    </div>
                  </div>
                </div>
                <QRGenerator 
                  data={generatedBundle.qrCode}
                  title="Product QR Code"
                  description="Customers can scan this QR code to view provenance"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};