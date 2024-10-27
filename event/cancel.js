const assert = require('assert');

const validate = require('gell-session/validate');



async function doCancel(sessionId, reason, deps) {
	assert(sessionId, 'sessionId is required');
	assert(deps, 'deps is required');

	const { logger, sessionStore } = await deps.resolve('logger', 'sessionStore');

	// const plan$ = await sessionStore.lookup({ id: sessionId, type: 'SCHEDULED' });
	const sessions$ = await sessionStore.conference({ conferenceId: sessionId });

	const plan$ = sessions$.find(s$ => s$.type === 'REQUEST' || s$.type === 'SCHEDULED');
	assert(plan$, `scheduled session (id=${sessionId}) not found`);

	const assignment$ = sessions$.find(s$ => s$.type === 'TUTOR');
	// if (assignment$)
	// 	assert(assignment$.status === 'ASSIGNED', `can't cancel with existing assignment (status=${assignment$.status})`);
	
	const invitations$ = sessions$.filter(s$ => s$.type === 'INVITATION' && !s$.endedTs);
	await Promise.all(invitations$.map(s$ => cancelSession(s$, deps)));

	const plan_ = model.materialize(plan$);

	/**
	 * WIP: cancel effect doesnt currently end the plan
	await cancel.effect({
		target_: plan_,
		source: {},
		deps
	});
	 */

	// WIP: this should happen in cancel
	const endedTs = Date.now();
	plan_.set('endedTs', endedTs);
	plan_.set('status', 'CANCELED');

	/**
	 * WIP: these all need to be in a transaction
	 */

	const updates_ = new State();
	updates_.set('id', plan$.id, 'key');
	updates_.set('type', plan$.type, 'key');
	updates_.set('status', 'CANCELED', 'put');
	updates_.set('reason', reason, 'put');
	updates_.set('updatedTs', endedTs, 'put');
	updates_.set('endedTs', endedTs, 'put');
	updates_.set('activeTs', true, 'delete');

	await sessionStore.update(updates_);

	await end.effect({
		params: { sessionId: plan$.id },
		deps
	});

	if (plan$.type === 'SCHEDULED') await cancelSessionLaunch(plan_, deps);

	return plan_;
}

/**
 * WIP: this should be reconciled with conference snapshot logic
 * 
 * @param {*} recurringId 
 * @param {*} deps 
 * @returns 
 */
async function loadSession(recurringId, deps) {
	const sessionStore = deps.resolveSingle('sessionStore');

	const sessions$ = await sessionStore.conference({ conferenceId: recurringId });
	const event$ = sessions$.find(s$ => s$.type === 'SCHEDULED');
	const tutor$ = sessions$.find(s$ => s$.role === 'TUTOR');
	const student$ = sessions$.find(s$ => s$.role === 'STUDENT');

	const session_ = await sessionLookup.effect({
		params: { id: recurringId, type: 'SCHEDULED' },
		context: { domain: scheduled },
		deps
	});

session_.invitations$ = [tutor$, student$];

	// WIP: logic below should be handled by snapshot effect

	if (tutor$) {
		var actor = 'tutor';
		// session_.set('id', uuid(), actor);
		// session_.set('role', 'TUTOR', 'tutor');
		session_.set('type', tutor$.type, actor);
		// session_.set('status', tutor$.status, actor);
		session_.set('status', 'INVITED', actor);
		// session_.set('initiatedTs', Date.now(), actor);
		// session_.set('conferenceId', reflectParent('conferenceId'), actor);
		// session_.set('parentId', reflectParent('id'), actor);
		// session_.set('context', reflectParent('context'), actor);
		// session_.set('resource', resource_, actor);
		// session_.set('resourceId', z => resource_.get('id'), actor);
		session_.set('userId', tutor$.id, actor);
		session_.set('userName', tutor$.userName, actor);
	}

	if (student$) {
		var actor = 'student';
		session_.set('type', student$.type, actor);
		session_.set('role', 'STUDENT', 'student');
		session_.set('status', 'INVITED', actor);
		session_.set('userId', student$.id, actor);
		session_.set('userName', student$.userName, actor);
	}

	return session_;
}

/**
 * WIP: this should probably use a fully materialized session
 * 
 * @param {*} sessionId 
 * @param {*} ts 
 * @param {*} $txn 
 * @param {*} deps 
 */
async function cancelInstance(sessionId, ts, $txn, deps) {
	const { logger, sessionStore } = deps.resolve('logger', 'sessionStore');

	const sessions$ = await sessionStore.conference({ conferenceId: sessionId });
	const session$ = sessions$.filter(s$ => s$.type === 'SCHEDULED');
	const invitations$ = sessions$.filter(s$ => s$.type === 'INVITATION');

	logger.info(`canceling recurring session (id=${sessionId}) instance (ts=${ts})`);

	const key = { type: 'SCHEDULED', id: sessionId }
	$txn.next({ name: 'recurring.cancel.instance', key, canceled: (session$.canceled || []).concat([ts]) });

	invitations$.forEach(s$ => {
		const key = { type: s$.type, id: s$.id }
		$txn.next({ name: 'recurring.cancel.instance', key, canceled: (s$.canceled || []).concat([ts]) });
	});
}

/**
 * Cancels all future recurring sessions by changing the recurringEndDate
 * 
 * WIP: this should probably use a fully materialized session
 * 
 * @param {*} sessionId 
 * @param {*} ts 
 * @param {*} $txn 
 * @param {*} deps 
 */
async function cancelFuture(sessionId, ts, $txn, deps) {
	const sessionStore = deps.resolveSingle('sessionStore');

	const sessions$ = await sessionStore.conference({ conferenceId: sessionId });
	const session$ = sessions$.filter(s$ => s$.type === 'SCHEDULED');
	const invitations$ = sessions$.filter(s$ => s$.type === 'INVITATION');

	if (ts) {
		const endDate = format(sub(ts, { days: 1 }), 'MM/dd/yyyy');

		const key = { type: 'SCHEDULED', id: sessionId }
		$txn.next({ name: 'recurring.endDate', key, endDate });
	
		invitations$.forEach(s$ => {
			const key = { type: s$.type, id: s$.id }
			$txn.next({ name: 'recurring.endDate', key, endDate });
		});
	}
}

/**
 * WIP: logic to cancel a generated instance
 * 	- could pass in recurringId and startTs
 * 		- should probably require these
 * 		- cancel of scheduled instance should use other cancel action
 * 
 * @param {*} event 
 * @returns 
 */
async function action(event) {
	const { deps, params={}, context={} } = event;
	const { logger, sessionStore } = deps.resolve('logger', 'sessionStore');

	const $txn = sessionStore.write();

	const { id, ts, future } = params;

	if (future) {
		await cancelFuture(id, parseInt(ts), $txn, deps);

		if (ts) {
			await $txn.return().value;

			return;
		}
	} else if (ts) {
		await cancelInstance(id, parseInt(ts), $txn, deps);
		await $txn.return().value;

		return;
	}

    /*
	const session_ = await sessionCancel.effect({
		params: {
			id,
			reason: 'because'
		},
		deps
	});
    */

    const session_ = await doCancel(id, 'because', deps);

	const { recurringId, startTs } = session_.snapshot(['recurringId', 'startTs']);

	if (!recurringId) logger.warn(`no recurring session associated with canceled session (id=${id})`);
	else {
		const session_ = await loadSession(recurringId, deps);

		if (future && !ts) {
			const key = { type: 'SCHEDULED', id: recurringId }
			$txn.next({ name: 'session.cancel', key });
		
			session_.invitations$.forEach(s$ => {
				const key = { type: s$.type, id: s$.id }
				$txn.next({ name: 'session.cancel', key });
			});
		} else {
			await cancelInstance(session_.get('id'), startTs, $txn, deps);

			const next_ = await next.effect({
				params: {
					startTs: startTs + 60000
				},
				context: {
					session_,
					$txn
				},
				deps
			});
		}

		// console.debug('$$$$$$', next_.snapshot());

		await $txn.return().value;
	}

	return session_;
}





/**
 * Cancels an event
 * 
 * WIP: this should use the workflow abstraction
 * 
 * WIP: should this recursively apply to sessions with parentId===sessionId?
 * 	- or just query conferenceId?
 * 
 * WIP: this should be combined with end event
 * 
 * @param {*} event 
 */
exports.effect = async function(event) {
	validate.basic(event);

	const { params={}, context={}, deps } = event;
	
	const { updateOperation='session.cancel' } = params;

	const { target_, $txn } = context;
	assert(target_, 'target_ session is required');

	target_.set('status', 'CANCELED');

	if ($txn) $txn.next({ name: updateOperation, key: target_ });

	return target_;
}
