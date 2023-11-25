/**
 * gell representaion of a time block
 */

const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');

const { ScheduleDate } = require('./date');

const { add } = require('date-fns');
const zonedTimeToUtc = require('date-fns-tz/zonedTimeToUtc');
const utcToZonedTime = require('date-fns-tz/utcToZonedTime');
const format = require('date-fns-tz/format');

/**
 * WIP
 * 	- ...
 */
class TimeBlock extends State {

	/**
	 * WIP
	 * 	- right now this only takes in timestamps, but should it take Dates/Strings?
	 * 		- anything date-fns uses
	 * 
	 * @param {*} start 
	 * @param {*} end 
	 */
	constructor(start, end) {
		assert(_.isNumber(start));
		assert(_.isNumber(end));
		assert(start < end);

		super();

		this.set('start', new ScheduleDate(start));
		this.set('end', new ScheduleDate(end));
	}

	get start() {
		return this.get('start').ts;
	}

	get end() {
		return this.get('end').ts;
	}

	/**
	 * Defines a new Date based attribute derived from a timestamp attribute; attribute value will
	 * be time zone aware when snapshot; optional function can be used to derive an attribute value
	 * based on the time zone aware Date
	 * 
	 * WIP
	 * 	- makes sense?  derived attribute is modified by the timezone offset
	 * 	- this only makes sense if the block was created with UTC timestamps
	 * 
	 * @param {*} name 
	 * @param {*} tsAttribute 
	 * @param {*} f 
	 */
	dateAttribute(name, tsAttribute, f) {
		assert(_.isString(name));
		assert(_.isString(tsAttribute));

		let attr = this.get(tsAttribute);

		assert(attr);

		return attr.derive(name, f);
	}
	
	formattedDateAttribute(name, tsAttribute, formatSpec) {
		assert(_.isString(formatSpec));

		this.dateAttribute(name, tsAttribute, date => format(date, formatSpec));
	}

	deriveZonedAttribute(name, tsAttribute) {
		return this.set(name, timeZone => {
			let ts = this.get(tsAttribute);
	
			return timeZone ? utcToZonedTime(ts, timeZone) : new Date(ts);
		});
	}

	/**
	 * WIP
	 * 	- bit of an overlap here with ScheduleDate functions above
	 * 		- original implementation envisioned an attribute encapsulting ts
	 * 		- attributes would be added to ScheduleDate
	 * 		- nothing existed for ts (as opposed to ScheduleDate) attributes
	 * 
	 * WIP
	 * 	- this is problematic if you snapshot from a perspective other than a valid time zone
	 * 
	 * @param {*} name 
	 * @param {*} tsAttribute 
	 * @param {*} spec 
	 * @returns 
	 */
	deriveFormattedAttribute(name, tsAttribute, spec) {
		return this.set(name, timeZone => {
			let ts = this.get(tsAttribute);
	
			let zoned = timeZone ? utcToZonedTime(ts, timeZone) : new Date(ts);

			return format(zoned, spec);
		});
	}

}

const model = {
	class: TimeBlock,
	attributes: {
		start: 'timestamp',
		end: 'timestamp'
	}
}

/**
 * NOTES
 * 	- when scheduling based on user input, you have three time zones to be concerned with
 * 		- browser
 * 		- server (system)
 * 		- schedule
 * 	- four time zones when you consider UTC
 * 
 * WIP
 * 	- should original dateString and time zone be stored with TimeBlock?
 * 	- this should be in day module
 */
function fromDate(dateString, timeZone) {
	assert(_.isString(dateString));
	assert(_.isString(timeZone));

	let utcStart = zonedTimeToUtc(dateString, timeZone);
	// NOTE: don't use endOfDay here, it is time zone specific
	let utcEnd = add(utcStart, { days: 1 });

	// block.set('date', dateString);
	// block.set('timeZone', timeZone);

	return new TimeBlock(utcStart.getTime(), utcEnd.getTime());
}

function fromDuration(ts, duration) {
	assert(_.isNumber(ts));
	assert(duration);

	let end = add(ts, duration);

	return new TimeBlock(ts, end.getTime());
}

module.exports = {
	TimeBlock,
	model,
	fromDate,
	fromDuration
}

/**
 * WIP
 * 	- all other schedule representations would be based off of this
 * 	- may not be any other classes
 * 	- "factory" functions for other schedule representations
 * 		- timeline
 * 		- schedule
 * 	- projections
 * 		- iCal
 * 		- Google Calendar
 * 		- Dynamodb
 */