const assert = require('assert');
const _ = require('lodash');

const { init } = require('gell/future');

const dispatcher = require('../../gell-event/dispatcher');

describe('event dispatcher', function() {
	let $dispatcher, catalog, event;

	beforeEach(function() {
		catalog = {
			noop: z => {},
			gello: z => 'gello world!',
			echo: event => event.message,
			concat: ({ one, two }) => one + two
		}

		event = {};
	})

	it('can be constructed', function() {
		assert(dispatcher(catalog));
	})

	it('can be initialized', function() {
		const [$dispatcher]	= init(dispatcher(catalog));

		assert($dispatcher);
		assert(_.isFunction($dispatcher.next));
	})

	describe('error handling', function() {
		beforeEach(function() {
			[$dispatcher] = init(dispatcher(catalog));
		})

		// no exceptions thrown in this case
		it.skip('properly handles dispatching error (throw)', function() {
			assert.throws(z => $dispatcher.next({ }));  // missing name
		})

		it('properly handles dispatching error (yield)', function() {
			const yielded = $dispatcher.next({ });

			assert(_.isError(yielded.value));
		})

		it('properly handles handler error');
	})

	describe('negative cases', function() {
		beforeEach(function() {
			[$dispatcher] = init(dispatcher(catalog));
		})

		it('missing event does not end iterator', function() {
			try {
				$dispatcher.next();

				assert.fail();
			} catch (e) {}

			const yielded = $dispatcher.next({ name: 'noop' });

			assert(!yielded.done);
		})

		it('invalid event does not end iterator', function() {
			try {
				$dispatcher.next({});

				assert.fail();
			} catch (e) {}

			const yielded = $dispatcher.next({ name: 'noop' });

			assert(!yielded.done);
		})
	})

	describe('no op action', function() {
		beforeEach(function() {
			[$dispatcher] = init(dispatcher(catalog));

			event.name = 'noop';
		})

		it('returns undefined', function() {
			const yielded = $dispatcher.next(event);

			assert.strictEqual(yielded.value, undefined);
		})

		it('is not done', function() {
			const yielded = $dispatcher.next(event);

			assert(!yielded.done);
		})
	})

	describe('gello world action', function() {
		let $dispatcher;

		beforeEach(function() {
			[$dispatcher] = init(dispatcher(catalog));

			event.name = 'gello';
		})

		it('returns message', function() {
			const message = $dispatcher.next(event).value;

			assert.strictEqual(message, 'gello world!');
		})
	})

	describe('echo action', function() {
		let $dispatcher;

		beforeEach(function() {
			[$dispatcher] = init(dispatcher(catalog));

			event.message = 'gello!';
		})

		it('returns message', function() {
			const message = $dispatcher.next({ name: 'echo', event }).value;

			assert.strictEqual(message, 'gello!');
		})
	})

	describe('consecutive actions', function() {
		let $dispatcher;

		beforeEach(function() {
			[$dispatcher] = init(dispatcher(catalog));
		})

		it('returns message', function() {
			const message1 = $dispatcher.next({ name: 'echo', event: { message: 'foo' } }).value;
			const message2 = $dispatcher.next({ name: 'gello' }).value;

			assert.strictEqual(message1, 'foo');
			assert.strictEqual(message2, 'gello world!');
		})
	})

	/**
	 * WIP: see dispatcher documentation for more
	 */
	describe.skip('arguments', function() {
		let $dispatcher;

		beforeEach(function() {
			[$dispatcher] = init(dispatcher(catalog));
		})

		it('supports multiple', function() {
			const message = $dispatcher.next({ name: 'concat', one: 'gello', two: ' dummy!' }).value;

			assert.strictEqual(message, 'gello dummy!');
		})
	})
})
