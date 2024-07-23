const assert = require('assert');

const { set, parse } = require('date-fns');
const { zonedTimeToUtc } = require('date-fns-tz');

describe('date fns', function() {
	it('test from string', function() {
		const d = zonedTimeToUtc('2023-11-17 08:00', 'America/Denver');

		const d2 = new Date(Date.UTC(2023, 10, 17, 15));

		// console.debug('######', d.toLocaleDateString(), d.toLocaleTimeString());
		// console.debug('######', d2.toLocaleDateString(), d2.toLocaleTimeString());

		assert.strictEqual(d.getTime(), d2.getTime());
	})

	/*
	it('test', function() {
		const d = parse('08:00');

		const d = zonedTimeToUtc('2023-11-17 08:00', 'America/Denver');

		// const d2 = new Date(Date.UTC(2023, 10, 17, 15));

		console.debug('######', d.toLocaleDateString(), d.toLocaleTimeString());
		// console.debug('######', d2.toLocaleDateString(), d2.toLocaleTimeString());

		// assert.strictEqual(d.getTime(), d2.getTime());
	})
	*/

	it.skip('foo', function() {
		const now = Date.now();
		const nineToday = set(now, { hours: 9, minutes: 0, seconds: 0, milliseconds: 0 });

		const nineNY = zonedTimeToUtc(nineToday, 'America/New_York');

		console.debug('#####', nineNY.toLocaleString());
	})
})