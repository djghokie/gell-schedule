const assert = require('assert');

const { State, DependencyContainer } = require('gell');
const { init } = require('gell/future');
const put = require('gell-aws-dynamodb/mock/put');

const invite = require('../../event/invite');

const scheduleScenario = require('../../scenario/schedule');

describe('invite event', function() {
	let event, resource_, plan_;

	beforeEach(async function() {
		const [$scenario] = init(scheduleScenario('dan', this.deps));

		resource_ = new State();
		resource_.set('id', '2000');

		plan_ = await $scenario.next({ parentId: '1000' }).value;

		event = {
			deps: this.deps,
			user: 'dan',
			source: {
				params: {
				},
			},
		}
	})

	describe('action', function() {
		beforeEach(function() {
			event.source.params.resourceId = resource_.get('id');
			event.source.params.planKey = { id: plan_.id, parentId: plan_.get('parentId') };
		})

		it('returns invitation', async function() {
			const invitation_ = await invite.action(event);

			const invitation$ = invitation_.snapshot();

			assert(invitation$.id);
			assert.strictEqual(invitation$.type, 'INVITATION');
		})

		it('saves invitation', async function() {
			await invite.action(event);

			const invitation$ = this.store.lastSaved;

			assert(invitation$.id);
			assert.strictEqual(invitation$.parentId, plan_.id);
			assert.strictEqual(invitation$.type, 'INVITATION');
			assert.strictEqual(invitation$.conferenceId, plan_.get('conferenceId'));
			assert.strictEqual(invitation$.resourceId, resource_.get('id'));
		})

		it('saves invitation context', async function() {
			event.source.params.context = {
				name: 'Suburban',
				capacity: 6
			}

			await invite.action(event);

			const invitation$ = this.store.lastSaved;

			assert.strictEqual(invitation$.name, 'Suburban');
			assert.strictEqual(invitation$.capacity, 6);
		})

		it('fails if persist call fails', function() {
			let items = [];
			const [$persist] = init(put(items, 'foo'));

			event.deps = new DependencyContainer({
				$persist
			});

			event.source.params.context = {
				name: 'Suburban',
				capacity: 6
			}

			return assert.rejects(z => invite.action(event));
		})
	})

	describe('effect', function() {
		beforeEach(function() {
			event.resource_ = resource_;
			event.plan_ = plan_;
		})
		
		it('returns invitation', async function() {
			const invitation_ = await invite.effect(event);

			const invitation$ = invitation_.snapshot();

			assert(invitation$.id);
			assert.strictEqual(invitation$.type, 'INVITATION');
		})

		it('saves invitation', async function() {
			await invite.effect(event);

			const invitation$ = this.store.lastSaved;

			assert(invitation$.id);
			assert.strictEqual(invitation$.parentId, plan_.id);
			assert.strictEqual(invitation$.type, 'INVITATION');
			assert.strictEqual(invitation$.conferenceId, plan_.get('conferenceId'));
			assert.strictEqual(invitation$.resourceId, resource_.get('id'));
		})

		it('saves invitation context', async function() {
			event.source.params.context = {
				name: 'Suburban',
				capacity: 6
			}

			await invite.effect(event);

			const invitation$ = this.store.lastSaved;

			assert.strictEqual(invitation$.name, 'Suburban');
			assert.strictEqual(invitation$.capacity, 6);
		})
	})

})