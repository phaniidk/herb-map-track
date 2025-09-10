import { CollectionEvent, ProvenanceBundle } from '@/types/traceability';

export const saveCollectionEvent = (event: CollectionEvent): void => {
  const existing = getCollectionEvents();
  const updated = [event, ...existing].slice(0, 50); // Keep last 50 events
  localStorage.setItem('collectionEvents', JSON.stringify(updated));
};

export const getCollectionEvents = (): CollectionEvent[] => {
  const saved = localStorage.getItem('collectionEvents');
  return saved ? JSON.parse(saved) : [];
};

export const saveProvenanceBundle = (bundle: ProvenanceBundle): void => {
  const existing = getProvenanceBundles();
  const updated = [bundle, ...existing].slice(0, 50);
  localStorage.setItem('provenanceBundles', JSON.stringify(updated));
};

export const getProvenanceBundles = (): ProvenanceBundle[] => {
  const saved = localStorage.getItem('provenanceBundles');
  return saved ? JSON.parse(saved) : [];
};

export const findProvenanceByBatchId = (batchId: string): ProvenanceBundle | null => {
  const bundles = getProvenanceBundles();
  return bundles.find(bundle => 
    bundle.collectionEvent.batchId === batchId || 
    bundle.id === batchId
  ) || null;
};