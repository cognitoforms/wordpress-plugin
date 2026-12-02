import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig( {
	resolve: {
		alias: { '@': fileURLToPath( new URL( './src', import.meta.url ) ) },
	},
	test: {
		environment: 'jsdom',
		include: [ 'src/**/*.test.{ts,tsx}' ],
		// WordPress packages import JSON without import attributes, so let Vite transform them.
		server: { deps: { inline: [ /@wordpress\// ] } },
	},
} );
