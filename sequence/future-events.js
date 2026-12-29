const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');

const { isFuture } = require('date-fns/isFuture');

const DEFAULTS = {
	startAttribute: 'startTs',
	activeAttribute: 'isActive'
}

/**
 * Schedules future event triggering using node-schedule library
 * 
 * See https://www.npmjs.com/package/node-schedule for more
 * 
 * Scheduling events
 * 	- pass event to next()
 * 	- calls to next() return [trigger_, job]
 * 		- trigger_ maintains trigger State
 * 		- job is the node-schedule job
 * 
 * Handling job errors
 * 	- add event handlers to returned job (see node-schedule docs for more)
 * 
 * WIP: trying to keep this non-async
 * 
 * TODO:
 * 	- make node-schedule a peer dependency
 * 
 * @param {*} deps 
 * @param {*} options 
 */
function* futureEvents(schedule, deps, options={}) {
	assert(schedule, 'schedule (node-schedule instance) is required');
	assert(deps, 'deps is required');

	const mergedOptions = _.defaults(options, DEFAULTS);

	const containerState = new State();
	containerState.set('options', mergedOptions);

	let args = yield containerState;

	function doSchedule(event_) {
		const trigger_ = new State();
		let job;

		try {
			assert(event_, 'must pass event State as argument');

			const id = event_.get('id');
			assert(id, 'event id is required');

			const { startAttribute } = mergedOptions;
			const startTs = event_.get(startAttribute);
			assert(_.isNumber(startTs), `start attribute (name=${startAttribute}) did not snapshot as a number`);
			const startDate = new Date(startTs);
			assert(isFuture(startDate), `start attribute (value=${startTs}) is not in the future`);

			job = schedule.scheduleJob(startTs, async z => {
				const { name, params } = event_.snapshotPartial(['name', 'params']);
				assert(_.isString(name), 'name is required');
	
				const { $dispatcher } = await deps.resolve('$dispatcher');

				const event = {
					deps,
					source: { params }
				}

				return $dispatcher.next({ name, event }).value;
			});

			trigger_.set('ts', startTs);
			trigger_.set('status', 'SCHEDULED');
		} catch (e) {
			trigger_.set('status', 'ERROR');
			trigger_.set('error', e.message);
		}

		return [trigger_, job];
	}

	while (true) args = yield doSchedule(args);
}

module.exports = futureEvents;