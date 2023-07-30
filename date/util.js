const {
	add,
	startOfYear,
	startOfMonth,
	startOfDay,
	startOfHour,
	startOfMinute,
	startOfSecond,
} = require('date-fns');

/**
 * WIP: doesn't work exactly right
 * 	- not rounding up quite like intended
 * 
 * @param {*} from 
 * @param {*} duration 
 * @returns 
 */
function stepUp(from, duration) {
	const { year, month, days, hours, minutes, seconds } = duration;

	let d = from;

	if (year) d = startOfYear(d);
	else if (month) d = startOfMonth(d);
	else if (days) d = startOfDay(d);
	else if (hours) d = startOfHour(d);
	else if (minutes) d = startOfMinute(d);
	else if (seconds) d = startOfSecond(d);

	return add(d, duration);
}

module.exports = {
	stepUp
}