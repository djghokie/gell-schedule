process.env.DYNAMODB_PREFIX = 'local';
process.env.VEHICLE_CALENDAR_ID='foo';

// require('../logger').unitTest('error');
// require('../logger').unitTest('verbose');
// require('../logger').unitTest('debug');

// const logger = require('winston').loggers.get('default');

const { DependencyContainer } = require('gell');

const { dependencies: storeDependencies} = require('./store');

// const storeF = require('../ut/store');

exports.mochaGlobalSetup = z => {
	// console.debug('$$$$$$', 'global')
}

exports.mochaGlobalTeardown = z => {
	// console.debug('$$$$$$', 'tear down')
}

function setupContext() {
	// this.logger = logger;

	const { store, $lookup, $persist } = storeDependencies();

	this.store = store;

	this.deps = new DependencyContainer({
		// logger,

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
	beforeEach: [setupContext, setupOrg]
}
