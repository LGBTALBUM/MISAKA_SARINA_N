import test from 'node:test';
import assert from 'node:assert/strict';
import { clockSnapshot, formatCarterDate } from '../src/utils/header-calendar.ts';

test('shared clock and AD date use UTC+8 and roll over at local midnight', () => {
  assert.deepEqual(clockSnapshot(new Date('2026-12-31T15:59:59Z')), {
    date: '2026-12-31', ad: '31/12/26', time: '23:59:59',
  });
  assert.deepEqual(clockSnapshot(new Date('2026-12-31T16:00:00Z')), {
    date: '2027-01-01', ad: '01/01/27', time: '00:00:00',
  });
});
test('format the API CC 27-day date with Day A or B, not the 54-day date', () => {
  const payload = { ad: {date: '2026-12-29'}, cc: {year: 10, month: 9, day54: 52, day27: 26, part: 'B'} };
  assert.equal(formatCarterDate(payload, '2026-12-29'), '10/09/26/Day B');
  assert.equal(formatCarterDate({...payload, cc: {...payload.cc, part: 'A'}}, '2026-12-29'), '10/09/26/Day A');
});
test('the special 1/1 row displays First Day', () => {
  assert.equal(formatCarterDate({ad: {date: '2027-01-01'}, cc: {year: 11, month: 1, day27: 1, part: '/'}}, '2027-01-01'), '11/01/01/First Day');
});
test('invalid, stale and malformed results never display an incorrect date', () => {
  assert.equal(formatCarterDate({ad: {date:'2026-12-28'}, cc: {year: 10, month: 9, day27: 26, part: 'B'}}, '2026-12-29'), null);
  assert.equal(formatCarterDate({ad: {date: '2026-12-29'}, cc: {year: 10, month: 9, day27: 26, part: 'X'}}, '2026-12-29'), null);
  assert.equal(formatCarterDate(null, '2026-12-29'), null);
});
test('negative CC years preserve the sign and padding', () => {
  assert.equal(formatCarterDate({ad: {date: '2009-01-01'}, cc: {year: -7, month: 1, day27: 1, part: '/'}}, '2009-01-01'), '-07/01/01/First Day');
});
