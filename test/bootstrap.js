process.env.DYNAMODB_PREFIX = 'local';

const runtime = require('gell-runtime/mocha');

const Store = require('gell-aws-dynamodb/mock/store');

const queryWrapper = require('../gell-aws-dynamodb/query-wrapper');

const queries = require('../queries');

exports.mochaGlobalSetup = z => {}
exports.mochaGlobalTeardown = z => {}

function setupContext(...args) {
	const store = new Store('parentId', 'id');
	Object.assign(store.namedQueries,
		queryWrapper.ut(queries),
	);
	Object.assign(store.writeOptions.namedOperations,
		// sessionOperations,
		// transportationOperations
	);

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
