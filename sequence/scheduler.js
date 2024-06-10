const assert = require('assert');
const _ = require('lodash');

const schedule = require('node-schedule');

const { State } = require('gell');
const delegatingSink = require('gell/stream/delegate');
const drain = require('gell/stream/drain');

const { format } = require('date-fns');

const DEFAULT_OPTIONS = {
	syncSchedule: { second: 0 },
	syncDuration: 1000 * 60 * 60 * 24  // next days worth of triggers
}

/**
 * gell-runtime sequence that schedules events through node-schedule based on an ingress stream.
 * Intended for runtimes that trigger future events such as timeouts, jobs, etc.  Ingress would
 * typically be a message queue
 * 
 * WIP: currently triggers function is optional
 */
module.exports = function* scheduler(triggersF, deps, options={}) {
	assert(deps.find('logger', true), 'must define logger dependency');
	assert(deps.find('$dispatcher', true), 'must define $dispatcher dependency');

	const logger = deps.resolveSingle('logger');

	const mergedOptions = _.defaults(options, DEFAULT_OPTIONS);

	const s = new State();
	s.set('options', mergedOptions);
	const jobs = {}

	function clearJob(id) {
		const job = jobs[id];
		if (job) {
			job.removeAllListeners();

			delete jobs[id];
		}
		else logger.warn(`no job (id=${id})`);
	}

	function doSchedule(trigger) {
		assert(trigger, "trigger is required");

		const { id, startTs, delayTime, event } = trigger;
		assert(_.isString(id), 'trigger id is required');
		assert(_.isNumber(startTs) || _.isNumber(delayTime), 'one of "startTs" or "delayTime" is required');
		assert(_.isPlainObject(event), 'event is required');

		const triggerTs = startTs || Date.now() + delayTime;

		let job = jobs[id];

		if (job) {
			/**
			 * NOTE: if rescheduling job, changes to event will not be recognized
			 * 	- may want to cancel then re-schedule
			 */

			logger.info(`rescheduling trigger (id=${id}) for (ts=${triggerTs})`);

			job.reschedule(triggerTs);

			return;
		}

		logger.info(`scheduling (ts=${triggerTs}) trigger (id=${id})`);

		/**
	 	 * WIP: how does this translate to standard event structure
	 	 * 	- source?
		 */
		job = schedule.scheduleJob(triggerTs, z => {
			logger.info(`dispatching event from trigger (id=${id})`);

			const { $dispatcher } = deps.resolve('$dispatcher');

			const dispatchEvent = {
				source: trigger,
				params: event.params,
				deps,
			}

			/**
			 * WIP: dispatcher yields errors instead of rejections; this should be fixed in later
			 * versions
			 */
			const ret = $dispatcher.next({ name: event.name, event: dispatchEvent }).value;
			if (_.isError(ret)) throw ret;
			return ret;
		});

		if (job) {
			jobs[id] = job;
	
			job.on('run', e => {
				// WIP: probably only need this for recurring events
			})

			job.on('scheduled', e => {
				// WIP: probably dont need this
			})

			// WIP: remove from map, except for recurring and canceling individual instance
			job.on('canceled', e => clearJob(id));
			job.on('success', e => clearJob(id));

			job.on('error', e => {
				logger.log({ code: "7000", level: 'error', message: e });

				clearJob(id);
			})
		}
	}

	function doCancel(id) {
		const job = jobs[id];
		assert(job, `job (id=${id}) not found`);

		job.cancel();
	}

	function handleIngress(trigger) {
		const { id, action } = trigger || {};

		/**
		 * WIP: could make id not required but event would not be cancelable
		 * 	- that might be desirable
		 */
		assert(_.isString(id), `trigger id is required`);
		assert(_.isString(action), `action (schedule action) is required`);

		if (action.localeCompare('schedule', undefined, { sensitivity: 'accent' })  === 0) {
			doSchedule(trigger);
		} else if (action.localeCompare('cancel', undefined, { sensitivity: 'accent' })  === 0) {
			doCancel(id);
		} else {
			// WIP: do nothing or throw error?
			logger.warn(`no ingress action (name=${action})`);
		}
	}

	/**
	 * Synchronize persisted triggers within time range with internal schedule
	 * 
	 * NOTES
	 * 	- startTs is optional and defaults to now
	 */
	async function synchronize(startTs) {
		try {
			const defaultedStartTs = startTs || Date.now();
			const endTs = defaultedStartTs + mergedOptions.syncDuration;

			const startFormatted = format(defaultedStartTs, 'Pp');
			const endFormatted = format(endTs, "Pp");
	
			logger.info(`synchronizing persisted triggers (start=${startFormatted}, end=${endFormatted})`);
	
			const $events = triggersF(endTs, defaultedStartTs);
	
			// await to force exception instead of rejection
			return await drain($events, delegatingSink(doSchedule));
		} catch (e) {
			logger.error('error synchronizing with persisted triggers');
			logger.error(e);
		}
	}

	if (_.isFunction(triggersF)) {
		synchronize();

		/**
		 * WIP: periodic synchronization can likely cause race conditions
		 * 	- synchronization happens on a schedule
		 * 	- schedule can line up with previously scheduled trigger times
		 * 	- trigger with same id can get re-scheduled before the previously scheduled one completes
		 * 	- possible solutions
		 * 		- only synchronize future triggers (not ones that could be executing now)
		 * 		- remove this feature
		 * 			- is it really needed?
		 * 			- i think its just a fail safe mechanism if ingress were to fail
		 */
		schedule.scheduleJob(mergedOptions.syncSchedule, z => {
			return synchronize(Date.now())
		})
	}

	try {
		let args = yield s;

		while (true) {
			try {
				handleIngress(args);
			} catch (e) {
				logger.error(e);
			}
	
			args = yield;
		}
	} finally {
		return schedule.gracefulShutdown();
	}
}
