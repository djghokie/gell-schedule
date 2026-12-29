import assert from 'node:assert';
import _ from 'lodash';

import { day as DAY, week as WEEK, month as MONTH, year as YEAR } from 'gell-calendar/standard';
import { TimePeriods } from 'gell-calendar/domain/timeperiods';

const timePeriods = new TimePeriods(DAY, WEEK, MONTH, YEAR);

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

	return timePeriods.instance(DAY.id, date);
}

/**
 * @returns @deprecated - use application defined time periods
 */
function week(date, timeZone) {
	if (timeZone) throw new Error('NYI');

	return timePeriods.instance(WEEK.id, date);
}

/**
 * @returns @deprecated - use application defined time periods
 */
function month(date=Date.now(), timeZone) {
	if (timeZone) throw new Error('NYI');

	return timePeriods.instance(MONTH.id, date);
}

/**
 * @returns @deprecated - use application defined time periods
 */
function year(date=Date.now(), timeZone) {
	if (timeZone) throw new Error('NYI');

	return timePeriods.instance(YEAR.id, date);
}

export {
	isCalendar,

	day,
	week,
	month,
	year
}