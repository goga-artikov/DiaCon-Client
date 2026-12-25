import { useEffect } from 'react';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import { ApolloProvider } from '@apollo/client';
import '@fontsource-variable/onest';
import '@/styles/globals.css';
import { apolloClient } from '@/apollo/client';
import { restoreAuth } from '@/libs/auth';
import Toast from '@/libs/components/ui/Toast';

export default function App({ Component, pageProps }: AppProps) {
	useEffect(restoreAuth, []);

	return (
		<ApolloProvider client={apolloClient}>
			<Head>
				<title>DiaCon</title>
				<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
				<meta name="description" content="Qand kundaligi, shifokor nazorati va diabet klinikalari bitta ilovada." />
			</Head>
			<Component {...pageProps} />
			<Toast />
		</ApolloProvider>
	);
}
