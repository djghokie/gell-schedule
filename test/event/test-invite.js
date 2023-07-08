const assert = require('assert');

const { DependencyContainer } = require('gell');
const { init } = require('gell/future');
const put = require('gell-aws-dynamodb/mock/put');

const invite = require('../../event/invite');

describe('invite event', function() {
	let event;

	describe('action', function() {
		beforeEach(function() {
			event = {
				deps: this.deps,
				userId: 'dan',
				source: {
					params: {
					}
				},
			}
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
			assert.strictEqual(invitation$.type, 'INVITATION');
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
})