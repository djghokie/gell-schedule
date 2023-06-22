process.env.DYNAMODB_PREFIX = 'local';
process.env.VEHICLE_CALENDAR_ID='foo';

// require('../logger').unitTest('error');
// require('../logger').unitTest('verbose');
// require('../logger').unitTest('debug');

// const logger = require('winston').loggers.get('default');

const { DependencyContainer } = require('gell');

// const storeF = require('../ut/store');

exports.mochaGlobalSetup = z => {
	// console.debug('$$$$$$', 'global')
}

exports.mochaGlobalTeardown = z => {
	// console.debug('$$$$$$', 'tear down')
}

function setupContext() {
	// const store = storeF();

	// this.logger = logger;
	// this.store = store;

	this.deps = new DependencyContainer({
		// logger,

		dynamodb: {
			send: z => Promise.resolve()
		},

		// store,
	});
}

async function setupOrg() {
	// await this.orgStore.save({ id: 'PEAKSHUTTLE' });
}

exports.mochaHooks = {
	beforeEach: [setupContext, setupOrg]
}
