# Security Specification — Smart Harvest Protector

## 1. Data Invariants
1. **Strict Unit Isolation**: `onion_potato_units` documents and subcollections MUST NOT contain acoustic fields (`snd`, `sndBase`, `sndHits`, `sndHi`). `grain_units` documents MUST enforce valid cross-validation fields.
2. **Owner-Bound Master Gate**: Every reading and alert in a subcollection belongs to a parent unit document (`onion_potato_units/{unitId}` or `grain_units/{unitId}`), and access requires parent `ownerId == request.auth.uid` (or verified admin).
3. **Immutable Audit History**: Historical `readings` and `alerts` documents are append-only (`allow update: if false`).
4. **Role & Identity Integrity**: Users cannot set `role != 'operator'` or spoof `ownerId` / `uid`.
5. **Temporal Integrity**: `createdAt` and `updatedAt` MUST equal `request.time`.
6. **PII Isolation**: `/users/{userId}` can only be read (`get`) by the owning user or verified admin, never listed by regular operators.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. **Shadow Field Injection on Unit Create**: Adding `isAdmin: true` to `onion_potato_units/{unitId}`.
2. **Cross-Section Acoustic Contamination**: Adding `snd: -40` to `onion_potato_units/{unitId}`.
3. **Owner Spoofing**: Creating `grain_units/{unitId}` with `ownerId: "victim_uid"`.
4. **Privilege Escalation**: Creating `/users/{uid}` with `role: "admin"`.
5. **Client Timestamp Forgery**: Setting `updatedAt` to a past timestamp instead of `request.time`.
6. **Unverified Email Write**: Attempting write when `request.auth.token.email_verified == false`.
7. **ID Poisoning**: Creating a unit with a 200-char or slash-containing `unitId`.
8. **Out-of-Bounds Telemetry**: Writing `fill: 250` or `lvl: 99` or `gasRaw: 99999`.
9. **Orphaned Subcollection Write**: Writing to `grain_units/nonexistent_unit/readings/r1` without parent ownership.
10. **History Tampering**: Calling `update` on an existing alert document in `onion_potato_units/{unitId}/alerts/{alertId}`.
11. **Blanket User Scrape**: Calling `list` on `/users` as a non-admin operator.
12. **PII Cross-Read**: Calling `get` on `/users/other_uid` as a non-admin user.
