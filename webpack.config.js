const path = require( 'path' );
const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

const isSvgrRule = ( rule ) =>
	String( rule.test ) === String( /\.svg$/ ) &&
	JSON.stringify( rule.use ?? '' ).includes( '@svgr' );

module.exports = {
	...defaultConfig,
	entry: async () => ( {
		...( await defaultConfig.entry() ),
		// The classic editor (TinyMCE) button, loaded by TinyMCE rather than enqueued.
		tinymce: './src/tinymce/plugin.ts',
	} ),
	externals: {
		...defaultConfig.externals,
		// WordPress loads TinyMCE as the `tinymce` global before running plugins.
		tinymce: 'tinymce',
	},
	module: {
		...defaultConfig.module,
		rules: [
			// `import url from './icon.svg?url'` gives a data URL without SVGR's React component.
			{ test: /\.svg$/, resourceQuery: /url/, type: 'asset/inline' },
			...defaultConfig.module.rules.map( ( rule ) =>
				isSvgrRule( rule )
					? { ...rule, resourceQuery: { not: [ /url/ ] } }
					: rule
			),
		],
	},
	resolve: {
		...defaultConfig.resolve,
		alias: {
			...defaultConfig.resolve.alias,
			'@': path.resolve( __dirname, 'src' ),
		},
	},
	output: {
		...defaultConfig.output,
		path: path.resolve( __dirname, 'dist' ),
	},
};
