const assert = require('assert');

const every = require('../date/every');

/**
 * WIP: spitballing on a approach to scheduling repeating events
 * 	- have a generator that schedules in order (forward or reverse)
 * 		- could be a custom generator
 * 		- could use some some of schedule syntax (cron or other)
 * 		- could evision some common implementations
 * 			- hourly
 * 			- daily
 * 	- some other mechanism that inserts events into a Schedule abstraction
 * 		- is this a build event?
 * 	- what part of PS offer generation can be used/deprecated?
 * 		- offers-dynamic did something like this
 * 			- hard coded interval as SCHEDULE_INCREMENT
 * 	- 
 */
module.exports = function* scheduler(startTs=Date.now(), interval={hours: 1}, endTs) {
	const $every = every(interval, { start: startTs, yieldTimestamps: true });

	yield {
		start: $every.next().value
	}

	yield {
		start: $every.next().value
	}
}