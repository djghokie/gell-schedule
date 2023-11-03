const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');
const { init } = require('gell/future');
const DependencyContainer = require('gell-dependency/container');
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
		let startTs;

		beforeEach(function() {
			startTs = Date.UTC(2024, 8, 23, 15, 30);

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
			assert.deepStrictEqual(invitation$.resource, resource_.snapshot());
			assert(_.isUndefined(invitation$.startTs));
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

		it('schedules invitation explicitly', async function() {
			event.source.params.startTs = startTs;
			event.source.params.endTs = startTs + 10000;

			await invite.effect(event);

			const invitation$ = this.store.lastSaved;

			assert(invitation$.id);
			assert.strictEqual(invitation$.parentId, plan_.id);
			assert.strictEqual(invitation$.type, 'INVITATION');
			assert.strictEqual(invitation$.conferenceId, plan_.get('conferenceId'));
			assert.strictEqual(invitation$.resourceId, resource_.get('id'));
			assert.strictEqual(invitation$.startTs, startTs);
			assert.strictEqual(invitation$.endTs, startTs + 10000);
		})

		it('schedules invitation from plan', async function() {
			plan_.set('startTs', startTs);
			plan_.set('endTs', startTs + 10000);

			await invite.effect(event);

			const invitation$ = this.store.lastSaved;

			assert(invitation$.id);
			assert.strictEqual(invitation$.parentId, plan_.id);
			assert.strictEqual(invitation$.type, 'INVITATION');
			assert.strictEqual(invitation$.conferenceId, plan_.get('conferenceId'));
			assert.strictEqual(invitation$.resourceId, resource_.get('id'));
			assert.strictEqual(invitation$.startTs, startTs);
		})
	})

})