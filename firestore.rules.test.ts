/**
 * Firestore Security Rules Test Specification (Dirty Dozen Verification)
 * Covers all 12 adversarial payloads defined in security_spec.md against firestore.rules.
 */
export const DIRTY_DOZEN_CASES = [
  { id: 1, name: 'Shadow field injection on product create', path: 'products/p-shadow', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Spoofed admin email with email_verified=false', path: 'products/p-spoof', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Non-admin creating category', path: 'categories/cat-hack', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Non-admin reading another user order PII', path: 'orders/ord-userA', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Unscoped list query on orders', path: 'orders', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Identity spoofing ownerId on order create', path: 'orders/ord-spoof', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'ID poisoning exceeding 128 chars', path: `orders/${'a'.repeat(150)}`, expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Client timestamp forgery on order create', path: 'orders/ord-time', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Value poisoning totalAmount=0 on order update', path: 'orders/ord-own', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Terminal state override on COMPLETED order', path: 'orders/ord-done', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Orphaned payment without matching order', path: 'payments/pay-orphan', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Non-admin reading admin notifications', path: 'notifications/notif-1', expected: 'PERMISSION_DENIED' },
] as const;
