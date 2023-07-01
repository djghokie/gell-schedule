process.env.DYNAMODB_PREFIX = 'local';

const runtime = require('gell-runtime/mocha');

const { dependencies: storeDependencies} = require('./store');

// const storeF = require('../ut/store');

exports.mochaGlobalSetup = z => {
	// console.debug('$$$$$$', 'global')
}

exports.mochaGlobalTeardown = z => {
	// console.debug('$$$$$$', 'tear down')
}

function setupContext(...args) {
	const { store, $lookup, $persist } = storeDependencies();

	this.store = store;

	this.deps = this.deps.branch({
		dynamodb: {
			send: z => Promise.resolve()
		},

		$lookup,
		$persist
	});
}

async function setupOrg() {
	// await this.orgStore.save({ id: 'PEAKSHUTTLE' });
}

exports.mochaHooks = {
	beforeAll: [runtime.beforeAll],

	beforeEach: [setupContext, setupOrg]
}
