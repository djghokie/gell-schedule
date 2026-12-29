/**
 * Factory functions for creating ScheduleDates
 */

const assert = require('assert');

const _ = require('lodash');

const { State } = require('gell');

const { fromZonedTime } = require('date-fns-tz/fromZonedTime');
const { toZonedTime } = require('date-fns-tz/toZonedTime');
const { format } = require('date-fns-tz/format');
const { getTimezoneOffset } = require('date-fns-tz/getTimezoneOffset');

/**
 * Abstracts a javascript Date for the purposes of scheduling
 * 
 * WIP
 * 	- add method to derive bsaed on date-fns factories (add, sub, etc)
 * 	- could add methods for adding ISO, locale attributes, etc
 */
class ScheduleDate extends State {

	constructor(ts) {
		super();

		this.set('ts', ts || Date.now());
	}

	get ts() {
		return this.get('ts');
	}

	/**
	 * WIP
	 * 	- this would create a new ScheduleDate derived from this ScheduleDate
	 * 	- i dont think this makes any sense
	 * 	- most likely this will change to something that uses date-fns helpers
	 * 
	 * @param {*} f 
	 * @returns 
	 */
	factory(f) {
		let getDate = timeZone => {
			let { ts } = this;

			if (timeZone) {
				let zoned = toZonedTime(ts, timeZone);
				return new ScheduleDate(zoned.getTime());
			}

			return new ScheduleDate(ts);
		};

		return f ? timeZone => f(getDate(timeZone)) : getDate;
	}

	/**
	 * Creates a derived attribute that is time zone aware; that is, if this State is snapshot from
	 * the perspective of a time zone, the attribute will reflect the time zone offset
	 * 
	 * Optional function argument receives the time zone offset Date
	 * 
	 * IMPORTANT: the time zone offset is from UTC time (i.e. America/Phoenix will always be 7
	 * hours, etc)
	 * 
	 * @param {*} name 
	 * @param {*} f 
	 * @returns 
	 */
	derive(name, f) {
		assert(name);

		let getDate = timeZone => {
			let { ts } = this;

			return timeZone ? toZonedTime(ts, timeZone) : new Date(ts);
		};

		let derived = f ? timeZone => f(getDate(timeZone)) : getDate;

		this.set(name, derived);

		return derived;
	}

	/**
	 * 
	 * Creates a date formatted attribute that is time zone aware; that is, if this State is
	 * snapshot from the perspective of a time zone, the formatted value will reflect the time zone
	 * offset
	 * 
	 * IMPORTANT: the time zone offset is from UTC time (i.e. America/Phoenix will always be 7
	 * hours, etc)
	 * 
	 * @param {*} name 
	 * @param {*} formatSpec 
	 * @returns 
	 */
	deriveFormatted(name, formatSpec) {
		assert(_.isString(name));
		assert(_.isString(formatSpec));

		return this.derive(name, d => format(d, formatSpec));
	}

	/**
	 * Snapshots this ScheduleDate, optionally from the perspective of the supplied time zone
	 * 
	 * - does NOT offset the underlying timestamp
	 * - derived attributes defined using derive() are offset according to the time zone (relative to UTC)
	 * 
	 * @param {*} timeZone 
	 * @returns 
	 */
	snapshot(timeZone) {
		// supports a default "timeZone" attribute as part of State
		const tzVal = timeZone || this.get('timeZone');
		
		if (tzVal && !isNaN(getTimezoneOffset(timeZone))) var tz = tzVal;
		
		// TODO: could add timeZone, offset, GMT, etc attributes

		return super.snapshot(tz);
	}

}

function fromString(formattedDate, timeZone) {
	assert(_.isString(formattedDate));

	let date = fromZonedTime(formattedDate, timeZone);

	return new ScheduleDate(date.getTime());
}

module.exports = {
	ScheduleDate,
	fromString
}