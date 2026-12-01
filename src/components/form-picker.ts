import { baseUrl } from '@/globals';
import { IForm } from '@/types';

const pickerWindowName = 'cognito-forms-picker';

let stopListening: ( () => void ) | null = null;

export function openFormPicker( onSelectForm: ( form: IForm ) => void ): void {
	if ( stopListening )
		stopListening();

	const pickerOrigin = new URL( baseUrl ).origin;
	const url = `${ baseUrl }/integrations/cms?origin=${ encodeURIComponent( window.location.origin ) }`;
	const popup = window.open( url, pickerWindowName, 'popup,width=520,height=640' );
	if ( ! popup ) {
		// eslint-disable-next-line no-alert
		window.alert( 'Allow pop-ups for this site to choose a Cognito form.' );
		return;
	}
	popup.focus();

	const handleMessage = ( event: MessageEvent ) => {
		if ( event.origin !== pickerOrigin || event.source !== popup || event.data?.type !== 'cog-form-selected' )
			return;

		stop();
		onSelectForm( event.data );
	};

	const closedCheck = window.setInterval( () => {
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
