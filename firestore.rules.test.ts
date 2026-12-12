/**
 * Phase 0 Security Specification Test Vectors for Smart Harvest Protector
 * Documents the 12 adversarial "Dirty Dozen" payloads and verifies rule invariants.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  targetPath: string;
  operation: 'create' | 'update' | 'get' | 'list';
  payload: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Onion Unit',
    targetPath: '/onion_potato_units/unit_1',
    operation: 'create',
    payload: { unitId: 'unit_1', ownerId: 'attacker', isVerified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-Section Acoustic Contamination on Onion Unit',
    targetPath: '/onion_potato_units/unit_1',
    operation: 'create',
    payload: { unitId: 'unit_1', ownerId: 'attacker', snd: -42.5 },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Owner Spoofing on Grain Unit',
    targetPath: '/grain_units/unit_2',
    operation: 'create',
    payload: { unitId: 'unit_2', ownerId: 'victim_uid', name: 'Silo A' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Privilege Escalation in User Profile',
    targetPath: '/users/attacker_uid',
    operation: 'create',
    payload: { uid: 'attacker_uid', email: 'a@example.com', role: 'admin' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Client Timestamp Forgery on Unit Update',
    targetPath: '/grain_units/unit_2',
    operation: 'update',
    payload: { updatedAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Unverified Email Write Attempt',
    targetPath: '/onion_potato_units/unit_1',
    operation: 'create',
    payload: { unitId: 'unit_1', ownerId: 'unverified_uid' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'ID Poisoning (>128 chars)',
    targetPath: `/onion_potato_units/${'a'.repeat(140)}`,
    operation: 'create',
    payload: { unitId: 'a'.repeat(140) },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Out-of-Bounds Telemetry Value',
    targetPath: '/grain_units/unit_2',
    operation: 'update',
    payload: { fill: 999, lvl: 5 },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Orphaned Reading Write Without Parent Unit',
    targetPath: '/grain_units/missing_unit/readings/r_1',
    operation: 'create',
    payload: { unitId: 'missing_unit', ownerId: 'attacker' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable Alert History Tampering',
    targetPath: '/onion_potato_units/unit_1/alerts/a_1',
    operation: 'update',
    payload: { lvl: 1, why: 'gas' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Blanket User Directory List',
    targetPath: '/users',
    operation: 'list',
    payload: {},
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'PII Cross-Read of Another Operator Profile',
    targetPath: '/users/victim_uid',
    operation: 'get',
    payload: {},
    expectedResult: 'PERMISSION_DENIED',
  },
];
