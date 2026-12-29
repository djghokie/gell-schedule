const assert = require('assert');

const { State } = require('gell');

const { format } = require('date-fns/format');

const { formattedDate } = require('../../domain/timestamp');

describe('timestamp attributes', function() {
	describe('formatted date attribute', function() {
		let s_;

		beforeEach(function() {
			s_ = new State();
		})

		it('current time', function() {
			s_.set('scheduleDate', formattedDate());

			const expected = format(Date.now(), 'yyyy-MM-dd');

			const s$ = s_.snapshot();
			assert(s$.scheduleDate);
			assert.strictEqual(s$.scheduleDate, expected);
		})

		it('with default timestamp attribute', function() {
			s_.set('scheduleDate', formattedDate());
			s_.set('ts', Date.UTC(2023, 11, 10, 12));

			const s$ = s_.snapshot();
			assert.strictEqual(s$.scheduleDate, '2023-12-10');
		})

		it('with default timeZone attribute', function() {
			s_.set('scheduleDate', formattedDate());
			s_.set('ts', Date.UTC(2023, 11, 8, 5));
			s_.set('timeZone', 'America/New_York');

			const s$ = s_.snapshot();
			assert.strictEqual(s$.scheduleDate, '2023-12-08');
		})

		it('with explicit attributes', function() {
			s_.set('scheduleDate', formattedDate('startTs', 'eastCoast'));
			s_.set('ts', Date.UTC(2023, 11, 4, 5));
			s_.set('startTs', Date.UTC(2023, 11, 8, 5));
			s_.set('eastCoast', 'America/New_York');

			const s$ = s_.snapshot();
			assert.strictEqual(s$.scheduleDate, '2023-12-08');
		})

		it('with Date attribute', function() {
			s_.set('scheduleDate', formattedDate('endDate', 'eastCoast'));
			s_.set('endDate', new Date(Date.UTC(2023, 11, 8, 10)));
			s_.set('eastCoast', 'America/Denver');

			const s$ = s_.snapshot();
			assert.strictEqual(s$.scheduleDate, '2023-12-08');
		})
	})
})