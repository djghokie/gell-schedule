const assert = require('assert');
const _ = require('lodash');

const plan = require('../domain/plan');

module.exports = async function* scheduleScenario(planner, parentId, deps) {
	assert(!_.isUndefined(planner), 'planner is required');
	assert(deps, 'deps is required');

	const { store } = deps.resolve('store');

	const plan_ = plan.materialize({
		type: 'PLAN',
		parentId,
		initiatorId: planner.id
	});

	await store.save(plan_);

	yield plan_;
}
