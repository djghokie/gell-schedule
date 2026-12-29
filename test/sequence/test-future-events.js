const assert = require('assert');

const { State } = require('gell');
const { init } = require('gell/future');
const delegatingSink = require('gell/stream/delegate');

const futureEvents = require('../../sequence/future-events');

const schedule = require('node-schedule');

function mockTrigger(event) {
	assert(event);
	assert(event.source.params.sessionId);

	if (event.source.params.triggerError)
		throw new Error('event error');

	return 'ok';
}

describe('scheduled jobs container', function() {
	let $futureEvents;

	beforeEach(function() {
		const triggers = { foo: mockTrigger };
		const $dispatcher = delegatingSink(({ name, event }) => triggers[name](event));
		$dispatcher.next();

		[$futureEvents] = init(futureEvents(schedule, this.deps.branch({ $dispatcher })));
	})

	describe('scheduling session', function() {
		it('returns error state if session missing', function() {
			const [trigger_] = $futureEvents.next().value;

			assert(trigger_);

			const trigger$ = trigger_.snapshot();
			const debug = JSON.stringify(trigger$);

			assert.strictEqual(trigger$.status, 'ERROR', debug);
		})

		it('returns trigger state', function() {
			const startTs = Date.now() + 100;

			const event_ = new State();
			event_.set('id', '1000');
			event_.set('startTs', startTs);
			event_.set('name', 'foo');
			event_.set('params', { sessionId: '1000' });

			const [trigger_, job] = $futureEvents.next(event_).value;

			assert(trigger_);

			const trigger$ = trigger_.snapshot();
			const debug = JSON.stringify(trigger$);

			assert.strictEqual(trigger$.status, 'SCHEDULED', debug);
			assert.strictEqual(trigger$.ts, startTs, debug);

			return new Promise((resolve, reject) => {
				job.on('success', resolve);
				job.on('error', reject);
			})
		})
	})

	describe('job exectution', function() {
		let startTs, event_;

		beforeEach(function() {
			startTs = Date.now() + 100;

			event_ = new State();
			event_.set('id', '1000');
			event_.set('startTs', startTs);
			event_.set('name', 'foo');
			event_.set('params', { sessionId: '1000' });
		})

		it('resolves event return value', async function() {
			const [trigger_, job] = $futureEvents.next(event_).value;

			const result = await new Promise((resolve, reject) => {
					job.on('success', resolve);
					job.on('error', reject);
				})

			assert.strictEqual(result, 'ok');
		})

		/**
		 * WIP: this test fails because of how dispatcher handles errors
		 */
		it.skip('handles unknown event', async function() {
			event_.set('name', 'bar');

			const [trigger_, job] = $futureEvents.next(event_).value;

			const result = await new Promise((resolve, reject) => {
				job.on('success', reject);
				job.on('error', resolve);
			})

			assert(result);
		})

		/**
		 * WIP: this test fails because of how dispatcher handles errors
		 */
		it.skip('handles event errors', async function() {
			event_.set('params', {});

			const [trigger_, job] = $futureEvents.next(event_).value;

			const result = await new Promise((resolve, reject) => {
					job.on('success', reject);
					job.on('error', resolve);
				})

			assert(result);
		})
	})
})