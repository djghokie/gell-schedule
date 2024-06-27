const assert = require('assert');
const _ = require('lodash');

const { State } = require('gell');
const { isIterator } = require('gell/util');
const format = require('gell/state/format');

class ErrorState extends State {

    class = Error;

    /**
     * Throws an Error with snapshot attribute values
     * 
     * WIP: could use "cause" property on error
     */
    throw(actor) {
        const e = new this.class();

        Object.assign(e, this.snapshot(actor));

        throw e;
    }

}

const MESSAGE_MISSING_TRIGGER = 'route (name="%s") does not define trigger function (name="%s")';
const MESSAGE_REQUIRED_PARAMETER = 'call to event trigger (route="%s") does not provide required argument (name="%s")';
const MESSAGE_REQUIRED_ATTRIBUTE = 'call to event trigger (route="%s") does not provide required context attribute (name="%s")';
const MESSAGE_EXISTING_TRANSACTION = 'call to event trigger (route="%s") provides existing transaction';
const MESSAGE_MISSING_TRANSACTION = 'call to event trigger (route="%s") does not provide transaction';

function createError(name, route, metadata) {
    const e = new ErrorState();
    e.set('name', name);
    e.set('route', route);

    return e;
}

function throwError(name) {
    const e = createError(name);

    e.throw();
}

/**
 * WIP: use gell-domain here to validate this correctly
 * 
 * WIP: this isn't yet re-usable because of the error message
 *  - one approach would be to collect validation failures and throw at the end
 *      - short circuit
 */
function validateAttributes(values, metadata={}, route) {
    const keys = Object.keys(metadata || {});
    keys.forEach(n => {
        const val = values[n];

        if (val === undefined) {
            /**
             * WIP: idea here is that we would materialize "error" State
             *  - include metadata about the attribute being defined
             *  - possibly include the invalid attribute value
             */

            const e = new ErrorState();
            e.set('name', 'RequiredAttributeError');
            e.set('route', route);
            e.set('attribute', n);
            e.set('message', format(MESSAGE_REQUIRED_ATTRIBUTE, 'route', 'attribute'));

            e.throw();
        }
    })
}

/**
 * WIP: use gell-domain here to validate this correctly
 * 
 * WIP: this isn't yet re-usable because of the error message
 *  - one approach would be to collect validation failures and throw at the end
 *      - short circuit
 */
function validateArguments(values, metadata={}, route) {
    const keys = Object.keys(metadata || {});
    keys.forEach(n => {
        const val = values[n];

        if (val === undefined) {
            const e = new ErrorState();
            e.set('name', 'RequiredParameterError');
            e.set('route', route);
            e.set('parameter', n);
            e.set('message', format(MESSAGE_REQUIRED_PARAMETER, 'route', 'parameter'));

            e.throw();
        }
    })
}

/**
 * Trigger execution of an event
 * 
 * Implements following cross-cutting concerns:
 *  - argument validation
 *  - context attribute validation
 * 
 * WIP: how to provide event catalog
 *  - unclear at this point, but this should probably not use the low level $resolver
 *      - use Directory instead
 *  - route name scheme?
 *      - for now
 *          - 'my.event#trigger'
 *      - seems like URL like names could work well
 * 
 * WIP: implement dispatching features
 *  - transaction wrapping?
 *      - wrap call in a transaction if required and missing
 *      - pull existing $txn from call chain somehow
 *  - validate user is authorized to make call
 *  - custom, event specific validation
 *      - for session update, validate attribute is modifiable
 * 
 * WIP: consolidate with dispatcher implementations
 *  - there is a a dispatcher with middleware concept already
 * 
 * WIP: what should be yielded here?
 *  - currently just the result of the event
 *  - could be [result, event]
 *      - where "event" is the event State
 *      - i think this would probably make some logic clinky
 *          - event State is not often needed
 * 
 * WIP: how to handle event State
 *  - could follow emitter pattern
 *      - node events are async tho which causes problem in Next environments
 *  - could follow custom emitter pattern
 *      - really this is just using the $bus to dispatch event effects
 *  - provide callback argument to next
 *  - middleware
 * 
 * WIP: provide future support
 *  - route string only
 *      - as opposed to trigger object
 *  - overriding dependencies
 *  - options
 *      - short circuit/validation stack
 *  - trigger specific middlware
 *      - always do X for action triggers
 *  - argument to type wrangling
 */
module.exports = function*($resolver, deps) {
    assert(isIterator($resolver), '$resolver is required');
    assert(deps, 'deps is required');

    async function dispatch({ route, caller, source, context={}, params={}, invoke=true }) {
        assert(_.isString(route), 'event route is required');

        const [eventModule, { f: triggerF }, { resource: eventName, f: triggerName }] = $resolver.next(route).value;

        assert(eventName, `route (name=${route}) is invalid; missing event name`);
        assert(triggerName && triggerName.length > 0, `route (name=${route}) is invalid; missing trigger name`);
        assert(eventModule, `no event (route=${route})`);

        const logger = deps.resolveSingle('logger');

        logger.info(`dispatching event (name=${eventName}, trigger=${triggerName})`);

        if (!_.isFunction(triggerF)) {
            const e = createError('InvalidEventModule', route);
            e.set('eventName', eventName);
            e.set('trigger', triggerName);
            e.set('message', format(MESSAGE_MISSING_TRIGGER, 'eventName', 'trigger'));

            e.throw();
        }

        let transactionMode = 'NONE';

        const { __metadata:md } = eventModule;
        if (md) {
            const { triggers={} } = md;
            const trigger = triggers[triggerName];
            if (trigger) {
                validateAttributes(context, trigger.context, route);
                validateArguments(params, trigger.params, route);

                transactionMode = trigger.transaction || 'NONE';

                if (transactionMode === 'NEW') {
                    if (context.$txn) {
                        const e = createError('InvalidTransactionState', route);
                        e.set('eventName', eventName);
                        e.set('trigger', triggerName);
                        e.set('message', format(MESSAGE_EXISTING_TRANSACTION, 'eventName'));
            
                        e.throw();
                    }

                    const store = deps.resolveSingle('store');
                    var $txn = store.write();
                    context.$txn = $txn;
                } else if (transactionMode === 'REQUIRED') {
                    if (!context.$txn) {
                        const e = createError('InvalidTransactionState', route);
                        e.set('eventName', eventName);
                        e.set('trigger', triggerName);
                        e.set('message', format(MESSAGE_MISSING_TRANSACTION, 'route'));
            
                        e.throw();
                    }
                } else if (transactionMode === 'JOIN') {
                    if (!context.$txn) {
                        const store = deps.resolveSingle('store');
                        var $txn = store.write();
                        context.$txn = $txn;
                    }
                }
            }
        }

        const event = {
            caller,
            source,
            params,
            context,
            deps
        };

        if (invoke) {
            const result = await triggerF(event);

            if ($txn) await context.$txn.return().value;

            return result;
        } else {
            return event;
        }

    }

    let args = yield new State();

    while (true) args = yield dispatch(args || {});
}
