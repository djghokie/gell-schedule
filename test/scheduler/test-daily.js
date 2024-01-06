const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');
const drain = require('gell/stream/drain');
const { array: arraySink } = require('gell/stream/sink');

const scheduler = require('../../scheduler/daily');
const calendar = require('../../domain/calendar');
const schedule = require('../../recurring/domain/schedule');
const { assertEvent, assertTimestamp } = require('../../ut/assert');

describe('daily scheduler', function() {
	let template_, calendar_, $scheduler;

	beforeEach(function() {
		template_ = new State();
		template_.set('recurringStartTs', new Date('12/15/2023 10:45'));
		template_.set('duration', 1000*60*60*1.5);
	})

	// test fewest options possible
	describe('simple', function() {
		beforeEach(function() {
			template_ = schedule.starting('12/15/2023 10:45')
	
			calendar_ = calendar.week('1/27/2024');

			$scheduler = scheduler(template_, calendar_);
		})

		it('yields correct first date', function() {
			let event_ = $scheduler.next().value;

			assertTimestamp.same(event_.get('startTs'), '1/21/2024 10:45');
			assert(_.isUndefined(event_.get('endTs')))
		})
	})

	describe('specific days', function() {
		beforeEach(function() {
			template_.set('recurringDays', ['tuesday', 'friday']);

			calendar_ = calendar.month('2/1/2024');

			$scheduler = scheduler(template_, calendar_);
		})

		it('schedules events on correct days', function() {
			const expectedDuration = { hours: 1, minutes: 30 };

			let event_ = $scheduler.next().value;
			assertEvent.bounds(event_, '2/2/2024 10:45', expectedDuration);

			event_ = $scheduler.next().value;
			assertEvent.bounds(event_, '2/6/2024 10:45', expectedDuration);

			event_ = $scheduler.next().value;
			assertEvent.bounds(event_, '2/9/2024 10:45', expectedDuration);

			event_ = $scheduler.next().value;
			assertEvent.bounds(event_, '2/13/2024 10:45', expectedDuration);

			event_ = $scheduler.next().value;
			assertEvent.bounds(event_, '2/16/2024 10:45', expectedDuration);

			event_ = $scheduler.next().value;
			assertEvent.bounds(event_, '2/20/2024 10:45', expectedDuration);

			event_ = $scheduler.next().value;
			assertEvent.bounds(event_, '2/23/2024 10:45', expectedDuration);

			event_ = $scheduler.next().value;
			assertEvent.bounds(event_, '2/27/2024 10:45', expectedDuration);

			event_ = $scheduler.next().value;
			assert(_.isUndefined(event_));
		})

		it('works with stream/sink', async function() {
			const events = [];

			await drain($scheduler, arraySink(events));

			assert.strictEqual(events.length, 8);
		})
	})

	describe('schedule starts during calendar', function() {
		beforeEach(function() {
			template_.set('recurringDays', ['sunday']);

			calendar_ = calendar.month('12/1/2023');

			$scheduler = scheduler(template_, calendar_);
		})

		it('schedules events on correct days', function() {
			const expectedDuration = { hours: 1, minutes: 30 };

			let event_ = $scheduler.next().value;
			assertEvent.bounds(event_, '12/17/2023 10:45', expectedDuration);
			
			event_ = $scheduler.next().value;
			assertEvent.bounds(event_, '12/24/2023 10:45', expectedDuration);
			
			event_ = $scheduler.next().value;
			assertEvent.bounds(event_, '12/31/2023 10:45', expectedDuration);

			event_ = $scheduler.next().value;
			assert(_.isUndefined(event_));
		})
	})

	describe('schedule ends during calendar', function() {
		beforeEach(function() {
			template_.set('recurringDays', ['monday']);
			template_.set('recurringEndDate', '3/13/2024');

			calendar_ = calendar.month('3/1/2024');

			$scheduler = scheduler(template_, calendar_);
		})

		it('schedules events on correct days', function() {
			const expectedDuration = { hours: 1, minutes: 30 };

			let event_ = $scheduler.next().value;
			assertEvent.bounds(event_, '03/04/2024 10:45', expectedDuration);
			
			event_ = $scheduler.next().value;
			assertEvent.bounds(event_, '03/11/2024 10:45', expectedDuration);
			
			event_ = $scheduler.next().value;
			assert(_.isUndefined(event_));
		})
	})
})