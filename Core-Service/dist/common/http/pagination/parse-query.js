export function parsePaginationQuery(query) {
    return {
        cursor: query.cursor,
        limit: Math.min(1000, Number(query.limit)),
        sortBy: query.sortBy,
        sortOrder: query.sortOrder === 'desc' ? 'desc' : 'asc'
    };
}
// filter
// GET /api/users?filter[status][eq]=active&filter[age][gte]=25&filter[age][lte]=40&filter[id][in]=1,2,3
// {
//     filter: {
//         age: { gte: '25', lte: '40' },
//         status: { eq: 'active' },
//        id: { in: '1,2,3' }
//     }
// }
export function parseFilters(query, allowedFields) {
    const filter = query.filter;
    if (!filter || typeof filter !== 'object')
        return [];
    const allowedOps = new Set(['eq', 'gt', 'lt', 'gte', 'lte', 'like', 'in']);
    return allowedFields.flatMap((field) => {
        const fieldFilters = filter[field];
        if (!fieldFilters || typeof fieldFilters !== 'object')
            return [];
        return Object.entries(fieldFilters)
            .filter(([op]) => allowedOps.has(op))
            .map(([operator, value]) => ({
            field,
            operator: operator,
            value: value,
        }));
    });
}
