( function() {
	var activeChannel = null;

	function createState() {
		var bytes = new Uint8Array( 24 );
		window.crypto.getRandomValues( bytes );
		return btoa( String.fromCharCode.apply( null, bytes ) ).replace( /\+/g, '-' ).replace( /\//g, '_' ).replace( /=+$/, '' );
	}

	function startFormPicker( baseUrl, returnUrl, onSelectForm ) {
		if ( activeChannel )
			activeChannel.close();

		var state = createState();
		var url = baseUrl + '/integrations/cms?return=' + encodeURIComponent( returnUrl ) + '&state=' + state;
		var channel = new BroadcastChannel( 'cognito-forms' );
		activeChannel = channel;

		channel.onmessage = function( event ) {
			var data = event.data;
			if ( ! data || data.type !== 'cog-form-selected' || data.state !== state )
				return;

			channel.close();
			if ( activeChannel === channel )
				activeChannel = null;
			onSelectForm( data );
		};

		var popup = window.open( url, 'cognito-forms-picker', 'popup,width=520,height=640' );
		if ( ! popup )
			window.alert( 'Allow pop-ups for this site to choose a Cognito form, then click the Cognito Forms button again.' );
		else
			popup.focus();
	}

	tinymce.create( 'tinymce.plugins.cognito_mce_plugin', {
		getInfo: function() {
			return {
				longname: 'Cognito Forms',
				author: 'cognitoapps',
				authorurl: 'https://cognitoforms.com',
				infourl: 'https://cognitoforms.com',
				version: "2.1",
			};
		},
		init: function( editor, url ) {
			editor.addCommand( 'cognito_embed_window', function() {
				var baseUrl = editor.getParam( 'cognito_base_url' ) || 'https://www.cognitoforms.com';
				var returnUrl = editor.getParam( 'cognito_return_url' );
				startFormPicker( baseUrl, returnUrl, function( selection ) {
					editor.insertContent( selection.embedCodes.Seamless );
				} );
			} );

			editor.addButton( 'cognito', {
				title: 'Cognito Forms',
				cmd: 'cognito_embed_window',
				image: url + '/cogicon.png',
			} );
		},
	} );

	tinymce.PluginManager.add( 'cognito_mce_plugin', tinymce.plugins.cognito_mce_plugin );
} )();
