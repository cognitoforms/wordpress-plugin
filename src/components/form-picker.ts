import { IFormSelection } from '@/types';

export interface FormPickerUrls {
	// The Cognito Forms site that hosts the picker.
	baseUrl: string;
	// The WordPress URL the picker redirects to with the chosen form.
	returnUrl: string;
}

export interface FormPickerSession {
	cancel: () => void;
}

let activeSession: FormPickerSession | null = null;

function createState(): string {
	const bytes = new Uint8Array( 24 );
	window.crypto.getRandomValues( bytes );
	return btoa( String.fromCharCode( ...Array.from( bytes ) ) )
		.replace( /\+/g, '-' )
		.replace( /\//g, '_' )
		.replace( /=+$/, '' );
}

// Shared by the block editor and the classic editor (TinyMCE) button.
export function startFormPicker(
	{ baseUrl, returnUrl }: FormPickerUrls,
	onSelectForm: ( selection: IFormSelection ) => void
): FormPickerSession | null {
	if ( activeSession ) {
		activeSession.cancel();
	}

	const state = createState();
	const url = `${ baseUrl }/integrations/cms?return=${ encodeURIComponent( returnUrl ) }&state=${ state }`;
	const channel = new BroadcastChannel( 'cognito-forms' );

	const session: FormPickerSession = {
		cancel: () => {
			channel.close();
			if ( activeSession === session ) {
				activeSession = null;
			}
		},
	};

	channel.onmessage = ( event: MessageEvent ) => {
		const data = event.data;
		if (
			! data ||
			data.type !== 'cog-form-selected' ||
			data.state !== state
		) {
			return;
		}

		session.cancel();
		onSelectForm( data );
	};

	activeSession = session;

	const popup = window.open(
		url,
		'cognito-forms-picker',
		'popup,width=520,height=640'
	);
	if ( ! popup ) {
		session.cancel();
		return null;
	}

	popup.focus();
	return session;
}
