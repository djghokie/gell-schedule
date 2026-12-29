/**
 * WIP: temporary placeholder for workflow abstraction
 * 	- based on SESSION abstraction
 */

import assert from 'node:assert';

import State from 'gell-state';

/**
 * WIP: this is one potential approach to this
 * 	- sequence representing the workflow
 * 	- next calls transition the workflow to other statuses
 * 	- abstracts out the lookup/update persistence
 * 
 * @param {*} key 
 * @param {*} deps 
 */
function* workflow(key, deps) {
}

/**
 * Transition an workflow from one status to another
 * 
 * WIP: guard against invalid transitions
 * 	- update should be in transaction
 * 
 * WIP: sessionStore may not be the correct dependency
 * 	- a few options here
 * 		- workflowStore
 * 		- $lookup, $update futures
 */
export async function transition(key, status, deps) {
	assert(key, 'key is required');
	assert(status, 'status is required');
	assert(deps, 'deps is required');

	const { sessionStore } = await deps.resolve('sessionStore');

	const workflow$ = await sessionStore.lookup(key);

	assert(workflow$, `no workflow (key=${key}) found`);

	const updates = new State();
	updates.set('id', workflow$.id, 'key');
	updates.set('userId', workflow$.userId, 'key');
	updates.set('updatedTs', Date.now(), 'put');
	updates.set('status', status, 'put');

	await sessionStore.update(updates);

	return workflow$;
}