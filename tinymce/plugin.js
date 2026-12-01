( function() {
	var stopListening = null;

	function openFormPicker( baseUrl, onSelectForm ) {
		if ( stopListening )
			stopListening();

		var pickerOrigin = new URL( baseUrl ).origin;
		var url = baseUrl + '/integrations/cms?origin=' + encodeURIComponent( window.location.origin );
		var popup = window.open( url, 'cognito-forms-picker', 'popup,width=520,height=640' );
		if ( ! popup ) {
			window.alert( 'Allow pop-ups for this site to choose a Cognito form.' );
			return;
		}
		popup.focus();

		function handleMessage( event ) {
			if ( event.origin !== pickerOrigin || event.source !== popup || ! event.data || event.data.type !== 'cog-form-selected' )
				return;

			stop();
			onSelectForm( event.data );
		}

		var closedCheck = window.setInterval( function() {
			if ( popup.closed )
				stop();
		}, 500 );

		function stop() {
			window.removeEventListener( 'message', handleMessage );
			window.clearInterval( closedCheck );
			if ( stopListening === stop )
				stopListening = null;
		}

		window.addEventListener( 'message', handleMessage );
		stopListening = stop;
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
				openFormPicker( baseUrl, function( form ) {
					editor.insertContent( form.embedCodes.Seamless );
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
