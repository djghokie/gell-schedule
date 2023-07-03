const assert = require('assert');

const { ScheduleDate, fromString } = require('../../domain/date');

const { format } = require('date-fns');

const TZ = 'America/Phoenix';

describe('schedule date', function() {
	describe('State instance', function() {
		let ts, date;

		beforeEach(function() {
			ts = Date.UTC(2021, 3, 25, 2, 20);
	
			date = new ScheduleDate(ts);
		})
	
		it('has correct initial state', function() {
			assert.strictEqual(date.get('ts'), ts);
		});

		describe('snapshot', function() {
			it('returns ts', function() {
				let date$ = date.snapshot();

				assert.strictEqual(date$.ts, ts);
			});

			it('returns utc ts if snapshot wrt time zone', function() {
				let date$ = date.snapshot(TZ);

				assert.strictEqual(date$.ts, ts);
			});
		})

		describe('derived attributes', function() {
			it('correctly derives offset Date', function() {
				date.derive('tzDate');

				assert.deepStrictEqual(date.get('tzDate'), new Date(ts));
				assert.deepStrictEqual(date.get('tzDate', TZ).toLocaleString(), '4/24/2021, 7:20:00 PM');
			});

			it('correctly derives hour', function() {
				date.derive('tzDate', d => d.getHours());

				assert.deepStrictEqual(date.get('tzDate'), new Date(ts).getHours());
				assert.deepStrictEqual(date.get('tzDate', TZ), 19);
			});

			it('correctly derives formatted date', function() {
				const dateFormat = 'yyyy-MM-dd';

				date.deriveFormatted('formattedDate', dateFormat);

				assert.strictEqual(date.get('formattedDate'), format(new Date(ts), dateFormat));
				assert.strictEqual(date.get('formattedDate', TZ), '2021-04-24');
			});
		});
	})

	describe('from string', function() {
		/**
		 * WIP: this is breaking with date-fns-tz 2.0.0
		 */
		it.skip('date without time zone', function() {
			let date = fromString('2021-07-12');

			assert.strictEqual(date.ts, new Date('2021-07-12 00:00').getTime());
		});

		it('date with time zone', function() {
			let date = fromString('2021-07-12', TZ);

			assert.strictEqual(date.ts, Date.UTC(2021, 6, 12, 7));
		});

		it('date and time without time zone', function() {
			let date = fromString('2021-07-12 06:00');

			assert.strictEqual(date.ts, new Date('2021-07-12 06:00').getTime());
		});

		it('date with time zone', function() {
			let date = fromString('2021-07-12 06:00', TZ);

			assert.strictEqual(date.ts, Date.UTC(2021, 6, 12, 13));
		});
	})

})