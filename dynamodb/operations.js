const sessionSchedule = {
    name: 'session.schedule',
    description: 'modify the start, end timestamps for a session',
    parameters: {
        startTs: {
            type: 'timestamp',
            description: 'start timestmap of the scheduled session'
        },
        endTs: {
            type: 'timestamp',
            description: 'end timestamp of the scheduled session'
        },
    },
    modify: (item$, { startTs, endTs }) => {
        const now = Date.now();

        item$.startTs = startTs;
        item$.endTs = endTs;
        item$.updatedTs = now;
    },
    operation: ({ startTs, endTs }) => {
        return {
            Update: {
                UpdateExpression: 'SET #startTs=:startTs, #endTs=:endTs, updatedTs=:updatedTs',
                ExpressionAttributeNames: {
                    '#startTs': 'startTs',
                    '#endTs': 'endTs',
                },
                ExpressionAttributeValues: {
                    ':startTs': startTs,
                    ':endTs': endTs,
                    ':updatedTs': Date.now(),
                }
            }
        }
    }
}

export {
	sessionSchedule as 'session.schedule'
}
