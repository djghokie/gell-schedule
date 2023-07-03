const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');
const { init } = require('gell/future');

const dispatcher = require('./dispatcher');

const plan = require('../event/plan');
const schedule = require('../event/schedule');
const invite = require('../event/invite');

/**
 * Dispatch action events from a specific user
 * 
 * Calls to next() require
 * 	- name: which action is being invoked?
 * 	- params: action parameters
 */
function* user(userId, deps) {
	assert(_.isString(userId), 'userId is required');
	assert(deps, 'deps is required');

	const catalog = {
		plan: plan.action,
		schedule: schedule.action,
		invite: invite.action
	}

	const [$dispatcher] = init(dispatcher(catalog));
	const userDeps = deps.branch({ $dispatcher });

	let args = yield new State();

	async function dispatch(name, event) {
		const { logger, $dispatcher } = await userDeps.resolve('logger', '$dispatcher');

		logger.info(`dispatching action (name=${name})`);

		const ret = $dispatcher.next({ name, event }).value;

		if (_.isError(ret)) throw ret;

		return ret;
	}

	while (true) {
		const { name, params={} } = args || {};

		assert(name, 'action name is required');

		const event = {
			userId,
			deps,
			source: {
				params
			}
		}

		args = yield dispatch(name, event);
	}
}

module.exports = user;