/**
 * WIP: millionth time I've implemented a unit test store
 * 	- should be an improvement on gell-aws-dynamodb implementation
 */

 const assert = require('assert');
 const _ = require('lodash');
 
 const { State } = require('gell');
 const { bind, init} = require('gell/future');
 
 // const command = require('../item/command-item');
//  const command = require('../item/command-items');
//  const put = require('../mock/put');

 const DEFAULT_OPTIONS = {
 }
 
/**
  * WIP: obviously not complete
  * 	- domain model should be passed in
  * 	- this belongs in ..
  * 	- key attributes should be derived from the model (not id)
  */
function* lookup(deps, options={}) {
	assert(deps, 'get future requires deps');

	let [$command, state, conf, events] = init(command(deps, _.defaults(options, DEFAULT_OPTIONS)));

	let arg = yield { state, conf, events };

	// let arg = yield new State();

	async function doGet({ realm, type, id }) {
		assert(realm, 'realm is required');
		assert(type, 'type is required');
		assert(id, 'id is required');

		console.debug('######', 'lookup!');
	}
	
	do {
		arg = yield doGet(arg);
	} while (true)
}
 
async function stream() {}
async function query() {}
async function save() {}

class TransientStore {

	items = [];

	*lookup() {
		// assert(_.isArray(store), 'storage array required');
	
		let key = yield;
	
		while (true) {
			const { id } = key || {};

			const item$ = this.items.find(i => i.id === id);

			key = yield item$;
		}	
	
		// console.debug('######', "returning");
	}
	
	*persist() {
		// assert(_.isArray(store), 'storage array required');
	
		let item_ = yield;
	
		while (true) {
			const item$ = item_.snapshot ? item_.snapshot('dynamodb') : item_;

			this.items.push(item$);

			this.lastSaved = item$;
	
			item_ = yield;
		}	
	
		// console.debug('######', "returning");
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

function dependencies() {
	const store = new TransientStore();

	const $lookup = store.lookup();
	$lookup.next();

	const $persist = store.persist();
	$persist.next();

	return { store, $lookup, $persist };
}

module.exports = {
	TransientStore,

	factory,

	dependencies
};
 