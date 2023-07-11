const add = require('date-fns/add');
const startOfYear = require('date-fns/startOfYear');
const startOfMonth = require('date-fns/startOfMonth');
const startOfDay = require('date-fns/startOfDay');
const startOfHour = require('date-fns/startOfHour');
const startOfMinute = require('date-fns/startOfMinute');
const startOfSecond = require('date-fns/startOfSecond');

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