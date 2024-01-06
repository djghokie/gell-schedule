const assert = require('assert');

const Projection = require('gell/lib/projection');

const {
	getHours,
	getMinutes,
	getDay,
	set,
	add,
} = require('date-fns');

const calendar = require('../domain/calendar');
const { endTs: endAttribute } = require('../domain/attributes');

const DAYS_OF_WEEK = [
	'sunday',
	'monday',
	'tuesday',
	'wednesday',
	'thursday',
	'friday',
	'saturday',
]

const DEFAULT_OPTIONS = {
	project: []
}

/**
 * DESIGN DECISIONS
 * 	- should calendar be an image or state
 * 	- should this yield image or State
 * 		- probably State
 * 		- i think it makes sense to yield State as caller may wish to add attributes
 * 		- could make it an option to yield images
 * 	- should template_ be the first argument or should it be a schedule_?
 * 		- this should either create new events or set schedule attributes on an existing State
 * 			- passed via options
 * 			- can be State or Projection
 * 		- duration attribute on schedule would be optional
 * 
 * WIP: template_ vs schedule_
 * 	- idea here is that we are generating new events from a template
 * 	- currently creates a projection of the template
 * 		- then set startTs and endTs
 * 		- not very flexible
 * 	- options are as follows
 * 		- pass in Projection as option
 * 			- is this a factory?
 * 		- pass in a gell-domain model that can be materializes
 * 			- set startTs and endTs
 * 			- additional attributes would have to be set outside of the scheduler
 * 
 * WIP: potential options/variations
 * 	- dont make calendar required
 * 		- would use "now" as starting point
 * 		- yield indefinitely
 *	- overlapping calendar bounds
 *	- yield images instead of States
 *	- projection model
 *		- not sure the state of modeling projection
 *	- factory function
 *		- used to generate events
 *
 * WIP: time zone support
 * 	- this currently operates in the "local" time zone
 * 	- does not yet support scheduling in other time zones
 * 	- currently uses template startTs attribute as the "basis" for the repeating event
 * 		- using a timestamp would negate having to specify a time zone for the basis
 * 	- setting hours, minutes, etc would fail in other time zones i believe
 * 		- this is because date-fns/getHours, etc, returns values in the "local" time zone
 * 	- all this needs to be tested
 * 	- this might prompt a switch to Luxon date library which has better support for time zones
 * 
 * WIP: recurring spec
 * 	- this would specify how often an event recurs
 * 	- not sure if this should be a template attribute or an option
 * 	- this uses "recurringDays" but it should be generic to the time period
 * 		- "recurringSpec"
 * 
 * ADDITIONAL NOTES
 * 	- yields event States
 * 	- this is a stream, and should work with gell stream features
 * 
 * @param {*} template_ 
 * @param {*} calendar_ 
 * @param {*} options 
 */
module.exports = function* scheduler(template_, calendar_, options=DEFAULT_OPTIONS) {
	assert(template_);
	calendar.isCalendar(calendar_);

	// WIP: this is really just trying to get the schedule attributes
	const { recurringStartTs: basis, duration, recurringDays, recurringEndDate } = template_.snapshot();
	assert(basis);  // WIP: should be some test for valid template

	const { startTs: calendarStart, endTs: calendarEnd } = calendar_.snapshot();

	/**
	 * WIP: flesh out this concept
	 * 	- can define recurring event properties like this
	 * 	- this would be "repeats daily at x hours and y minutes"
	 */
	const dailyRecurDef = {
		repeatAttributes: { days: 1 },
		timeAttributes: basis => {
			return {
				hours: getHours(basis),
				minutes: getMinutes(basis)
			}
		}
	};

	function shouldSchedule(startTs) {
		if (!recurringDays) return true;

		const currentDay = DAYS_OF_WEEK[getDay(startTs)];
		return recurringDays.find(d => d === currentDay);
	}

	const dailyRepeat = dailyRecurDef.timeAttributes(basis);
	const { project, projection_ } = options;

	const scheduleStart = calendarStart < basis ? basis : calendarStart;
	if (recurringEndDate) {
		const recurringEndTs = set(new Date(recurringEndDate), dailyRepeat).getTime();
		var endTs = recurringEndTs < calendarEnd ? recurringEndTs : calendarEnd;
	} else {
		var endTs = calendarEnd;
	}

	/**
	 * WIP: could use date-fns/eachDayOfInterval here instead
	 * 	- that could be an iterator as well
	 * 	- function would be part of the dailyRecurDef
	 */
	let startTs = set(scheduleStart, dailyRepeat).getTime();
	while (startTs < endTs) {
		if (shouldSchedule(startTs)) {
			if (projection_) {
				projection_.set('startTs', startTs);
				projection_.set('duration', duration);
				projection_.set('endTs', endAttribute);

				yield projection_.snapshot();
			} else {
				const event_ = new Projection(template_);
				event_.reflect(...project);
				event_.set('startTs', startTs);
				event_.set('duration', duration);
				event_.set('endTs', endAttribute);
		
				yield event_
			}
		}

		startTs = add(startTs, dailyRecurDef.repeatAttributes).getTime();
	}
}

