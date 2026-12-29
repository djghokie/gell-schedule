import assert from 'node:assert';
import _ from 'lodash';

import standard from 'gell-calendar/standard.js';
import timePeriod from 'gell-calendar/domain/timeperiod.js';

const DAY = timePeriod.materialize(standard.day);
const WEEK = timePeriod.materialize(standard.week);
const MONTH = timePeriod.materialize(standard.month);
const YEAR = timePeriod.materialize(standard.year);

function isCalendar(calendar_) {
	assert(calendar_ && calendar_.snapshotPartial, `calendar argument must be a State`);

	const { startTs, endTs } = calendar_.snapshotPartial(['startTs', 'endTs']);

	assert(_.isNumber(startTs) && startTs > 0, `calendar must define startTs attribute`);
	assert(_.isNumber(endTs) && endTs > 0, `calendar must define endTs attribute`);

	assert(endTs > startTs, 'calendar startTs must be before endTs');
}

/**
 * @returns @deprecated - use application defined time periods
 */
function day(date=Date.now(), timeZone) {
	if (timeZone) throw new Error('NYI');

	return DAY.instance(date);
}

/**
 * @returns @deprecated - use application defined time periods
 */
function week(date, timeZone) {
	if (timeZone) throw new Error('NYI');

	return WEEK.instance(date);
}

/**
 * @returns @deprecated - use application defined time periods
 */
function month(date=Date.now(), timeZone) {
	if (timeZone) throw new Error('NYI');

	return MONTH.instance(date);
}

/**
 * @returns @deprecated - use application defined time periods
 */
function year(date=Date.now(), timeZone) {
	if (timeZone) throw new Error('NYI');

	return YEAR.instance(date);
}

export {
	isCalendar,

	day,
	week,
	month,
	year
}