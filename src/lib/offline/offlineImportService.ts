import { storeLocalBook, LocalBookRecord, storePageText, SearchIndexEntry, storeSearchIndex } from './offlineStorage';
import { calculateSHA256 } from './cryptoUtils';
import * as pdfjsLib from 'pdfjs-dist';
import '../books/pdfUtils'; // Ensure worker is initialized

export async function importBookForOffline(
  file: File, 
  metadata: { bookId: string; title: string; author: string; edition?: string },
  onProgress?: (msg: string, percent: number) => void
): Promise<{ success: boolean; error?: string }> {
  try {
    if (onProgress) onProgress('Calculating SHA-256...', 10);
    
    const arrayBuffer = await file.arrayBuffer();
    const sha256 = await calculateSHA256(arrayBuffer);
    
    if (onProgress) onProgress('Parsing PDF to extract pages...', 30);

    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdfDoc = await loadingTask.promise;
    const numPages = pdfDoc.numPages;

    if (onProgress) onProgress('Storing local file in IndexedDB...', 50);

    const localRecord: LocalBookRecord = {
      bookId: metadata.bookId,
      filename: file.name,
      title: metadata.title,
      author: metadata.author,
      edition: metadata.edition,
      mimeType: file.type,
      byteLength: file.size,
      sha256,
      actualPageCount: numPages,
      blob: file,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      localStatus: 'LOCAL_VERIFIED'
    };

    await storeLocalBook(localRecord);

    if (onProgress) onProgress('Extracting and indexing text...', 70);

    // Extract text in batches to prevent freezing UI completely
    for (let i = 1; i <= numPages; i++) {
      if (onProgress && i % 50 === 0) {
        onProgress(`Indexing page ${i} of ${numPages}...`, 70 + Math.floor((i/numPages) * 25));
      }

      try {
        const page = await pdfDoc.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(' ');

        if (pageText.trim()) {
          // Store page text
          await storePageText({
            id: `${metadata.bookId}_${i}`,
            bookId: metadata.bookId,
            pageNumber: i,
            text: pageText,
            characterCount: pageText.length,
            extractionStatus: 'PAGE_TEXT_AVAILABLE'
          });

          // Create simple search index tokens
          const tokens = pageText.toLowerCase().split(/\s+/).filter(t => t.length > 2);
          
          await storeSearchIndex({
            id: `${metadata.bookId}_${i}`,
            bookId: metadata.bookId,
            pageNumber: i,
            normalizedText: pageText.toLowerCase(),
            tokens: Array.from(new Set(tokens)) // unique tokens
          });
        } else {
          await storePageText({
            id: `${metadata.bookId}_${i}`,
            bookId: metadata.bookId,
            pageNumber: i,
            text: '',
            characterCount: 0,
            extractionStatus: 'PAGE_TEXT_UNAVAILABLE'
          });
        }
      } catch (err) {
        console.warn(`Failed to extract text for page ${i} of ${metadata.bookId}`);
      }
    }

    if (onProgress) onProgress('Import complete!', 100);
    return { success: true };
  } catch (error: any) {
    console.error('Import failed', error);
    return { success: false, error: error.message || 'Unknown error' };
  }
}
