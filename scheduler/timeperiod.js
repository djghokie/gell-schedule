const assert = require('assert');

const {
	set,
	add,

	startOfWeek,

	intervalToDuration
} = require('date-fns');

const calendar = require('../domain/calendar');
const event = require('../domain/event');
const { endTs: endAttribute } = require('../domain/attributes');

const DEFAULT_OPTIONS = {
}

const RECUR_DEFS = {
	WEEK: {
		timeAttributes: basis => intervalToDuration({ start: startOfWeek(basis), end: basis }),

		/**
		 * WIP: this should yield calendar_
		 * 
		 * WIP: this does not yet set the correct start and 
		 * 
		 * @param {*} startTs 
		 * @param {*} endTs 
		 */
		$forward: function*(startTs=Date.now(), endTs) {
			assert(startTs);

			let currentStart = startOfWeek(startTs).getTime();
		
			do {
				const calendar$ = {
					startTs: currentStart,
					endTs: add(currentStart, { weeks: 1 }).getTime()
				};
		
				yield calendar$;
		
				currentStart = add(currentStart, { weeks: 1 }).getTime();
			} while (!endTs || currentStart < endTs);
		},
	}
}

/**
 * WIP: more generalized version of the daily scheduler
 * 	- see ./daily for more details
 * 	- this adds a timeperiod option
 * 		- allows for scheduling every DAY, WEEK, etc
 * 		- not actually an option but specified by the schedule_
 * 	- doesn't handle recurring events yet
 * 	- "recurringDays" was just a way to schedule multiple days within a week
 * 		- this was the EI use case
 * 		- really, EI should have used a "weekly" scheduler
 * 		- repeat for X days within each week
 * 
 * NOTES:
 * 	- schedule_ provides the timePeriod and basis
 * 		- "timePeriod" defines how often the event repeats
 * 		- "basis" provides the time related attributes within the time period (minnutes, seconds, etc)
 * 	- calendar_ specifies the time range that the event will be scheduled in
 * 
 * WIP: basis has overloaded meaning and may be changed
 * 	- provides start of the repeating event
 * 		- only if basis is after calendar start, which is kinda weird
 * 	- provides time attributes common to all repeating events
 * 
 * WIP: potential improvements over daily
 * 	- "futureOnly" option
 * 		- allows for scheduling in the past
 * 
 * @param {*} schedule_ 
 * @param {*} calendar_ 
 * @param {*} options 
 */
module.exports = function* scheduler(schedule_, calendar_, options=DEFAULT_OPTIONS) {
	assert(schedule_);
	calendar.isCalendar(calendar_);

	// WIP: this is really just trying to get the schedule attributes
	const { basis, duration, recurringDays, recurringEndDate, timePeriod='DAY' } = schedule_.snapshot();
	assert(basis);

	const timePeriodDef = RECUR_DEFS[timePeriod];
	assert(timePeriodDef, `time period (name=${timePeriod}) not defined`);
	const modDuration = timePeriodDef.timeAttributes(basis);

	const { startTs: calendarStart, endTs: calendarEnd } = calendar_.snapshot();

	function shouldSchedule(startTs) {
		if (startTs < calendarStart) return false;

		if (!recurringDays) return true;
		
		/*
		const currentDay = DAYS_OF_WEEK[getDay(startTs)];
		return recurringDays.find(d => d === currentDay);
		*/
	}

	const { projection_ } = options;
	
	// WIP: basis here is being used as the start time; is this desired?
	if (recurringEndDate) {
		const recurringEndTs = set(new Date(recurringEndDate), modDuration).getTime();
		var endTs = recurringEndTs < calendarEnd ? recurringEndTs : calendarEnd;
	} else {
		var endTs = calendarEnd;
	}

	// WIP: i dont think this check should be here
	const scheduleStart = calendarStart < basis ? basis : calendarStart;

	const $forward = timePeriodDef.$forward(scheduleStart);

	/**
	 * WIP: this is still kinda clunky
	 * 	- while loop should be until $forward runs out
	 */
	let tp$ = $forward.next().value;
	let startTs = add(tp$.startTs, modDuration).getTime();
	while (startTs < endTs) {
		if (shouldSchedule(startTs)) {
			if (projection_) {
				projection_.set('startTs', startTs);
				projection_.set('duration', duration);
				projection_.set('endTs', endAttribute);

				yield projection_.snapshot();
			} else {
				const event_ = event.materialize({
					startTs,
					duration,
				})

				event_.set('endTs', endAttribute);

				yield event_;
			}
		}

		tp$ = $forward.next().value;
		startTs = add(tp$.startTs, modDuration).getTime();
	}
}

