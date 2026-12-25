import { Head, Html, Main, NextScript } from 'next/document';

export default function Document() {
	return (
		<Html lang="uz">
			<Head>
				<link rel="icon" href="/icon.svg" type="image/svg+xml" />
				<meta name="theme-color" content="#cde5fc" />
			</Head>
			<body>
				<Main />
				<NextScript />
			</body>
		</Html>
	);
}
