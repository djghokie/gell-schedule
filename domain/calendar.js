const assert = require('assert');
const _ = require('lodash');

const javascript = require('gell-domain/binding/javascript');

const {
	set,
	add,

	startOfMonth,
	endOfMonth,
} = require('date-fns');

const model = {
	attributes: {
		startTs: 'timestamp',
		endTs: 'timestamp'
	}
}

function materialize(calendar$) {
	return javascript.materialize(calendar$, model);
}

function isCalendar(calendar_) {
	assert(calendar_ && calendar_.snapshotPartial, `calendar argument must be a State`);

	const { startTs, endTs } = calendar_.snapshotPartial(['startTs', 'endTs']);

	assert(_.isNumber(startTs) && startTs > 0, `calendar must define startTs attribute`);
	assert(_.isNumber(endTs) && endTs > 0, `calendar must define endTs attribute`);

	assert(endTs > startTs, 'calendar startTs must be before endTs');
}

/**
 * WIP: placeholder for calendar domain
 * 	- this would replace (potentially) block abstraction
 * 	- remove ScheduleDate abstraction
 */

function day(dayString, timeZone) {
	assert(_.isString(dayString), `string representing day is required`);

	if (timeZone) throw new Error('NYI');

	// const startTs = parse(dayString);
	const startTs = set(new Date(dayString), { hours: 0, minutes: 0, seconds: 0, milliseconds: 0 }).getTime();
	const endTs = add(startTs, { hours: 24 }).getTime();  // NOTE: adding day doesnt seem to work

	return materialize({
		startTs,
		endTs,
	});
}

function week(date, timeZone) {
	const basis = new Date(date);

	if (timeZone) throw new Error('NYI');

	// const startTs = parse(dayString);
	const startTs = set(basis, { dayOfWeek: 0, hours: 0, minutes: 0, seconds: 0, milliseconds: 0 }).getTime();
	const endTs = add(startTs, { days: 7 }).getTime();

	return materialize({
		startTs,
		endTs,
	});
}

function month(date=Date.now(), timeZone) {
	const basis = new Date(date);

	if (timeZone) throw new Error('NYI');

	// const startTs = parse(dayString);
	const startTs = startOfMonth(basis).getTime();
	const endTs = endOfMonth(startTs).getTime();

	return materialize({
		startTs,
		endTs,
	});
}

module.exports = {
	model,
	materialize,

	isCalendar,

	day,
	week,
	month
}