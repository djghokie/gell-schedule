const scheduledRecurring = {
    name: 'scheduled.recurring',
    description: 'query for recurring sessions by resource',
    parameters: {
        resourceId: {
            type: 'string',
            description: 'id of the scheduled resource',
        },
        startTs: {
            type: 'timestamp',
            description: 'start of timestamp range (inclusive)'
        },
        endTs: {
            type: 'timestamp',
            description: 'end of timestamp range (inclusive)'
        },
    },
    filter: (items, { resourceId }) => {
        return items.filter(s$ => {
            return s$.recurringEndDate
                && s$.status !== 'CANCELED'
                && s$.resourceId === resourceId
                // && s$.startTs >= startTs
                // && s$.endTs <= endTs
        });
    }
}

export {
	scheduledRecurring as 'scheduled.recurring'
}
