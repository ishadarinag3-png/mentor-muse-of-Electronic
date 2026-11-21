// scripts/grant-entitlement.ts
//
// Operator CLI for the T1 entitlement layer (Paid Course Phase T1).
// The manual path for granting access by hand — before payments exist (T2),
// Knight can grant the paid course to any signed-in user from the server
// shell with:
//
//   npx tsx scripts/grant-entitlement.ts grant  <uid> [productId]
//   npx tsx scripts/grant-entitlement.ts revoke <uid> [productId]
//   npx tsx scripts/grant-entitlement.ts check  <uid> [productId]
//   npx tsx scripts/grant-entitlement.ts list   <uid>
//
// <uid> is the user's Firebase Auth UID. productId defaults to
// 'arduino-circuit-projects'. Storage backend follows the environment:
// Postgres when SQL_HOST is set, otherwise the local JSON file (see
// src/lib/paid/entitlements.ts). Grants made here call the exact same
// grantEntitlement() seam the admin API route and the future T2 payment
// webhook use.

import {
  grantEntitlement,
  revokeEntitlement,
  hasActiveEntitlement,
  listEntitlements,
  entitlementStoreBackend,
} from '../src/lib/paid/entitlements.ts';
import { getPaidProduct } from '../src/lib/paid/paidLessons.ts';

async function main() {
  const [command, uid, productIdArg] = process.argv.slice(2);
  const productId = productIdArg || 'arduino-circuit-projects';

  if (!command || !uid || !['grant', 'revoke', 'check', 'list'].includes(command)) {
    console.error(
      'Usage: grant-entitlement.ts <grant|revoke|check|list> <uid> [productId]'
    );
    process.exit(2);
  }
  if (command !== 'list' && !getPaidProduct(productId)) {
    console.error(`Unknown productId: ${productId}`);
    process.exit(2);
  }

  console.log(`Entitlement store backend: ${entitlementStoreBackend()}`);

  if (command === 'grant') {
    const record = await grantEntitlement({
      uid,
      productId,
      provider: 'manual',
      grantedBy: 'cli:grant-entitlement',
    });
    console.log('GRANTED:', JSON.stringify(record, null, 2));
  } else if (command === 'revoke') {
    const record = await revokeEntitlement({ uid, productId });
    console.log(record ? `REVOKED: ${JSON.stringify(record, null, 2)}` : 'No such entitlement.');
  } else if (command === 'check') {
    const active = await hasActiveEntitlement(uid, productId);
    console.log(`uid ${uid} ${active ? 'HAS' : 'does NOT have'} an active entitlement for ${productId}`);
  } else {
    const records = await listEntitlements(uid);
    console.log(records.length ? JSON.stringify(records, null, 2) : `No entitlements for uid ${uid}`);
  }
}

main().catch((err) => {
  console.error('grant-entitlement failed:', err?.message || err);
  process.exit(1);
});
