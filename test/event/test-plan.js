const assert = require('assert');

const plan = require('../../event/plan');

describe('plan event', function() {
	let event, template;

	beforeEach(function() {
		template = {
			title: "Future Tutoring Session",
			// duration: oneHour(),
			duration: 1000*60*60,
			type: "entheon#tutoring#virtual",  // WIP: spitballing here
		}
	})
	

	describe('action', function() {
		beforeEach(function() {
			const parentId = '1000';

			event = {
				user: { id: 'dan'},
				deps: this.deps,
				source: {
					params: {
						parentId,
						type: 'ITINERARY',
						template
					}
				}
			}
		})

		it('returns session', async function() {
			const plan_ = await plan.action(event);

			const plan$ = plan_.snapshot();

			assert(plan$.id);
			assert(plan$.initiatedTs);
			assert.strictEqual(plan$.initiatorId, 'dan');
			assert(plan$.template);
		})

		it('saves session', async function() {
			await plan.action(event);

			assert.strictEqual(this.store.items.length, 1);

			const plan$ = this.store.lastSaved;

			assert(plan$.id);
			assert.strictEqual(plan$.parentId, '1000');
			assert.strictEqual(plan$.conferenceId, plan$.id);
			assert(plan$.initiatedTs);
			assert(plan$.updatedTs);
			assert.strictEqual(plan$.initiatorId, 'dan');
			assert.strictEqual(plan$.type, 'ITINERARY');
			assert.strictEqual(plan$.status, 'INITIATED');
		})

		it('saves context attributes', async function() {
			event.source.params.context = {
				title: 'Gello!',
				size: 1000
			}

			await plan.action(event);

			const invitation$ = this.store.lastSaved;

			assert.strictEqual(invitation$.title, 'Gello!');
			assert.strictEqual(invitation$.size, 1000);
		})
	})

	describe('effect', function() {
		beforeEach(function() {
			const parentId = '1000';

			event = {
				user: { id: 'dan'},
				deps: this.deps,
				source: {
					params: {
						parentId,
						type: 'ITINERARY',
						template
					}
				}
			}
		})

		it('returns session', async function() {
			const plan_ = await plan.effect(event);

			const plan$ = plan_.snapshot();

			assert(plan$.id);
			assert(plan$.initiatedTs);
			assert.strictEqual(plan$.initiatorId, 'dan');
			assert(plan$.template);
		})

		it('saves session', async function() {
			await plan.effect(event);

			assert.strictEqual(this.store.items.length, 1);

			const plan$ = this.store.lastSaved;

			assert(plan$.id);
			assert.strictEqual(plan$.parentId, '1000');
			assert.strictEqual(plan$.conferenceId, plan$.id);
			assert(plan$.initiatedTs);
			assert(plan$.updatedTs);
			assert.strictEqual(plan$.initiatorId, 'dan');
			assert.strictEqual(plan$.type, 'ITINERARY');
			assert.strictEqual(plan$.status, 'INITIATED');
		})

		it('saves context attributes', async function() {
			event.source.params.context = {
				title: 'Gello!',
				size: 1000
			}

			await plan.effect(event);

			const invitation$ = this.store.lastSaved;

			assert.strictEqual(invitation$.title, 'Gello!');
			assert.strictEqual(invitation$.size, 1000);
		})
	})
})