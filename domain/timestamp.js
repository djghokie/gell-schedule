const { format } = require('date-fns/format');
const { formatInTimeZone } = require('date-fns-tz/formatInTimeZone');

const FORMAT_FULL = 'Pp';
const FORMAT_DATE = 'yyyy-MM-dd';

function formatted(tsAttribute='ts', tzAttribute='timeZone', spec=FORMAT_FULL) {
	return function(actor) {
		const {
			[tsAttribute]: ts$=Date.now(),
			[tzAttribute]: timeZone$
		} = this.snapshotPartial([tsAttribute, tzAttribute], actor);

		if (timeZone$) return formatInTimeZone(ts$, timeZone$, spec);

		return format(ts$, spec);
	}
}

function formattedDate(tsAttribute='ts', tzAttribute='timeZone') {
	return formatted(tsAttribute, tzAttribute, FORMAT_DATE);
}

module.exports = {
	formatted,
	formattedDate
}
