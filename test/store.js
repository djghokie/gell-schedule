const { bind, init} = require('gell/future');
const get = require('gell-aws-dynamodb/mock/get');
const put = require('gell-aws-dynamodb/mock/put');

class TransientStore {

	items = [];

	get lastSaved() {
		return this.items[this.items.length - 1];
	}

}

function factory(deps) {
	/*
	assert(deps, 'deps is required');

	const store = {}

	bind(lookup(deps), store, 'lookup');
	bind(put(), store, 'save');

	return store;
	*/

	return new TransientStore();
}

/**
 * WIP: not sure why this was implemented
 * 	- should use mock store implementation from gell-aws-dyanmodb
 */
function dependencies() {
	const store = new TransientStore();
	
	const [$lookup] = init(get(store.items, 'parentId', 'id'), store, 'lookup');
	const [$persist] = init(put(store.items, 'parentId', 'id'), store, 'save');

	store.lookup = args => $lookup.next(args).value;
	store.save = args => $persist.next(args).value;

	return { store, $lookup, $persist };
}

module.exports = {
	dependencies
};
