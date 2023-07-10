const assert = require('assert');

const { stepUp } = require('../../date/util');

describe('date utils', function() {
	describe('step up', function() {
		it('hours', function() {
			let from = Date.UTC(2023, 7, 10);

			assert.strictEqual(stepUp(from, { hours: 1 }).getTime(), Date.UTC(2023, 7, 10, 1));
			assert.strictEqual(stepUp(from, { hours: 2 }).getTime(), Date.UTC(2023, 7, 10, 2));
			
			from = Date.UTC(2023, 7, 10, 1);
			assert.strictEqual(stepUp(from, { hours: 1 }).getTime(), Date.UTC(2023, 7, 10, 2));

			from = Date.UTC(2023, 7, 10, 1, 30);
			assert.strictEqual(stepUp(from, { hours: 1 }).getTime(), Date.UTC(2023, 7, 10, 2));
			assert.strictEqual(stepUp(from, { hours: 2 }).getTime(), Date.UTC(2023, 7, 10, 3));

			from = Date.UTC(2023, 7, 10, 1, 20);
			assert.strictEqual(stepUp(from, { hours: 1, minutes: 30 }).getTime(), Date.UTC(2023, 7, 10, 2, 30));
			assert.strictEqual(stepUp(from, { hours: 2, minutes: 30 }).getTime(), Date.UTC(2023, 7, 10, 3, 30));
		})

		it('minutes', function() {
			let from = Date.UTC(2023, 7, 10, 5);

			assert.strictEqual(stepUp(from, { minutes: 1 }).getTime(), Date.UTC(2023, 7, 10, 5, 1));
			assert.strictEqual(stepUp(from, { minutes: 2 }).getTime(), Date.UTC(2023, 7, 10, 5, 2));
			
			from = Date.UTC(2023, 7, 10, 5, 3);
			assert.strictEqual(stepUp(from, { minutes: 1 }).getTime(), Date.UTC(2023, 7, 10, 5, 4));

			from = Date.UTC(2023, 7, 10, 5, 10, 20);
			assert.strictEqual(stepUp(from, { minutes: 1 }).getTime(), Date.UTC(2023, 7, 10, 5, 11));
			assert.strictEqual(stepUp(from, { minutes: 2 }).getTime(), Date.UTC(2023, 7, 10, 5, 12));
		})
	})
})
