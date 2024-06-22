const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');

/**
 * Yields resources resolved by name
 * 
 * WIP: question whether or not to yield a promise for the resource
 *  - would allow for consistency between resolver implementations
 *      - no async resolver implementations yet
 *  - error handling
 *      - better than yielding Errors
 *  - could potentially add option to "async"
 * 
 * @param {*} obj 
 * @param {*} options 
 */
exports.object = function* (obj, options={}) {
    assert(_.isObjectLike(obj), `resource map (object) is required`);

    let name = yield new State();

    while (true) {
        if (_.isString(name)) {
            const components={}, names={};

            const [resourceName, functionName] = name.split('#');
            names.resource = resourceName;
            names.f = functionName;
    
            const resource = _.isString(resourceName) ? obj[resourceName] : undefined;
            components.resource = resource;
    
            if (resource && functionName) {
                components.f = resource[functionName];
            }
    
            name = yield [resource, components, names];
        }
        else name = yield;
    }
}

/**
 * WIP: should use Directory instead
 * 
 * @param {*} directory 
 * @param {*} options 
 */
exports.directory = function* (directory, options={}) {
    assert(directory, `directory is required`);

    let name = yield new State();

    while (true) {
        if (_.isString(name)) {
            const components={}, names={};

            const [resourceName, functionName] = name.split('#');
            names.resource = resourceName;
            names.f = functionName;

            const resource = _.isString(resourceName) ? directory[resourceName] : undefined;
            components.resource = resource;

            if (resource && functionName) {
                components.f = resource[functionName];
            }

            name = yield [resource, components, names];
        }
        else name = yield [];
    }
}