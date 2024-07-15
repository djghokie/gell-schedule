const assert = require('assert');
const { v4: uuid } = require('uuid');
const drain = require('gell/stream/drain');
const { array: arraySink } = require('gell/stream/sink');
const validate = require('gell-session/validate');
const session = require('gell-session/domain/session');
const calendar = require('gell-calendar/domain/calendar');
const schedule = require('gell-schedule/recurring/domain/schedule');
const scheduler = require('gell-schedule/scheduler/daily');

/**
 * WIP: parameterize named query for retrieving recurring sessions
 * 
 * WIP: pass in domain object to materialize instances
 * 
 * @param {*} event 
 * @returns 
 */
exports.effect = async function(event) {
	validate.basic(event);

	const { deps, params={} } = event;

	const { resourceId, startTs, endTs } = params;
	assert(resourceId, `resourceId is required`);
	assert(startTs, `startTs is required`);
	assert(endTs, `endTs is required`);

	const { logger, sessionStore } = deps.resolve('logger', 'sessionStore');

	logger.info(`fetching recurring scheduled sessions`);

	const recurring$ = await sessionStore.drain('scheduled.recurring', { resourceId, startTs, endTs });

	/**
	 * WIP: account for bug in gell-aws-dynamodb
	 * 	- all recurring events are returned for resource
	 * 	- filter out those events that dont apply
	 */
	// const inRange$ = recurring$.filter(r => r.startTs < endTs);
	const inRange$ = recurring$;

	const calendar_ = calendar.materialize({
		startTs,
		endTs
	});

	const generated = await Promise.all(inRange$.map(async e$ => {
		logger.debug(`generating recurring events (${e$.recurringDays})`);

		// const event_ = invitation.materialize(e$);
		const event_ = session.materialize(e$);
		event_.set('id', z => uuid());  // WIP: this could be a derived id instead
		event_.set('recurringId', e$.id);
		event_.set('isInstance', true);
		event_.set('status', 'GENERATED');

		const schedule_ = schedule.materialize({
			basis: e$.recurringStartTs,
			duration: e$.duration,
		});
		schedule_.set('recurringDays', e$.recurringDays);
		schedule_.set('recurringEndDate', e$.recurringEndDate);
		
		const schedulerOptions = {
			projection_: event_
		}
		
		const $scheduler = scheduler(schedule_, calendar_, schedulerOptions);
		
		const events = [];
		await drain($scheduler, arraySink(events));

		logger.debug(`generated recurring events (count=${events.length})`);

		// filter out canceled instances
		const { canceled=[] } = e$;
		return events.filter(instance$ => {
			return !canceled.find(ts => instance$.startTs === ts);
		});
	}))

	return [].concat(...generated);
}