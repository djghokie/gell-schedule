const assert = require('assert');

/**
 * Validate named operation arguments based on thq operation definition
 * 
 * WIP: validate operation parameters
 *  - should go through compile step with gell-domain
 * 
 * @param {*} def 
 * @param {*} arguments 
 */
function validateArguments(def, args={}) {
    const { name, parameters } = def;

    Object.keys(parameters).forEach(p => {
        const { optional=false } = parameters[p];

        if (!optional)
            assert(args[p] !== undefined, `operation (name=${name}) missing required parameter (name=${p})`);
    })
}

/**
 * WIP: move to gell-aws-dynamodb
 * 
 * @param {*} operations 
 * @returns 
 */
exports.dynamodb = operations => {
    const wrapped = {};

    Object.keys(operations).forEach(name => {
        const def = operations[name];

        if (typeof def === 'function') wrapped[name] = def;
        else wrapped[name] = args => {
            const { name, operation } = def;

            assert(operation, `named operation (name=${name}) does not define a DynamoDB implementation`);

            validateArguments(def, args);

            if (typeof operation === 'function') return operation(args);

            return operation;
        }
    })

    return wrapped;
}

/**
 * WIP: move to gell-aws-dynamodb
 * 
 * @param {*} operations 
 * @returns 
 */
exports.ut = operations => {
    const wrapped = {};

    Object.keys(operations).forEach(name => {
        const def = operations[name];

        if (typeof def === 'function') wrapped[name] = def;
        else wrapped[name] = (item$, args) => {
            validateArguments(def, args);

            return def.modify(item$, args);
        }
    })

    return wrapped;
}
