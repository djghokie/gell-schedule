const assert = require('assert');
const _ = require('lodash');

const { init } = require('gell/future');

const resolver = require('../../gell-session/resolver');

describe('resource resolver', function() {
    let resources, $resolver;

    beforeEach(function() {
    })

    describe('object resolver', function() {
        beforeEach(function() {
            resources = {
                foo: 'bar'
            };

            $resolver = resolver.object(resources);
            $resolver.next();
        })

        it('can be initialized', function() {
            init(resolver.object(resources));
        })
    
        it('requires name', function() {
            assert(_.isUndefined($resolver.next().value));
        })

        it('simple name', function() {
            const [resource, components, names] = $resolver.next('foo').value;

            assert.strictEqual(resource, 'bar');
        })
    })

    describe('directory resolver', function() {
        beforeEach(function() {
            resources = {
                foo: 'bar'
            };

            $resolver = resolver.directory(resources);
            $resolver.next();
        })
    
        it('simple name', function() {
            const [resource, components, names] = $resolver.next('foo').value;

            assert.strictEqual(resource, 'bar');
        })
    })
})