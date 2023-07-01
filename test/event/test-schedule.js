const assert = require('assert');

const user = require('../../gell-event/user');

const schedule = require('../../event/schedule');

describe('schedule event', function() {
	let event;

	describe('action', function() {
		let startTs, plan_, template$;

		beforeEach(async function() {
			const $user = user('dan', this.deps);
			$user.next().value;

			plan_ = await $user.next({ name: 'plan' }).value;

console.debug('######', plan_.snapshot());

			template$ = {
				title: "Future Tutoring Session",
				// duration: oneHour(),
				duration: 1000*60*60,
				type: "entheon#tutoring#virtual",  // WIP: spitballing here
			};
			startTs = Date.UTC(2024, 8, 23, 15, 30);

			event = {
				deps: this.deps,
				source: {
					params: {
						planId: plan_.id,
						startTs,
					}
				},

				template$  // WIP: TEMP
			}
		})

		it('returns event', async function() {
			const event_ = await schedule.action(event);

			const event$ = event_.snapshot();

			assert.strictEqual(event$.planId, plan_.id);
			assert.strictEqual(event$.start, startTs);
			assert.strictEqual(event$.end, Date.UTC(2024, 8, 23, 16, 30));
			assert.strictEqual(event$.title, "Future Tutoring Session");
			assert.strictEqual(event$.type, "entheon#tutoring#virtual");
		})
	})
})