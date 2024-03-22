# Scheduling Events

_refers to `session`s that occur in the future_

* differentiated from `schedule` domain

## Scheduled (single) Sessions

* `session` initiated by `gell-schedule` client
    * `session` must define `resourceId` to query events
* call `schedule` effect
    * pass in a minimum of `startTs`
	* `event` attributes are added to `session`
* store `session`

## Recurring Sessions

## Brainstorm

* ...