# Recurring Events

## General Brainstorm

* these things can be recurring
	- PLAN
	- INVITATION
* would you just have recurring plan?
	- i think no because `resource`s can modify their participation outside of `plan`
* domain object should be called `schedule` i think
	* `duration` (ms)

## Thoughts on Persistence/Querying in Dynamodb

* regular scheduled events are indexed with `startTs` range key
    * no guarantee that there will be an `endTs`
	* makes for efficient queries for use cases
	    * upcoming scheduled events
		* events starting within a time range
* recurring events could be stored the same way HOWEVER
    * to see instances of upcoming scheduled events
	    * querying starting from beginning of index
		* stop retrieving items when `endTs` < now
	* performance would degrade over time as more recurring events are added
* approaches
    * separate index for recurring events with `endTs` as the range key
	    * start from end of index
		* continue retrieving items until `endTs` < now
	* sparse index for recurring events
	    * index would only contain "active" recurring events
		* not sure the exact use cases for this

### Time Range Queries with Overlapping Events

* "active" sparse index

## Calendar Querying/Event Generation

* calendar shows date range (day, week, month, etc)
* recurring event falls within date range if
	* event startTs < range endTs
	* event endTs is null or endTs > range startTs
* what has been implemented so far here?
    * ./scheduler.js
	* ./domain/schedule

## Next Event Generation