const { fromDate } = require('./block');

const format = require('date-fns/format');

const { add } = require('date-fns');
const sub = require('date-fns/sub');
const utcToZonedTime = require('date-fns-tz/utcToZonedTime');

function fromTimestamp(ts, timeZone) {
	let zoned = utcToZonedTime(ts, timeZone);

	return fromDate(format(zoned, 'yyyy-MM-dd'), timeZone);
}

function fromScheduleDay(day, timeZone) {
	let zoned = utcToZonedTime(ts, timeZone);

	return fromDate(format(zoned, 'yyyy-MM-dd'), timeZone);
}

function yesterday(timeZone) {
	// think you want to convert to zoned time first
	let zoned = sub(utcToZonedTime(Date.now(), timeZone), { days: 1 });

	return fromDate(format(zoned, 'yyyy-MM-dd'), timeZone);
}

function today(timeZone) {
	return fromTimestamp(Date.now(), timeZone);
}

function tomorrow(timeZone) {
	// think you want to convert to zoned time first
	let zoned = add(utcToZonedTime(Date.now(), timeZone), { days: 1 });

	return fromDate(format(zoned, 'yyyy-MM-dd'), timeZone);
}

module.exports = {
	fromTimestamp,

	yesterday,
	today,
	tomorrow
}
