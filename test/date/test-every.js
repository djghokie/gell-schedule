const assert = require('assert');
const _ = require('lodash');

const every = require('../../date/every');

describe('every stream', function() {
	
	it('test', function() {
		const $every = every();

		const next = $every.next();

		assert(!next.done);

		assert(next.value);
		assert(_.isDate(next.value));
	})

	describe('hour', function() {
		beforeEach(function() {
		})

		it('yields correctly', function() {
			const options = {
				start: Date.UTC(2023, 10, 3, 5),
				yieldTimestamps: true
			}
	
			const $every = every({ hours: 1 }, options);
	
			assert.strictEqual($every.next().value, Date.UTC(2023, 10, 3, 5));
			assert.strictEqual($every.next().value, Date.UTC(2023, 10, 3, 6));
			assert.strictEqual($every.next().value, Date.UTC(2023, 10, 3, 7));
			assert.strictEqual($every.next().value, Date.UTC(2023, 10, 3, 8));
			assert.strictEqual($every.next().value, Date.UTC(2023, 10, 3, 9));
			assert.strictEqual($every.next().value, Date.UTC(2023, 10, 3, 10));
		})

		it('with end', function() {
			const options = {
				start: Date.UTC(2023, 10, 3, 5),
				end: Date.UTC(2023, 10, 3, 8),
				yieldTimestamps: true
			}
	
			const $every = every({ hours: 1 }, options);
	
			assert.strictEqual($every.next().value, Date.UTC(2023, 10, 3, 5));
			assert.strictEqual($every.next().value, Date.UTC(2023, 10, 3, 6));
			assert.strictEqual($every.next().value, Date.UTC(2023, 10, 3, 7));
			assert.strictEqual($every.next().value, Date.UTC(2023, 10, 3, 8));

			const next = $every.next();

			assert(_.isUndefined(next.value));
			assert(next.done);
		})

		it('end before start', function() {
			const options = {
				start: Date.UTC(2023, 10, 3, 5),
				end: Date.UTC(2023, 10, 3, 4),
				yieldTimestamps: true
			}
	
			const $every = every({ hours: 1 }, options);

			const next = $every.next();

			assert(_.isUndefined(next.value));
			assert(next.done);
		})
	})

	it.skip('day', function() {
		const options = {
			start: Date.UTC(2023, 5, 15, 13, 22),
			yieldTimestamps: true
		}

		const $every = every({ days: 1 }, options);

		const next = $every.next();
		assert(!next.done);
		assert.strictEqual(next.value, Date.UTC(2023, 5, 16, 0, 0));
	})
})
