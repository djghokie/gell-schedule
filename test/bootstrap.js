process.env.DYNAMODB_PREFIX = 'local';

const runtime = require('gell-runtime/mocha');

const Store = require('gell-aws-dynamodb/mock/store');

exports.mochaGlobalSetup = z => {}
exports.mochaGlobalTeardown = z => {}

class TempStore extends Store {

	get lastSaved() {
		return this.saved[this.saved.length - 1]
	}

	set lastSaved(s$) {
		this.set('lastSaved', s$);
	}

}

function setupContext(...args) {
	const store = new TempStore('parentId', 'id');
	this.store = store;

	this.deps = this.deps.branch({
		dynamodb: {
			send: z => Promise.resolve()
		},

		$lookup: store.$get,
		$persist: store.$put,
		store
	});
}

async function setupOrg() {
	// await this.orgStore.save({ id: 'PEAKSHUTTLE' });
}

exports.mochaHooks = {
	beforeAll: [runtime.beforeAll],

	beforeEach: [setupContext, setupOrg]
}
