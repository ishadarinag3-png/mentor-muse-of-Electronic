export async function calculateSHA256(buffer: ArrayBuffer): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
  }
  // Fallback for extremely old environments (rare)
  console.warn('crypto.subtle not available for SHA-256');
  return 'UNVERIFIED_HASH_UNSUPPORTED';
}
