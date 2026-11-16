import { BookMetadata } from './types';
import { reconcileDocumentRegistry, RegistryReconciliationReport } from './bookRegistry';

export type ReconciliationReport = RegistryReconciliationReport;

/**
 * Delegates to authoritative Document Registry reconciliation.
 */
export async function runBookCatalogReconciliation(currentCatalog: BookMetadata[]): Promise<ReconciliationReport> {
  return reconcileDocumentRegistry(currentCatalog);
}
