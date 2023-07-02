const assert = require('assert');

const { fromTimestamp } = require('../../domain/day');

const TZ = 'America/Phoenix';

describe('schedule day', function() {
	describe('from timestamp', function() {
		let ts;

		beforeEach(function() {
			ts = Date.UTC(2021, 1, 14, 3, 11, 54);
		})

		it('with time zone', function() {
			let block = fromTimestamp(ts, TZ);
			block.formattedDateAttribute('startPhoenix', 'start', 'yyyy-MM-dd HH:mm');
			block.formattedDateAttribute('endPhoenix', 'end', 'yyyy-MM-dd HH:mm');

			// console.debug(block.snapshot(TZ));

			assert.strictEqual(block.start, Date.UTC(2021, 1, 13, 7));
			assert.strictEqual(block.end, Date.UTC(2021, 1, 14, 7));
		})
	})
})