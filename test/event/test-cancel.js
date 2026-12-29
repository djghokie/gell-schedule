import assert from 'node:assert';

import * as cancel from '../../event/cancel.js';

import scheduleScenario from '../../scenario/schedule.js';

describe('cancel event', function() {
	let event, plan_;

	beforeEach(async function() {
		const $scenario = scheduleScenario('dan', '1000', this.deps);

		plan_ = (await $scenario.next({ parentId: '1000' })).value;

		event = this.event();

		event.context = {
			target_: plan_
		}

		this.store.operations.register({
			name: 'session.cancel',
			parameters: {},
			modify: item => {
				assert(item);

				item.status = 'CANCELED';
				item.updatedTs = Date.now();
			}
		});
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
