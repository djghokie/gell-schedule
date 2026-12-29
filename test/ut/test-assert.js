import assert from 'node:assert';

import { assertDate } from '../../ut/assert.js';

describe('assertDate', function() {
	it('compares in the local time zone by default', function() {
		assertDate.same(new Date('1/1/2026 10:00').getTime(), '1/1/2026 10:00');
	})

	it('compares in a specific time zone', function() {
		assertDate.same(Date.UTC(2026, 0, 1, 17), '1/1/2026 10:00', 'America/Denver');

		assert.throws(() => assertDate.same(Date.UTC(2026, 0, 1, 17), '1/1/2026 10:00', 'America/New_York'));
	})
})
