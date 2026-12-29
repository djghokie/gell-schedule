import { fromDate } from './block.js';

import { format } from 'date-fns/format';

import { add } from 'date-fns';
import { sub } from 'date-fns/sub';
import { toZonedTime } from 'date-fns-tz/toZonedTime';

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
export {
	fromTimestamp,

	yesterday,
	today,
	tomorrow
}
