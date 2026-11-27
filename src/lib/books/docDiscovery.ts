import { DiscoveredDocument } from './types';
import { getAllStoredPdfsFromDB } from './pdfStorage';
import { getAuthIdToken } from '../firebase';

/**
 * Discovers documents from both the server storage API and browser IndexedDB.
 */
export async function discoverDocuments(): Promise<DiscoveredDocument[]> {
  const discoveredMap = new Map<string, DiscoveredDocument>();

  // 1. Discover server-side uploaded PDF documents.
  // The server endpoint requires a Firebase ID token and returns only the
  // signed-in caller's documents, so skip the fetch entirely when signed out
  // (an anonymous request would only 401); local IndexedDB discovery below
  // is unaffected either way.
  const idToken = await getAuthIdToken();
  if (idToken) {
    try {
      const res = await fetch('/api/books/discover', {
        headers: { Authorization: `Bearer ${idToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.documents)) {
          for (const doc of data.documents) {
            const docId = `doc_server_${doc.filename.replace(/[^a-zA-Z0-9]/g, '_')}`;
            discoveredMap.set(doc.filename.toLowerCase(), {
              documentId: docId,
              filename: doc.filename,
              mimeType: doc.mimeType || 'application/pdf',
              fileSizeBytes: doc.fileSizeBytes || 0,
              sha256: doc.sha256,
              source: 'SERVER',
              url: doc.url,
              updatedAt: doc.updatedAt || new Date().toISOString()
            });
          }
        }
      }
    } catch (err) {
      console.warn('Server document discovery unavailable, falling back to local DB scan:', err);
    }
  }

  // 2. Discover local IndexedDB stored PDF documents
  try {
    const localPdfs = await getAllStoredPdfsFromDB();
    for (const item of localPdfs) {
      const key = (item.filename || item.bookId).toLowerCase();
      const existing = discoveredMap.get(key);

      const docId = item.bookId.startsWith('doc_') ? item.bookId : `doc_local_${item.bookId}`;

      if (existing) {
        // Update existing record with local availability
        existing.source = 'SERVER'; // Has both server and local
        if (item.sha256 && !existing.sha256) {
          existing.sha256 = item.sha256;
        }
      } else {
        discoveredMap.set(key, {
          documentId: docId,
          filename: item.filename || `${item.bookId}.pdf`,
          mimeType: 'application/pdf',
          fileSizeBytes: item.byteLength || 0,
          sha256: item.sha256,
          source: 'INDEXED_DB',
          updatedAt: item.savedAt || new Date().toISOString()
        });
      }
    }
  } catch (err) {
    console.warn('IndexedDB document discovery error:', err);
  }

  return Array.from(discoveredMap.values());
}
