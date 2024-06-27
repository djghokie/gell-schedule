const assert = require('assert');
const _ = require('lodash');

const javascript = require('gell-domain/binding/javascript');

const {
	startOfDay,
	endOfDay,

	startOfWeek,
	endOfWeek,

	startOfMonth,
	endOfMonth,

	startOfYear,
	endOfYear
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

function day(date=Date.now(), timeZone) {
	const basis = new Date(date);

	if (timeZone) throw new Error('NYI');

	// const startTs = parse(dayString);
	const startTs = startOfDay(basis).getTime();
	const endTs = endOfDay(startTs).getTime();

	return materialize({
		startTs,
		endTs,
	});
}

function week(date, timeZone) {
	const basis = new Date(date);

	if (timeZone) throw new Error('NYI');

	// const startTs = parse(dayString);
	const startTs = startOfWeek(basis).getTime();
	const endTs = endOfWeek(startTs).getTime();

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

function year(date=Date.now(), timeZone) {
	const basis = new Date(date);

	if (timeZone) throw new Error('NYI');

	// const startTs = parse(dayString);
	const startTs = startOfYear(basis).getTime();
	const endTs = endOfYear(startTs).getTime();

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
	month,
	year
}