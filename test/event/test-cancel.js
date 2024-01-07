const assert = require('assert');

const cancel = require('../../event/cancel');

const scheduleScenario = require('../../scenario/schedule');

describe('cancel event', function() {
	let event, plan_;

	beforeEach(async function() {
		const $scenario = scheduleScenario('dan', '1000', this.deps);

		plan_ = (await $scenario.next({ parentId: '1000' })).value;

		event = this.event();

		event.context = {
			target_: plan_
		}

		this.store.writeOptions.namedOperations = {
			'session.cancel': (item, { startTs, endTs }) => {
				assert(item);

				const now = Date.now();

				item.status = 'CANCELED';
				item.updatedTs = now;
			}
		}
	})

	describe('effect', function() {
		describe('plan', function() {
			beforeEach(function() {
				event.target_ = plan_;
			})
			
			it('saves updated plan', async function() {
				const $txn = this.store.write();
				event.context.$txn = $txn;

				await cancel.effect(event);
				await $txn.return().value

				const plan$ = this.store.lastSaved;
				assert.strictEqual(plan$.id, plan_.get('id'));
				assert.strictEqual(plan$.status, 'CANCELED');
			})
		})
	})
})
