const assert = require('assert');

const { TimeBlock, fromDate } = require('../../domain/block');

const { add, isWithinInterval, format } = require('date-fns');
const utcToZonedTime = require('date-fns-tz/utcToZonedTime');

describe('time block', function() {
	let block, start, end;

	beforeEach(function() {
		start = Date.UTC(2021, 4, 9, 8, 50);
		end = add(start, { hours: 2 }).getTime();
	})

	describe('initial state', function() {
		beforeEach(function() {
			block = new TimeBlock(start, end);
		})

		it('has correct start and end times', function() {
			assert.strictEqual(block.start, start);
			assert.strictEqual(block.end, end);
		})

		it('can be used as an interval', function() {
			assert(isWithinInterval(Date.UTC(2021, 4, 9, 8, 55), block));
		})
	})

	describe('snapshot', function() {
		let block$;

		beforeEach(function() {
			block = new TimeBlock(start, end);
			block.dateAttribute('startDate', 'start');
			block.dateAttribute('endDate', 'end');
			block.formattedDateAttribute('endDateFormatted', 'end', 'yyyy-MM-dd HH:mm:ss');
		})

		describe('no timezone', function() {
			beforeEach(function() {
				block$ = block.snapshot();
				// console.debug('*******', block$);
			})

			it('snapshots start and end times', function() {
				assert.strictEqual(block$.start.ts, start);
				assert.strictEqual(block$.end.ts, end);
			});

			/**
			 * NOTE: i dont think this makes much sense here; the TimeBlock (without snapshotting)
			 * can be used as an interval
			 */
			it.skip('can be used as an interval', function() {
				assert(isWithinInterval(Date.UTC(2021, 4, 9, 9, 25), block$));
				assert(!isWithinInterval(Date.UTC(2021, 4, 9, 18, 25), block$));
			});

			it('returns start date using system clock', function() {
				assert.deepStrictEqual(block$.start.startDate, new Date(start));
			});

			it('formatted end date using system clock', function() {
				let formatted = format(new Date(end), 'yyyy-MM-dd HH:mm:ss');

				assert.strictEqual(block$.end.endDateFormatted, formatted);
			});
		});

		// NOTE: using AZ because it has no time zone
		describe('wrt to Arizona', function() {
			let timeZone;

			beforeEach(function() {
				timeZone = 'America/Phoenix';

				block$ = block.snapshot(timeZone);
				// console.debug('*******', block$);
			})

			it('snapshots start and end times', function() {
				assert.strictEqual(block$.start.ts, start);
				assert.strictEqual(block$.end.ts, end);
			});

			/**
			 * NOTE: i dont think this makes much sense here; the TimeBlock (without snapshotting)
			 * can be used as an interval
			 */
			it.skip('can be used as an interval', function() {
				assert(isWithinInterval(Date.UTC(2021, 4, 9, 9, 25), block$));
				assert(!isWithinInterval(Date.UTC(2021, 4, 9, 18, 25), block$));
			});

			it('returns start date using time zone', function() {
				assert.deepStrictEqual(block$.start.startDate, utcToZonedTime(start, timeZone));
			});

			it('formatted end date using time zone', function() {
				assert.strictEqual(block$.end.endDateFormatted, '2021-05-09 03:50:00');
			});
		});
	})

	describe('from date', function() {
		it('constructs correctly', function() {
			let date = fromDate('2021-07-08', 'America/Phoenix');

			assert.strictEqual(date.start, Date.UTC(2021, 6, 8, 7));
			assert.strictEqual(date.end, Date.UTC(2021, 6, 9, 7));
		});

		it('snapshots correctly', function() {
			let date = fromDate('2021-07-08', 'America/Phoenix');

			let date$ = date.snapshot();

			assert.strictEqual(date$.start.ts, Date.UTC(2021, 6, 8, 7));
			assert.strictEqual(date$.end.ts, Date.UTC(2021, 6, 9, 7));
		});
	})
})