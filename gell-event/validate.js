const assert = require('assert');
const _ = require('lodash');

function validateEvent(event) {
	assert(event, 'event is required');

	const { deps } = event;
	assert(deps, 'deps is required');
}

function validateAction(event, ...requiredParameters) {
	validateEvent(event);

	const values = [];
	requiredParameters.forEach(p => {
		const val = _.get(event, `source.params.${p}`);

		assert(!_.isUndefined(val), `parameter "${p}" is required`);

		values.push({ [p]: val });
	});

	return { deps, ...event.source.params };
}

module.exports = {
	validateEvent,
	validateAction
}
