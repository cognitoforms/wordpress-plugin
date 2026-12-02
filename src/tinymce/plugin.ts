import { PluginManager, type Editor } from 'tinymce';

import { startFormPicker } from '@/components/form-picker';
import cogIconUrl from '@/../cogicon.svg?url';
import blockMetadata from '@/block.json';
import packageJson from '@/../package.json';

const { title } = blockMetadata;
const { author, homepage, version } = packageJson;

PluginManager.add( 'cognito_mce_plugin', function ( editor: Editor ) {
	editor.addCommand( 'cognito_embed_window', () => {
		const session = startFormPicker(
			{
				baseUrl: editor.getParam( 'cognito_base_url' ),
				returnUrl: editor.getParam( 'cognito_return_url' ),
			},
			( selection ) =>
				editor.insertContent( selection.embedCodes.Seamless )
		);

		if ( ! session ) {
			// eslint-disable-next-line no-alert
			window.alert(
				'Allow pop-ups for this site to choose a Cognito form, then click the Cognito Forms button again.'
			);
		}

		return true;
	} );

	editor.addButton( 'cognito', {
		title,
		cmd: 'cognito_embed_window',
		image: cogIconUrl,
	} );

	return {
		getInfo: () => ( {
			longname: title,
			author,
			authorurl: homepage,
			infourl: homepage,
			version,
		} ),
	};
} );
