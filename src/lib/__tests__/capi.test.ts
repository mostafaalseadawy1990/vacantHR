import { describe, it, expect } from 'vitest';
import { normalizeUser, splitName, newEventId, safeEventId } from '../capi';
describe('capi', () => {
  it('normalises email/phone/name per Meta rules', () => {
    const n = normalizeUser({ email: ' Ahmed@Test.com ', phone: '01012345678', ...splitName('أحمد محمد علي') });
    expect(n.email).toBe('ahmed@test.com');
    expect(n.phone).toBe('201012345678');
    expect(n.firstName).toBe('أحمد');
    expect(n.lastName).toBe('محمد علي');
    expect(normalizeUser({ phone: '+20 10 1234 5678' }).phone).toBe('201012345678');
    expect(normalizeUser({ phone: '00201012345678' }).phone).toBe('201012345678');
  });
  it('event ids are unique', () => { expect(newEventId()).not.toBe(newEventId()); });
  it('safeEventId accepts generated ids and rejects script-breaking input', () => {
    expect(safeEventId(newEventId())).not.toBeNull();
    expect(safeEventId('1700000000000-k3j2h1g')).toBe('1700000000000-k3j2h1g');
    for (const bad of ['</script><script>alert(1)</script>', '"-alert(1)-"', 'a b', '', 'x'.repeat(65), null, undefined, 5]) expect(safeEventId(bad)).toBeNull();
  });
});
