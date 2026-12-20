# LokaCarry Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: Any path not explicitly matched is denied (`read, write: if false`).
2. **Verified Identity**: All mutations require `request.auth != null && request.auth.token.email_verified == true`.
3. **Public Catalog vs Private Admin Writes**: `categories` (`status == 'Aktif'`) and `products` (`isActive == true`) are publicly readable; only verified admins (`isAdmin()`) can create, update, or delete categories/products.
4. **Master Gate & Relational Integrity**: Every `orders/{orderId}/statusHistory/{eventId}` write verifies parent order existence and ownership/admin access via `get()` / `getAfter()`. Every `payments/{paymentId}` and `notifications/{notificationId}` creation verifies the referenced order via `existsAfter()`.
5. **PII Isolation**: `orders` and `payments` contain customer email, phone, and shipping address. Read (`get` and `list`) is strictly restricted to `resource.data.ownerId == request.auth.uid || isAdmin()`.
6. **Immutable Fields**: `createdAt`, `ownerId`, and `orderId` (where present) cannot change on update.
7. **Strict Timestamps**: `createdAt == request.time` on create; `updatedAt == request.time` on update.
8. **Action-Based Updates & Terminal Locking**: Customers can only transition their own `PENDING` order/payment to `PAID` or `EXPIRED` via an explicit allowlist of keys (`affectedKeys().hasOnly(...)`). Non-admin updates to `COMPLETED`/`CANCELED` orders are denied.
9. **Path Variable Hardening**: Every single-doc `get`, `create`, `update`, `delete` enforces `isValidId(docId)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Product Create**: `{ ...validProduct, isVerified: true }` -> MUST DENY (`hasOnly` check).
2. **Spoofed Admin Email Without Verification**: `email: "muhammadriskihasan8@gmail.com", email_verified: false` -> MUST DENY.
3. **Non-Admin Creating Category**: regular user attempts `setDoc(doc(db, 'categories', 'cat-hack'), ...)` -> MUST DENY.
4. **Non-Admin Reading Another Customer's Order PII**: `userB` reads `orders/ord-userA` -> MUST DENY.
5. **Blanket List Query on Orders**: regular user lists `collection(db, 'orders')` without `where('ownerId', '==', uid)` -> MUST DENY.
6. **Identity Spoofing on Order Create**: `userA` creates order with `ownerId: "userB"` -> MUST DENY.
7. **ID Poisoning**: `doc(db, 'orders', 'a'.repeat(500))` or `'../hack'` -> MUST DENY (`isValidId`).
8. **Client Timestamp Forgery**: `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()` -> MUST DENY.
9. **Value Poisoning on Order Update**: customer updates `paymentStatus` to `12345` or `totalAmount` to `0` -> MUST DENY.
10. **Terminal State Override by Non-Admin**: customer tries to update a `COMPLETED` order back to `PENDING` -> MUST DENY.
11. **Orphaned Payment Record**: creating `payments/pay-orphan` referencing non-existent `orderId: "missing"` -> MUST DENY (`existsAfter`).
12. **Reading Admin Inbox Notifications as Non-Admin**: regular user reads `notifications/notif-1` -> MUST DENY.
