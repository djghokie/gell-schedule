import assert from 'node:assert';

import every from '../../date/every.js';
import scheduler from '../../scheduler/interval.js';

describe('scheduler', function() {
	it('first event', function() {
		const startTs = Date.UTC(2023, 10, 15, 3, 30);

		const $scheduler = scheduler(startTs);

		const event_ = $scheduler.next().value;

		assert.strictEqual(event_.start, startTs);
	})

	it('second event', function() {
		const startTs = Date.UTC(2023, 10, 15, 3, 30);

		const $scheduler = scheduler(startTs);

		$scheduler.next();

		const event_ = $scheduler.next().value;

		assert.strictEqual(event_.start, Date.UTC(2023, 10, 15, 4, 30));
	})

	it('with every', function() {
		const startTs = Date.UTC(2023, 10, 15, 3, 30);

		const $every = every({ hours: 1 }, { start: startTs, yieldTimestamps: true });

		assert.strictEqual($every.next().value, Date.UTC(2023, 10, 15, 3, 30));
		assert.strictEqual($every.next().value, Date.UTC(2023, 10, 15, 4, 30));
	})
})