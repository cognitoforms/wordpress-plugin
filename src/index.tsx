import { registerBlockType } from '@wordpress/blocks';

import metadata from './block.json';
import { IBlockAttributes } from './types';
import Edit from './edit';
import Save from './save';
import { ReactComponent as CogIcon } from '@/../cogicon.svg';

import './styles/editor.scss';

registerBlockType< IBlockAttributes >( metadata, {
	icon: <CogIcon />,
	edit: Edit,
	save: Save,
} );
