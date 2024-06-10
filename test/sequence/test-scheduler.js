const assert = require('assert');
const _ = require('lodash');
const when = require('when');

const { init } = require('gell/future');
const { collector } = require('gell/future/ut');

const schedule = require('node-schedule');

const scheduler = require('../../sequence/scheduler');

describe('scheduler', function() {
	let $dispatcher, dispatcher_, deps;

	beforeEach(function() {
		[$dispatcher, dispatcher_] = init(collector());

		deps = this.deps.branch({ $dispatcher });
	})

	function verifyDispatcher(delayTime, f) {
		return when().delay(delayTime)
			.then(z => schedule.gracefulShutdown())
			.then(z => {
				const dispatcher$ = dispatcher_.snapshot();

				return f(dispatcher$);
			})
	}

	it('allows options', function() {
		const options = {
			syncSchedule: { minute: 55 },
		}

		const [$scheduler, scheduler_] = init(scheduler(undefined, deps, options));

		const scheduler$ = scheduler_.snapshot();

		assert.strictEqual(scheduler$.options.syncSchedule.minute, 55);
		assert.strictEqual(scheduler$.options.syncDuration, 86400000);
	})

	// WIP: hard to test this; probably should be an integration test
	it.skip('triggers function is optional', async function() {
		const options = {
			syncSchedule: { second: 0 },
		}

		init(scheduler(undefined, deps, options));

		await when().delay(1500);
	})

	describe('ingress', function() {
		let $ingress;

		beforeEach(function() {
			[$ingress] = init(scheduler(undefined, deps));
		})

		describe('schedule', function() {
			it('dispatches single trigger', function() {
				$ingress.next({
					id: '100',
					action: 'SCHEDULE',
					startTs: Date.now() + 100,
					event: {
						name: 'test'
					}
				});

				return verifyDispatcher(200, dispatcher$ => {
					assert.strictEqual(dispatcher$.count, 1);
					assert.strictEqual(dispatcher$.events[0].name, 'test');
				});
			})

			it('dispatches triggers in correct order', function() {
				$ingress.next({
					id: '100',
					action: 'SCHEDULE',
					startTs: Date.now() + 200,
					event: {
						name: 'one'
					}
				});
				$ingress.next({
					id: '101',
					action: 'SCHEDULE',
					startTs: Date.now() + 100,
					event: {
						name: 'two'
					}
				});

				return verifyDispatcher(300, dispatcher$ => {
					assert.strictEqual(dispatcher$.count, 2);
					assert.strictEqual(dispatcher$.events[0].name, 'two');
					assert.strictEqual(dispatcher$.events[1].name, 'one');
				});
			})

			it('schedules after ingress error', function() {
				$ingress.next({
					id: '100',
					action: 'fubar',
					startTs: Date.now() + 100,
					event: {
						name: 'one'
					}
				});
				$ingress.next({
					id: '101',
					action: 'SCHEDULE',
					startTs: Date.now() + 200,
					event: {
						name: 'two'
					}
				});

				return verifyDispatcher(300, dispatcher$ => {
					assert.strictEqual(dispatcher$.count, 1);
					assert.strictEqual(dispatcher$.events[0].name, 'two');
				});
			});

			it('allows delayTime', function() {
				$ingress.next({
					id: '100',
					action: 'SCHEDULE',
					delayTime: 200,
					event: {
						name: 'two'
					}
				});

				return verifyDispatcher(300, dispatcher$ => {
					assert.strictEqual(dispatcher$.count, 1);
					assert.strictEqual(dispatcher$.events[0].name, 'two');
				});
			})
		})

		describe('cancel', function() {
			it('cancels event', function() {
				$ingress.next({
					id: '100',
					action: 'SCHEDULE',
					startTs: Date.now() + 300,
					event: {
						name: 'test'
					}
				});
				$ingress.next({
					id: '100',
					action: 'CANCEL'
				});

				return verifyDispatcher(500, dispatcher$ => {
					assert.strictEqual(dispatcher$.count, 0);
				});
			})

			it('id not found', function() {
				$ingress.next({
					id: '100',
					action: 'SCHEDULE',
					startTs: Date.now() + 300,
					event: {
						name: 'test'
					}
				});
				$ingress.next({
					id: '101',
					action: 'CANCEL'
				});

				return verifyDispatcher(500, dispatcher$ => {
					assert.strictEqual(dispatcher$.count, 1);
					assert.strictEqual(dispatcher$.events[0].name, 'test');
				});
			})
		})

		it('handles reschedule', function() {
			$ingress.next({
				id: '100',
				action: 'SCHEDULE',
				delayTime: 200,
				event: {
					name: 'test'
				}
			});

			$ingress.next({
				id: '100',
				action: 'SCHEDULE',
				delayTime: 100,
				event: {
					name: 'test'
				}
			});

			return verifyDispatcher(400, dispatcher$ => {
				assert.strictEqual(dispatcher$.count, 1);
				assert.strictEqual(dispatcher$.events[0].name, 'test');
			});
		});
	})

	describe('startup', function() {
		it('dispatches all triggers', function() {
			const triggers = z => {
				return [{
					id: '100',
					delayTime: 200,
					event: {
						name: 'one'
					}
				}, {
					id: '101',
					delayTime: 300,
					event: {
						name: 'two'
					}
				}, {
					id: '102',
					delayTime: 100,
					event: {
						name: 'three'
					}
				}].values();
			}

			init(scheduler(triggers, deps));
			
			return verifyDispatcher(500, dispatcher$ => {
				assert.strictEqual(dispatcher$.count, 3);
				assert.strictEqual(dispatcher$.events[0].name, 'three');
				assert.strictEqual(dispatcher$.events[1].name, 'one');
				assert.strictEqual(dispatcher$.events[2].name, 'two');
			});
		})
	})
	
	describe('synchronize', function() {
		// NOTE: hard to get the timing right on this test
		it.skip('dispatches all triggers', function() {
			const triggers = (endTs, startTs) => {
				assert(endTs);

				if (!startTs) return [].values();

				return [{
					id: '100',
					delayTime: 20,
					event: {
						name: 'one'
					}
				}, {
					id: '101',
					delayTime: 30,
					event: {
						name: 'two'
					}
				}, {
					id: '102',
					delayTime: 10,
					event: {
						name: 'three'
					}
				}].values();
			}

			const syncSchedule = { second: [0, new schedule.Range(0, 59)] };
			init(scheduler(triggers, deps, { syncSchedule }));
			
			return verifyDispatcher(1100, dispatcher$ => {
				assert.strictEqual(dispatcher$.count, 3);
				assert.strictEqual(dispatcher$.events[0].name, 'three');
				assert.strictEqual(dispatcher$.events[1].name, 'one');
				assert.strictEqual(dispatcher$.events[2].name, 'two');
			});
		})
	})

	describe('shutdown', function() {
		let $ingress;

		beforeEach(function() {
			[$ingress] = init(scheduler(undefined, deps));
		})

		it('does not allow further ingress', async function() {
			await $ingress.return().value;

			$ingress.next({
				id: '100',
				action: 'SCHEDULE',
				delayTime: 200,
				event: {
					name: 'test'
				}
			});

			return verifyDispatcher(400, dispatcher$ => {
				assert.strictEqual(dispatcher$.count, 0);
			});
		})
	})

	/**
	 * WIP: possible defect with duplicate triggers being scheduled
	 * 	- after testing and looking at the code, this is not likely possible
	 * 	- more likely, duplicate triggers are happening do to periodic job synchronization
	 * 		- creates a race condition
	 * 		- see notes in scheduler for more
	 */
	describe.skip('duplicate triggers defect', function() {
		let $ingress;

		beforeEach(function() {
			const triggers = (endTs, startTs) => {
				return [{
					id: '100',
					delayTime: 600,
					event: {
						name: 'one'
					}
				}, {
					id: '101',
					delayTime: 800,
					event: {
						name: 'two'
					}
				}, {
					id: '102',
					delayTime: 400,
					event: {
						name: 'three'
					}
				}].values();
			}

			[$ingress] = init(scheduler(triggers, deps, { syncSchedule: { second: 1 } }));
		})

		/**
		 * NOTE: in this case, trigger id=101 gets rescheduled for earlier
		 * 	- event body does not get updated
		 * 	- see note in scheduler.doSchedule for more
		 */
		it('after ingress', async function() {
			await when().delay(50);

			$ingress.next({
				id: '101',
				action: 'SCHEDULE',
				delayTime: 100,
				event: {
					name: 'two-rescheduled'
				}
			});

			return verifyDispatcher(600, dispatcher$ => {
				assert.strictEqual(dispatcher$.count, 3);
				assert.strictEqual(dispatcher$.events[0].name, 'three');
				assert.strictEqual(dispatcher$.events[1].name, 'two');
				assert.strictEqual(dispatcher$.events[2].name, 'one');
			});
		})
		
		it('after re-sync', async function() {
			await when().delay(50);

			return verifyDispatcher(1500, dispatcher$ => {
				assert.strictEqual(dispatcher$.count, 3);
				assert.strictEqual(dispatcher$.events[0].name, 'three');
				assert.strictEqual(dispatcher$.events[1].name, 'two');
				assert.strictEqual(dispatcher$.events[2].name, 'one');
			});
		})
	})
})
