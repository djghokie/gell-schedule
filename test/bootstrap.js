process.env.DYNAMODB_PREFIX = 'local';

const runtime = require('gell-runtime/mocha');

const Store = require('gell-aws-dynamodb/mock/store');

exports.mochaGlobalSetup = z => {}
exports.mochaGlobalTeardown = z => {}

function setupContext(...args) {
	// const store = new TempStore('parentId', 'id');
	const store = new Store('parentId', 'id');
	this.store = store;

	this.deps = this.deps.branch({
		dynamodb: {
			send: z => Promise.resolve()
		},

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
