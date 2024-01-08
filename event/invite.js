const assert = require('assert');

const validate = require('gell-session/validate');

const invitation = require('../domain/invitation');
const schedule = require('../event/schedule');

async function doInvite(context, deps) {
	const { event_, resource_, invitation_=invitation.materialize(), $txn } = context;

	assert(event_, 'event is required');

	const { id, conferenceId } = event_.snapshotPartial(['id', 'conferenceId']);

	/**
	 * WIP: associate invitation to event
	 * 	- this could probably be done in gell-session
	 */
	invitation_.set('parentId', id);
	invitation_.set('conferenceId', conferenceId);
	invitation_.set("resource", resource_);

	const { startTs, endTs, duration } = event_.snapshotPartial([
		'startTs',
		'endTs',
		'duration',
	]);

	if (startTs) {
		await schedule.effect({
			context: {
				target_: invitation_,
			},
			params: {
				startTs,
				endTs,
				duration
			},
			deps
		});
	}

	if ($txn) $txn.next({ operation: 'put', item: invitation_ });
	
	return invitation_;
}

exports.effect = async function(event) {
	validate.basic(event);

	const { deps, context={} } = event;

	return doInvite(context, deps);
}
