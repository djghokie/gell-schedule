const { fromDate } = require('./block');

const { format } = require('date-fns/format');

const { add } = require('date-fns');
const { sub } = require('date-fns/sub');
const { toZonedTime } = require('date-fns-tz/toZonedTime');

function fromTimestamp(ts, timeZone) {
	let zoned = toZonedTime(ts, timeZone);

	return fromDate(format(zoned, 'yyyy-MM-dd'), timeZone);
}

function yesterday(timeZone) {
	// think you want to convert to zoned time first
	let zoned = sub(toZonedTime(Date.now(), timeZone), { days: 1 });

	return fromDate(format(zoned, 'yyyy-MM-dd'), timeZone);
}

function today(timeZone) {
	return fromTimestamp(Date.now(), timeZone);
}

function tomorrow(timeZone) {
	// think you want to convert to zoned time first
	let zoned = add(toZonedTime(Date.now(), timeZone), { days: 1 });

	return fromDate(format(zoned, 'yyyy-MM-dd'), timeZone);
}

/**
 * WIP: all of these functions should use calendar domain going forward
 */
module.exports = {
	fromTimestamp,

	yesterday,
	today,
	tomorrow
}
