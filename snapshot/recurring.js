import assert from 'node:assert';
import { v4 as uuid } from 'uuid';
import drain from 'gell/stream/drain.js';
import { array as arraySink } from 'gell/stream/sink.js';
import session from 'gell-session/domain/session.js';
import calendar from 'gell-calendar/domain/calendar.js';
import * as schedule from '../recurring/domain/schedule.js';
import scheduler from '../scheduler/daily.js';

/**
 * WIP: parameterize named query for retrieving recurring sessions
 * 
 * WIP: pass in domain object to materialize instances
 * 
 * @param {*} event 
 * @returns 
 */
export async function effect(event) {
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