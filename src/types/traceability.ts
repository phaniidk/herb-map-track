export interface Location {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: string;
  address?: string;
}

export interface CollectionEvent {
  id: string;
  collectorId: string;
  species: string;
  location: Location;
  qualityMetrics: {
    freshness: number;
    maturity: number;
    condition: string;
  };
  timestamp: string;
  batchId: string;
}

export interface ProcessingStep {
  id: string;
  batchId: string;
  facility: {
    name: string;
    location: Location;
  };
  stepType: 'drying' | 'grinding' | 'storage' | 'packaging';
  parameters: Record<string, any>;
  timestamp: string;
}

export interface QualityTest {
  id: string;
  batchId: string;
  testType: 'moisture' | 'pesticide' | 'dna' | 'purity';
  results: Record<string, any>;
  labLocation?: Location;
  timestamp: string;
  certified: boolean;
}

export interface ProvenanceBundle {
  id: string;
  qrCode: string;
  collectionEvent: CollectionEvent;
  processingSteps: ProcessingStep[];
  qualityTests: QualityTest[];
  finalProduct: {
    name: string;
    batch: string;
    expiryDate: string;
  };
  sustainability: {
    organicCertified: boolean;
    fairTrade: boolean;
    carbonFootprint: number;
  };
  createdAt: string;
}

export type UserRole = 'collector' | 'processor' | 'consumer' | 'admin';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  authenticated: boolean;
}