const assert = require('assert');
const _ = require('lodash');

const block = require('./block');

const { isWithinInterval } = require('date-fns/isWithinInterval');
const { max } = require('date-fns/max');
const { isBefore } = require('date-fns/isBefore');
const { isAfter } = require('date-fns/isAfter');
const { isEqual } = require('date-fns/isEqual');

/**
 * Represents a block of time where there are no scheduled events; adds attributes for events that
 * "bookend" the available TimeBlock, for use in scheduling
 */
class AvailableBlock extends block.TimeBlock {

	get priorEvent() {
		return this.get('priorEvent');
	}
	
	get nextEvent() {
		return this.get('nextEvent');
	}

	get isScheduleStart() {
		return this.get('isScheduleStart');
	}

	get isScheduleEnd() {
		return this.get('isScheduleEnd');
	}

}

/**
 * Abstraction of a Schedule of Events
 * 
 * WIP
 * 	- right now this assumes loaded events in memory
 * 		- as opposed to a mechanism that fetches events as needed
 * 	- might be better to have factory functions instead of this class
 */
class Schedule extends block.TimeBlock {

	// WIP: this needs to be part of the State
	events = [];  // "scheduled" TimeBlocks

	/**
	 * WIP: potentially some concept of a parent schedule
	 */
	parent;

	startLocation = {};
	endLocation = {};

	_latestEndingEvent;

	/**
	 * POTENTIAL METHODS
	available()
	isAvailable(ts)
	closest(ts, forward)
	events(filter)
	blocks(available)
	isScheduled(available)
	 */

	constructor(interval) {
		let start, end;

		if (interval) {
			start = interval.start;
			end = interval.end;
		} else {
			let now = Date.now();
			start = now;
			end = now + 1;
		}

		super(start, end);
	}

	/**
	 * Returns the interval that bounds the events
	 * 
	 * WIP
	 * 	- this should probably be derived State
	 */
	get eventBounds() {
		let { events, _latestEndingEvent } = this;

		if (events.length === 0) return;

		return {
			start: events[0].start,
			end: _latestEndingEvent.end
		}
	}

	/**
	 * Inserts a single event into this schedule, optionally adjusting the schedule bounds to
	 * fit all events
	 * 
	 * NOTE: could eventually use a SortedList implementation
	 * 
	 * IMPROVEMENTS
	 * 	- add options argument to guard against events outside of schedule bounds
	 * 
	 * @param {*} event 
	 * @param {*} adjustScheduleBounds 
	 */
	insert(event, adjustScheduleBounds=false) {
		assert(event);
		assert(_.isNumber(event.start, 'start is required'));
		assert(_.isNumber(event.end, 'end is required'));
		assert(event.start < event.end);

		let { events, _latestEndingEvent } = this;

		let insertIndex = events.findIndex(e => e.start > event.start);
		insertIndex < 0 ? events.push(event) : events.splice(insertIndex, 0, event);

		if (!_latestEndingEvent || event.end > _latestEndingEvent.end)
			this._latestEndingEvent = event;

		if (adjustScheduleBounds) {
			let { eventBounds } = this;

			this.get('start').set('ts', eventBounds.start);
			this.get('end').set('ts', eventBounds.end);
		}
	}

	/**
	 * Inserts an array of events into this schedule, optionally adjusting the schedule bounds to
	 * fit all events
	 * 
	 * @param {*} events 
	 * @param {*} adjustScheduleBounds 
	 */
	insertAll(events, adjustScheduleBounds=false) {
		assert(_.isArray(events));

		/**
		 * NOTE: probably a more efficient way to do this, but insert isn't super expensive; sorting
		 * the new events first might be better to cut down on the splices
		 */

		events.forEach(e => this.insert(e, adjustScheduleBounds));
	}

	/**
	 * Returns an iterator yielding available TimeBlocks; each TimeBlock represents time on the
	 * Schedule when no events exist
	 * 
	 * NOTES
	 * 	- keep in mind that "Schedule" is supposed to be a generic (non PS) concept
	 * 		- does not need to apply to scheduling vehicles
	 * 	- currently three PS use cases
	 * 		- scheduling Offers in available TimeBlocks
	 * 		- getting the schedule (for admin purposes)
	 * 		- getting vehicle information (is vehicle currently available)
	 * 
	 * WIP
	 * 	- ts parameter doesnt currently do anything
	 * 	- options not used yet, but could add additional behaviors
	 * 		- maxTs: dont return any blocks before/after a ts
	 * 		- factory
	 * 			- i believe scheduler has this
	 * 			- type: 'available'
	 * 			- title: 'AVAILABLE'
	 * 	- could add "available schedule" or "from-scheduler" for Schedule of available time
	 * 
	 * @param {*} ts 
	 * @param {*} reverse 
	 * @param {*} options 
	 * @returns 
	 */
	available(ts, reverse=false, options) {
		if (ts && !isWithinInterval(ts, this)) return [].values();

		/**
		 * ALGORITHM NOTES
		 * 	- currently taking the approach of finding all of the available blocks in the day, then
		 * finding the block containing the ts
		 * 	- may be some more optimal solutions
		 * 		- no need to create blocks before/after ts
		 * 		- current solution has an additional search after blocks created
		 */
		
		let blocks = [];
		let { events, start: currentStart, end: currentEnd } = this;
		let $events = events.values();
		let nextEvent, priorEvent;
		do {
			nextEvent = $events.next().value;

			if (nextEvent) {
				if (isBefore(currentStart, nextEvent.start)) {
					let ab = new AvailableBlock(currentStart, nextEvent.start);
					ab.set('isScheduleStart', blocks.length === 0 && isEqual(currentStart, this.start));
					ab.set('isScheduleEnd', false);
					ab.set('priorEvent', priorEvent);
					ab.set('nextEvent', nextEvent);
	
					blocks.push(ab);
				}

				// handles overlapping events
				currentStart = max([currentStart, nextEvent.end]).getTime();
			} else if (!isEqual(currentStart, currentEnd)) {
				// this would be the last block
				let lastBlock = new AvailableBlock(currentStart, currentEnd);
				lastBlock.set('isScheduleStart', blocks.length === 0 && isEqual(currentStart, this.start));
				lastBlock.set('isScheduleEnd', true);
				lastBlock.set('priorEvent', priorEvent);

				blocks.push(lastBlock);
			}

			if (nextEvent && priorEvent) {
				// NOTE: handles next event nested inside (overlapping) priorEvent
				if (nextEvent.end >= priorEvent.end) priorEvent = nextEvent;
			}
			else priorEvent = nextEvent;
		} while (nextEvent && !isAfter(currentStart, this.end))

		// NOTE: for some reason the interval iterator doesnt work here
		// return intervalIterator(blocks);
		
		return blocks.values();
	}

	/**
	 * Returns all events encapsulating the given timestamp
	 * 
	 * @param {*} ts 
	 */
	eventsAt(ts) {
		let { events } = this;

		if (events.length > 0 && isWithinInterval(ts, this)) {
			let results = [];
			let $events = events.values();

			let nextEvent;
			do {
				nextEvent = $events.next().value;
				
				if (nextEvent && isWithinInterval(ts, nextEvent)) results.push(nextEvent);
			} while (nextEvent && ts > nextEvent.end)

			return results;
		}

		return [];
	}

	// potentially derived attribute indicating there is no available time blocks
	isFull() {
		throw new Error('NYI');
	}

	// iterate through blocks
	*forward(ts, options) {}

	*reverse(ts, options) {}

	/**
	 * Returns a bi-directional iterator adhereing to the following contract
	 * 
	 * 	{
	 * 		current:
	 * 		next():
	 * 		previous():
	 * 		hasNext:
	 * 		hasPrevious:
	 *  }
	 * 
	 * @param {*} ts 
	 * @param {*} options 
	 */
	iterator(ts, options) {
		throw new Error('NYI');
	}

	// return all blocks
	all() {
		throw new Error('NYI');
	}

	after(ts, options) {
		throw new Error('NYI');
	}

	before(ts, options) {
		throw new Error('NYI');
	}

	asInterval() {
		throw new Error('NYI');
	}

	toDuration() {
		throw new Error('NYI');
	}

	snapshot(timeZone) {
		let this$ = super.snapshot(timeZone);

		// TODO: no gell support for Arrays yet
		this$.events = this.events.map(e => e.snapshot ? e.snapshot(timeZone) : e);

		return this$;
	}

}

const model = {
	extends: [block.model],
	attributes: {
		createdTs: 'timestamp',
		updatedTs: 'timestamp'
	}
}

function materialize(schedule$={}, klass=Schedule) {
	const schedule_ = new klass();
	schedule_.set('start', schedule$.start);
	schedule_.set('end', schedule$.end);
	schedule_.set('createdTs', schedule$.createdTs);
	schedule_.set('updatedTs', schedule$.updatedTs);

	return schedule_;
}

module.exports = {
	Schedule,
	model,
	materialize
};