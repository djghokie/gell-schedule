import assert from 'node:assert';

import {
	set,
	add,
} from 'date-fns';

import * as calendar from '../domain/calendar.js';
import * as event from '../domain/event.js';
import { endTs as endAttribute } from '../domain/attributes.js';

const DEFAULT_OPTIONS = {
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
 * 	- timePeriod_ is needed but specified by the schedule as well
 * 		- timePeriod_ may be a lookup in the future
 * 
 * NOTES:
 * 	- schedule_ provides the timePeriod and basis
 * 		- "timePeriod" defines how often the event repeats
 * 		- "basis" provides the time related attributes within the time period (minnutes, seconds, etc)
 * 	- calendar_ specifies the time range that the event will be scheduled in
 * 	- timePeriod_ specifies the interval within calendar_ that the event will be scheduled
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
 * @param {*} timePeriod_ 
 * @param {*} options 
 */
export default function* scheduler(schedule_, calendar_, timePeriod_, options=DEFAULT_OPTIONS) {
	assert(schedule_);
	calendar.isCalendar(calendar_);
	assert(timePeriod_);

	// WIP: this is really just trying to get the schedule attributes
	const { basis, duration, recurringDays, recurringEndDate, timePeriod='DAY' } = schedule_.snapshot();
	assert(basis);

	const modDuration = timePeriod_.modDuration(basis);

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

	const $forward = timePeriod_.forward(scheduleStart, undefined, { yieldSnapshots: true });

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

