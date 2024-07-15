const assert = require('assert');
const _ = require('lodash');

const { init } = require('gell/future');

const dispatcher = require('gell-session/dispatcher');
const user = require('gell-session/user');

const plan = require('../domain/plan');

module.exports = async function* scheduleScenario(planner, parentId, deps) {
	assert(!_.isUndefined(planner), 'planner is required');
	assert(deps, 'deps is required');

	const [$dispatcher] = init(dispatcher({
		plan: plan.action,
	}));

	const [$user] = init(user(planner, deps.branch({ $dispatcher })));

	const { store } = deps.resolve('store');

	const plan_ = plan.materialize({
		type: 'PLAN',
		parentId,
		initiatorId: planner.id
	});

	await store.save(plan_);

	yield plan_;
}
