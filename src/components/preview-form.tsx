import { useEffect, useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Spinner } from '@wordpress/components';

import { baseUrl } from '@/globals';
import { ReactComponent as CogIcon } from '@/../cogicon.svg';

interface PreviewFormProps {
	embedCode: string;
}

export default function PreviewForm( { embedCode }: PreviewFormProps ) {
	const containerRef = useRef< HTMLDivElement >( null );
	const [ isLoading, setIsLoading ] = useState( true );

	// Load Cognito's iframe script into the document that holds the preview (the editor
	// canvas is an iframe), so the form iframe resizes to fit its content.
	useEffect( () => {
		const doc = containerRef.current?.ownerDocument ?? document;
		const script = doc.createElement( 'script' );
		script.src = `${ baseUrl }/f/iframe.js`;
		script.onload = () => setIsLoading( false );
		doc.body.appendChild( script );

		return () => {
			script.onload = null;
			script.remove();
		};
	}, [] );

	return (
		<div className="form-preview" ref={ containerRef }>
			<div className="focus-grabber" />
			{ isLoading && (
				<div className="loader">
					<div className="icon">
						<CogIcon />
					</div>
					<p>{ __( 'Loading…', 'cognito-forms' ) }</p>
					<Spinner />
				</div>
			) }
			<div
				className="cog-wp-embed cog-wp-embed__preview"
				// Must be the iframe embed code; the other embed types do not work in the editor.
				dangerouslySetInnerHTML={ { __html: embedCode } }
			/>
		</div>
	);
}
