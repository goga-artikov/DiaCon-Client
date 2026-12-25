import { ApolloClient, HttpLink, InMemoryCache, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { onError } from '@apollo/client/link/error';
import { GRAPHQL_URL } from '@/libs/config';
import { clearAuth, getToken } from '@/libs/auth';

const authLink = setContext((_, { headers }) => {
	const token = getToken();
	return { headers: token ? { ...headers, authorization: `Bearer ${token}` } : headers };
});

const errorLink = onError(({ graphQLErrors }) => {
	const sessionEnded = graphQLErrors?.some(
		({ message }) => message === 'jwt expired' || message === 'invalid signature',
	);
	if (sessionEnded) clearAuth();
});

export const apolloClient = new ApolloClient({
	ssrMode: typeof window === 'undefined',
	link: from([errorLink, authLink, new HttpLink({ uri: GRAPHQL_URL })]),
	cache: new InMemoryCache(),
});
