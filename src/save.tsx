import { RawHTML } from '@wordpress/element';
import { useBlockProps } from '@wordpress/block-editor';
import { BlockSaveProps } from '@wordpress/blocks';

import { EmbedMode, IBlockAttributes } from './types';

export default function Save( {
	attributes,
}: BlockSaveProps< IBlockAttributes > ) {
	const { formId, embedMode, seamlessEmbedCode, iframeEmbedCode } =
		attributes;

	const embedCode = ( () => {
		switch ( embedMode ) {
			case EmbedMode.Seamless:
				return seamlessEmbedCode ?? '';
			case EmbedMode.IFrame:
				return iframeEmbedCode ?? '';
			default:
				return '';
		}
	} )();

	// Serializes to the same markup as earlier versions, so existing blocks stay valid.
	return (
		<RawHTML
			{ ...useBlockProps.save( {
				className: 'cog-wp-embed',
				'data-form': formId,
			} ) }
		>
			{ embedCode }
		</RawHTML>
	);
}
