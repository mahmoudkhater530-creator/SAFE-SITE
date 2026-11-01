# Security Specification for SAFE SITE (HSE Management)

## 1. Data Invariants
1. Users can create and read their own user profile document at `/users/{userId}` where `userId == request.auth.uid`. Admins can read and update any user document (including roles). Regular users cannot escalate their own role.
2. Admins are recognized if a document exists at `/admins/{uid}` or their email is the bootstrapped admin `mahmoudkhater989@gmail.com`.
3. Permits at `/permits/{permitId}` can be created by authenticated users (workers/contractors, supervisors, admins). The `requesterId` must match the caller's `request.auth.uid`.
4. Only Safety Supervisors and Admins can approve (`status: 'approved'`) or activate (`status: 'active'`) permits.
5. Permit requesters can edit drafts or cancel their own permits.
6. Closed or cancelled permits cannot have their safety core contents modified.
7. All documents require string length and boundary checks to prevent DoS/wallet exhaustion attacks.

## 2. The Dirty Dozen Payloads (Designed to Fail)
1. **Self-Promote to Admin**: Normal worker sends `{ role: 'admin' }` to their user profile. (Blocked: role mutation restricted to admin).
2. **Ghost Field Injection**: Adding `{ shadowAdmin: true, hiddenFlag: 999 }` to permit creation. (Blocked: strict validation & bounds).
3. **Spoofed Permit Requester**: User A creates a permit with `requesterId: 'user_B'`. (Blocked: `requesterId == request.auth.uid`).
4. **Unauthorized Permit Approval**: Worker sets permit status from `draft` to `approved`. (Blocked: approval requires supervisor or admin).
5. **Modification of Expired/Cancelled Permit**: Contractor changes hazard assessment after permit was closed. (Blocked: terminal state protection).
6. **Huge Payload Denial-of-Wallet Attack**: Injection of 500KB string into `location` or `permitNumber`. (Blocked: `.size() <= 200`).
7. **Orphaned User Creation**: Writing to `/users/someone-else-id`. (Blocked: `request.auth.uid == userId`).
8. **Malicious Path ID Injection**: Request with junk path `../` or special control characters. (Blocked: `isValidId`).
9. **Fake Approver Signature Spoof**: Requester fills `approverSignature` on creation. (Blocked: approver signature allowed only on supervisor approval).
10. **Tampering with Audit Timestamps**: Client sends invalid future `createdAt` string. (Blocked: validation checks).
11. **Equipment Status Destruction**: Unauthenticated guest alters equipment to `out_of_service`. (Blocked: `isSignedIn()`).
12. **Incident Report Deletion**: Non-admin attempts to delete an active incident report. (Blocked: deletion restricted to Admins).
