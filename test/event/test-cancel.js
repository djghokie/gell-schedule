const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');

const cancel = require('../../event/cancel');

const scheduleScenario = require('../../scenario/schedule');

describe('cancel event', function() {
	let event, resource_, plan_;

	beforeEach(async function() {
		const $scenario = scheduleScenario('dan', '1000', this.deps);

		plan_ = (await $scenario.next({ parentId: '1000' })).value;

		resource_ = new State();
		resource_.set('id', '2000');

		event = {
			deps: this.deps,
			user: 'dan',
			source: {
				params: {
				},
			},
		}
	})

	describe('effect', function() {
		describe('plan', function() {
			beforeEach(function() {
				event.target_ = plan_;
			})
			
			it('saves updated plan', async function() {
				await cancel.effect(event);

				const plan$ = this.store.lastSaved;
				assert.strictEqual(plan$.id, plan_.get('id'));
				assert.strictEqual(plan$.status, 'CANCELED');
			})
		})
	})
})
