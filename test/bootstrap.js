process.env.DYNAMODB_PREFIX = 'local';

import DependencyContainer from 'gell-dependency/container';
import Store from 'gell-aws-dynamodb/mock/store.js';
import { compile } from 'gell-domain/type/compiler';

import * as queries from '../dynamodb/queries.js';

export const mochaGlobalSetup = z => {}
export const mochaGlobalTeardown = z => {}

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

export const mochaHooks = {
	beforeAll: [beforeAll],

	beforeEach: [setupContext, setupOrg]
}
