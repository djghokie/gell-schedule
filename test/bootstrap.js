process.env.DYNAMODB_PREFIX = 'local';

const { default: DependencyContainer } = require('gell-dependency/container');
const Store = require('gell-aws-dynamodb/mock/store');
const { compile } = require('gell-domain/type/compiler');

const queries = require('../queries');

exports.mochaGlobalSetup = z => {}
exports.mochaGlobalTeardown = z => {}

function beforeAll() {
	const logger = console;

	this.logger = logger;

	this.deps = new DependencyContainer({
		logger,
		TYPES: compile()
	});

	this.event = (params={}) => {
		return {
			source: {},
			params,
			context: {},
			deps: this.deps
		}
	}

	this.action = params => {
		return this.event(params);
	}
}

function setupContext(...args) {
	const store = new Store('type', 'id', this.deps);
	store.queries.registerModule(queries);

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
	beforeAll: [beforeAll],

	beforeEach: [setupContext, setupOrg]
}
