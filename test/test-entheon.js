const assert = require('assert');
const _ = require('lodash');

const plan = require('../event/plan');
const schedule = require('../event/schedule');

const persist = require('./persist');

const template$ = {
	title: "Future Tutoring Session",
	// duration: oneHour(),
	duration: 1000*60*60,
	type: "entheon#tutoring#virtual",  // WIP: spitballing here
}

/**
 * WIP: using this suite to drive the lifecycle of the scheduled event
 * 	- plan
 * 	- schedule
 */
describe('entheon scheduled sessions', function() {
	let event, deps, items;

	beforeEach(function() {
		items = [];
		
		deps = this.deps.branch({ $persist: persist(items) });
	})

	it('test', async function() {
		const plan_ = await plan.action({
			deps,
			userId: 'dan'
		});

		const startTs = Date.UTC(2024, 8, 23, 15, 30);

		/**
		 * WIP:
		 * 	- plan: create the planning Session
		 * 		- this would be request for on demand
		 * 		- these should be "INITIATE" type events
		 * 		- should probably require a template
		 * 			- what are you planning/requesting/initiating?
		 * 	- schedule: from template
		 * 	- customize: change the endTs?
		 */

		const event_ = await schedule.action({
			deps,
			source: {
				params: {
					planId: plan_.id,
					startTs
				}
			},

			plan$: plan_.snapshot(),
			template$
		});

		/**
		 * WIP: at this point, what do I need to know?
		 * 	- when it is happening
		 * 	- how to distinguish it from other scheduled events
		 * 	- what is it called
		 */
		
		/**
		 * WIP: at the end of this I should have a plan and an event
		 */

		const plan$ = plan_.snapshot();
		const event$ = event_.snapshot();

		assert(plan$.id);
		assert(plan$.initiatedTs);
		assert.strictEqual(plan$.initiatorId, 'dan');

		assert.strictEqual(event$.planId, plan$.id);
		assert.strictEqual(event$.start, startTs);
		assert.strictEqual(event$.end, Date.UTC(2024, 8, 23, 16, 30));
		assert.strictEqual(event$.title, "Future Tutoring Session");
		assert.strictEqual(event$.type, "entheon#tutoring#virtual");
	})
})
