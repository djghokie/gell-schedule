const _ = require('lodash');

const { stepUp } = require('./util');

const add = require('date-fns/add');
const isAfter = require('date-fns/isAfter');

const DEFAULTS = {
	start: new Date(),
	end: undefined,
	increment: { hours: 1 },
	snapTo: true,
	yieldTimestamps: false,
	f: d => d
}

/**
 * Continuously yield consecutive Dates by increment
 * 
 * WIP: don't think this works right in certain scenarions based on time zones
 * 
 * WIP: this doesn't do exactly what I want because step up doesn't round up to the next increment
 * 	- can fix later
 * 
 * @param {*} increment 
 * @param {*} options 
 * @returns 
 */
module.exports = function* every(increment={ hours: 1 }, options={}) {
	const mergedOptions = _.defaults(options, DEFAULTS);

	const { start, end, snapTo, f } = mergedOptions;

	let lastDate = _.isNumber(start) ? new Date(start) : start;
	let last = snapTo ? stepUp(lastDate, increment) : lastDate;

	while (true) {
		if (end && isAfter(last, end)) return;

		const next = add(last, increment);

		if (end && isAfter(next, end)) return f(mergedOptions.yieldTimestamps ? last.getTime() : last);

		yield f(mergedOptions.yieldTimestamps ? last.getTime() : last);

		last = next;
	}
}
