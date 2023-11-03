/**
 * WIP: start to put together utilities for working with time periods
 */

/**
 * Stream time periods between dates, or indefinitely
 * 
 * WIP
 * 	- idea here is that this would fit into the streaming concepts
 * 
 * WIP: support more robust time period definitions
 * 	- currently def is just a function
 * 		- returns a formatted time period
 * 		- from date or ts
 * 
 * @param {*} def 
 * @param {*} start 
 * @param {*} end 
 */
exports.stream = function*(def, start=Date.now(), end) {
	let current = start;

	/**
	 * WIP: this isn't right, i just need to bail on this due to time
	 */
	while (true) {
		yield current;
	}
}
