const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');

const invite = require('../../event/invite');
const invitation = require('../../domain/invitation');
// const resource = require('../../domain/resource');

const scheduleScenario = require('../../scenario/schedule');
const { assertEvent } = require('../../ut/assert');

describe('invite event', function() {
	let event, resource_, plan_;

	beforeEach(async function() {
		const $scenario = scheduleScenario('dan', '1000', this.deps);

		plan_ = (await $scenario.next({ parentId: '1000' })).value;

		resource_ = new State();
		resource_.set('id', '2000');

		event = this.event();
		event.user = 'dan';
	})

	describe('effect', function() {
		let startTs;

		beforeEach(function() {
			startTs = Date.UTC(2024, 8, 23, 15, 30);

			event.context.resource_ = resource_;
			event.context.event_ = plan_;
		})
		
		it('returns invitation', async function() {
			const invitation_ = await invite.effect(event);

			const invitation$ = invitation_.snapshot();

			assert(invitation$.id);
			assert.strictEqual(invitation$.type, 'INVITATION');
			assert.strictEqual(invitation$.parentId, plan_.id);
		})

		it('saves invitation', async function() {
			const $txn = this.store.write();
			event.context.$txn = $txn;

			await invite.effect(event);
			await $txn.return().value;

			const invitation$ = this.store.lastSaved;

			assert(invitation$.id);
			assert.strictEqual(invitation$.type, 'INVITATION');
			assert.strictEqual(invitation$.parentId, plan_.id);
			assert.strictEqual(invitation$.conferenceId, plan_.get('conferenceId'));
			assert.strictEqual(invitation$.resourceId, resource_.get('id'));
			assert.deepStrictEqual(invitation$.resource, resource_.snapshot());
			assert(_.isUndefined(invitation$.startTs));
		})

		it('existing invitation', async function() {
			const invitation_ = invitation.materialize({
				parentId: '100'
			});
			invitation_.set('name', 'Suburban');
			invitation_.set('capacity', 6);

			await this.store.save(invitation_);

			const $txn = this.store.write();
			event.context.invitation_ = invitation_;
			event.context.$txn = $txn;

			await invite.effect(event);
			await $txn.return().value;

			const invitation$ = this.store.lastSaved;

			assert.strictEqual(invitation$.name, 'Suburban');
			assert.strictEqual(invitation$.capacity, 6);
			assert.deepStrictEqual(invitation$.resource, { id: '2000' });
			assert.strictEqual(invitation$.resourceId, '2000');
		})

		it.skip('schedules invitation explicitly', async function() {
			event.params.startTs = startTs;
			event.params.endTs = startTs + 10000;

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

			const $txn = this.store.write();
			event.context.$txn = $txn;

			await invite.effect(event);
			await $txn.return().value;

			const invitation$ = this.store.lastSaved;

			assert(invitation$.id);
			assert.strictEqual(invitation$.parentId, plan_.id);
			assert.strictEqual(invitation$.type, 'INVITATION');
			assert.strictEqual(invitation$.conferenceId, plan_.get('conferenceId'));
			assert.strictEqual(invitation$.resourceId, resource_.get('id'));
			assertEvent.bounds(invitation$, startTs, startTs + 10000);
		})
	})

})