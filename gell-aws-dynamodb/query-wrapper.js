const assert = require('assert');

/**
 * Validate named query arguments based on thq query definition
 * 
 * WIP: validate query parameters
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
            assert(args[p] !== undefined, `query (name=${name}) missing required parameter (name=${p})`);
    })
}

/**
 * WIP: move to gell-aws-dynamodb
 * 
 * @param {*} queries 
 * @returns 
 */
exports.dynamodb = queries => {
    const wrapped = {};

    Object.keys(queries).forEach(name => {
        const def = queries[name];

        if (typeof def === 'function') wrapped[name] = def;
        else wrapped[name] = args => {
            const { name, query } = def;

            assert(query, `named query (name=${name}) does not define a DynamoDB implementation`);

            validateArguments(def, args);

            if (typeof query === 'function') return query(args);

            return query;
        }
    })

    return wrapped;
}

/**
 * WIP: move to gell-aws-dynamodb
 * 
 * @param {*} queries 
 * @returns 
 */
exports.ut = queries => {
    const wrapped = {};

    Object.keys(queries).forEach(name => {
        const def = queries[name];

        if (typeof def === 'function') wrapped[name] = def;
        else wrapped[name] = (items, args) => {
            validateArguments(def, args);

            return def.filter(items, args);
        }
    })

    return wrapped;
}
