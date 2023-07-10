const assert = require('assert');
const _ = require('lodash');

const Schedule  = require('./schedule');
const { TimeBlock } = require('./block');

const add = require('date-fns/add');
const sub = require('date-fns/sub');

const FORMAT = 'yyyy-MM-dd HH:mm';

/**
 * WIP: this is really a projection of a series of events
 * 
 * WIP
 * 	- the Timeline should really used derived start and end attributes
 * 		- alternatively, Schedule could be created to use events to derive start/end times
 */
class Timeline extends Schedule {

	constructor(ts) {
		assert(ts);

		super({ start: ts, end: ts+1 });  // end has to be greater than start; end not used
	}

	prepend(duration) {
		assert(duration);

		let { events } = this;

		let endTs = events.length > 0 ? events[0].start : this.start;

		let event = new TimeBlock(sub(endTs, duration).getTime(), endTs);
		event.formattedDateAttribute('formatted', 'start', FORMAT);
		event.formattedDateAttribute('formatted', 'end', FORMAT);

		this.insert(event, true);

		return event;
	}

	/**
	 * Appends a new TimelineEvent, beginning from the end of the last event
	 * 
	 * @param {*} duration 
	 */
	append(duration) {
		assert(duration);

		let { events } = this;

		let startTs = events.length > 0 ? events[events.length - 1].end : this.start;

// console.debug('$$$$$$$', duration);
// console.debug('$$$$$$$', startTs);
// console.debug('$$$$$$$', add(startTs, duration).getTime());

		let event = new TimeBlock(startTs, add(startTs, duration).getTime());
		event.formattedDateAttribute('formatted', 'start', FORMAT);
		event.formattedDateAttribute('formatted', 'end', FORMAT);

		this.insert(event, true);

		return event;
	}

	/**
	 * Moves the start time of the event at eventIndex; the duration of the event can remain
	 * constant (adjusting all timeline events) or adjusted (modifying the previous event duration)
	 * by using the retainDuration flag
	 * 
	 * NOTE: THIS DOESN'T WORK CORRECTLY FOR ALL CASES!
	 * 
	 * WIP
	 * 	- this implementation might not cover all permutations
	 * 	- primarily handling this use case
	 * 		- not retaining duration
	 * 		- move first or last event
	 * 
	 * @param {*} eventIndex 
	 * @param {*} newStartTs 
	 * @param {*} retainDuration 
	 */
	move(eventIndex, newStartTs, retainDuration=true) {
		assert(_.isNumber(eventIndex) && eventIndex >= 0);
		assert(_.isNumber(newStartTs));

		let { events } = this;
		let event = this.events[eventIndex];

		assert(event);

		let timeAdjust = newStartTs - event.start;

		if (retainDuration) {
			/**
			 * if retaining the original event duration, all events must be moved
			 */

			events.forEach(e => {
				e.get('start').set('ts', e.start + timeAdjust);
				e.get('end').set('ts', e.end + timeAdjust);
			})
		} else {
			/**
			 * if changing the event duration, the adjacent event's (previous) duration will be
			 * adjusted
			 */

			if (eventIndex > 0) {
				let previousEvent = events[eventIndex - 1];
				previousEvent.get('end').set('ts', previousEvent.end + timeAdjust);

				assert(previousEvent.start < previousEvent.end, 'adjusting prevous to negative duration');
			}

			event.get('start').set('ts', newStartTs);

			assert(event.start < event.end, 'adjusting to negative duration');
		}

		this.get('start').set('ts', events[0].start);
		this.get('end').set('ts', events[events.length - 1].end);

		return event;
	}

}

module.exports = Timeline;