const assert = require('assert');
const _ = require('lodash');

const { init } = require('gell/future');

const dispatcher = require('gell-session/dispatcher');
const user = require('gell-session/user');

const { State } = require('gell');
const plan = require('../event/plan');

module.exports = function* scheduleScenario(planner, deps) {
	assert(!_.isUndefined(planner), 'planner is required');
	assert(deps, 'deps is required');

	const [$dispatcher] = init(dispatcher({
		plan: plan.action,
	}));

	const [$user] = init(user(planner, deps.branch({ $dispatcher })));

	// WIP: this would keep scenario state
	let args = yield new State();

	const { parentId } = args || {};
	const planParams = {
		parentId
		// startTs: Date.now(),
		// duration: 1000,
	}

	const _plan = $user.next({ name: 'plan', params: planParams }).value;
	
	yield _plan;

	// yield _plan.then(request_ => {
	// 	return $user.next({ name: 'launch', params: { sessionId: request_.id} }).value;
	// }) 
}
