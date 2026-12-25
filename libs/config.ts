export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3007';
export const GRAPHQL_URL = `${API_URL}/graphql`;

export const defaultTarget = { min: 3.9, max: 10 };
export const glucoseLimit = { min: 1, max: 35 };
export const glucosePeriods = [7, 14, 30, 90] as const;
export const statsUtcOffsetHours = 5;
