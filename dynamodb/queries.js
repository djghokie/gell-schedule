const assert = require('assert');
const _ = require('lodash');

const TABLE = 'dynamodb.table.session';

/**
 * Query for non CANCELED, non-recurring scheduled sessions for a given resource
 */
exports['scheduled.resource'] = ({ resourceId, startTs, endTs }) => {
	assert(_.isString(resourceId), `resourceId is required`);
	assert(_.isNumber(startTs) && startTs > 0, `startTs is required`);

	const q = {
		table: TABLE,
		hash: resourceId,
		options: {
			index: 'schedule_resource',
			filters: [{
				attr: 'recurringEndDate',
				exists: false,
			}, {
				attr: 'status',
				ne: 'CANCELED'
			}]
		}
	}

	if (endTs) q.options.between = [startTs, endTs];
	else q.options.gt = startTs;

	return q;
}
