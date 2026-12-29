import assert from 'node:assert';
import _ from 'lodash';

import * as plan from '../domain/plan.js';

export default async function* scheduleScenario(planner, parentId, deps) {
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
