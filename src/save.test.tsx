import { expect, test } from 'vitest';
import { registerBlockType, parse, getSaveContent } from '@wordpress/blocks';
import metadata from './block.json';
import Save from './save';

registerBlockType( metadata as any, { edit: () => null, save: Save } );

// Markup exactly as the 3.0.0 (apiVersion 1, class component) block serialized it.
const legacy = ( attrs: object, inner: string, form = '5' ) =>
	`<!-- wp:cognito-forms/cognito-embed ${ JSON.stringify( attrs ) } -->\n<div class="wp-block-cognito-forms-cognito-embed cog-wp-embed" data-form="${ form }">${ inner }</div>\n<!-- /wp:cognito-forms/cognito-embed -->`;

test.each( [
	[
		'seamless',
		{
			formId: '5',
			seamlessEmbedCode: '<script src="x" data-form="5"></script>',
			iframeEmbedCode: '<iframe src="y"></iframe>',
			embedMode: 0,
		},
		'<script src="x" data-form="5"></script>',
	],
	[
		'iframe',
		{
			formId: '5',
			seamlessEmbedCode: '<script src="x"></script>',
			iframeEmbedCode: '<iframe src="y"></iframe>',
			embedMode: 1,
		},
		'<iframe src="y"></iframe>',
	],
	[
		'leftover orgId attribute',
		{
			orgId: 'abc',
			formId: '5',
			seamlessEmbedCode: '<b>s</b>',
			iframeEmbedCode: '<i>f</i>',
			embedMode: 0,
		},
		'<b>s</b>',
	],
] )( '%s block from 3.0.0 is still valid', ( _name, attrs, inner ) => {
	const content = legacy( attrs, inner );
	const [ block ] = parse( content );
	expect( block.isValid ).toBe( true );
	expect( getSaveContent( block.name, block.attributes ) ).toBe(
		block.originalContent
	);
} );
