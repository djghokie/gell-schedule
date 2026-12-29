/**
 * Models a Schedule query
 */

const assert = require('assert');
const _ = require('lodash');

const { ScheduleDate, fromString } = require('./date');

const { set } = require('date-fns/set');

/**
 * WIP: this should use gell-calendar timestamp definitions
 * 
 * @param {*} ts 
 * @param {*} normalizeIncrement 
 * @returns 
 */
function fromTimestamp(ts, normalizeIncrement=5) {
	let param = ts || Date.now();

	assert(_.isNumber(param));

	/**
	 * NOTE: performs date normalization, which was previously done in date-util; may not really be
	 * necessary
	 */
	let asDate = new Date(param);
	let minutes = asDate.getMinutes();
	if (normalizeIncrement > 0 && minutes > 0)
			minutes = Math.ceil(minutes / normalizeIncrement) * normalizeIncrement;
	let normalized = set(asDate, { minutes, seconds: 0, milliseconds: 0 });

	let query = new ScheduleDate(normalized.getTime());

	query.set('searchParameter', param);
	query.deriveFormatted('time', 'yyyy-MM-dd HH:mm');
	query.deriveFormatted('day', 'yyyy-MM-dd');
	query.deriveFormatted('week', 'yyyy-w');
	query.deriveFormatted('month', 'yyyy-MM');
	query.deriveFormatted('year', 'yyyy');

	return query;
}

function materialize(query) {
	const { ts, date } = query;

	if (date) {
		assert(!ts, 'specifiying both "date" and "ts" arguments is not supported');

		return fromString(date);
	} else {
		assert(ts);

		return fromTimestamp(ts);
	}
}

module.exports = {
	fromTimestamp,
	materialize
}
