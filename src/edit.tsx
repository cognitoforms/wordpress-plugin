import { __ } from '@wordpress/i18n';
import { BlockEditProps } from '@wordpress/blocks';
import {
	BlockControls,
	InspectorControls,
	useBlockProps,
} from '@wordpress/block-editor';
import {
	Button,
	ExternalLink,
	Notice,
	PanelBody,
	Placeholder,
	RadioControl,
	ToolbarButton,
} from '@wordpress/components';
import { useEffect, useRef, useState } from '@wordpress/element';
import { external, pencil } from '@wordpress/icons';

import { IBlockAttributes, EmbedMode, IFormSelection } from '@/types';
import { baseUrl, returnUrl } from '@/globals';
import { ReactComponent as CogIcon } from '@/../cogicon.svg';
import { startFormPicker, FormPickerSession } from '@/components/form-picker';
import PreviewForm from '@/components/preview-form';

export default function Edit( {
	attributes,
	setAttributes,
}: BlockEditProps< IBlockAttributes > ) {
	const { formId, embedMode, iframeEmbedCode } = attributes;
	const blockProps = useBlockProps();
	const pickerSession = useRef< FormPickerSession | null >( null );
	const [ isPopupBlocked, setIsPopupBlocked ] = useState( false );

	useEffect( () => () => pickerSession.current?.cancel(), [] );

	const handleFormSelected = ( selection: IFormSelection ) => {
		pickerSession.current = null;
		setAttributes( {
			formId: selection.form,
			seamlessEmbedCode: selection.embedCodes.Seamless,
			iframeEmbedCode: selection.embedCodes.IFrame,
			ampEmbedCode: selection.embedCodes.Amp,
			embedMode: EmbedMode.Seamless,
		} );
	};

	const pickForm = () => {
		pickerSession.current = startFormPicker(
			{ baseUrl, returnUrl },
			handleFormSelected
		);
		setIsPopupBlocked( ! pickerSession.current );
	};

	const popupBlockedNotice = isPopupBlocked && (
		<Notice status="warning" isDismissible={ false }>
			{ __(
				'Allow pop-ups for this site to choose a Cognito form, then try again.',
				'cognito-forms'
			) }
		</Notice>
	);

	if ( ! formId ) {
		return (
			<div { ...blockProps }>
				{ popupBlockedNotice }
				<Placeholder
					icon={ <CogIcon /> }
					label={ __( 'Cognito Forms', 'cognito-forms' ) }
					instructions={ __(
						'Choose an existing form to embed or create a new one.',
						'cognito-forms'
					) }
				>
					<Button variant="primary" onClick={ pickForm }>
						{ __( 'Select Form', 'cognito-forms' ) }
					</Button>
					<Button
						variant="secondary"
						href={ `${ baseUrl }/forms/new` }
						target="_blank"
						icon={ external }
						iconPosition="right"
						iconSize={ 16 }
					>
						{ __( 'New Form', 'cognito-forms' ) }
					</Button>
				</Placeholder>
			</div>
		);
	}

	return (
		<div { ...blockProps }>
			<BlockControls>
				<ToolbarButton
					icon={ pencil }
					label={ __( 'Change form', 'cognito-forms' ) }
					onClick={ pickForm }
				/>
			</BlockControls>

			<InspectorControls>
				<PanelBody title={ __( 'Form Settings', 'cognito-forms' ) }>
					<RadioControl
						label={ __( 'Embed Mode', 'cognito-forms' ) }
						help={
							<>
								{ __(
									'The type of embed code to use with your form.',
									'cognito-forms'
								) }{ ' ' }
								<ExternalLink href="https://www.cognitoforms.com/support/10/style-publish">
									{ __( 'Learn more', 'cognito-forms' ) }
								</ExternalLink>
							</>
						}
						selected={ String( embedMode ) }
						options={ [
							{
								label: __( 'Seamless', 'cognito-forms' ),
								value: String( EmbedMode.Seamless ),
							},
							{
								label: __( 'Iframe', 'cognito-forms' ),
								value: String( EmbedMode.IFrame ),
							},
						] }
						onChange={ ( value: string ) =>
							setAttributes( { embedMode: Number( value ) } )
						}
					/>
				</PanelBody>
			</InspectorControls>

			{ popupBlockedNotice }
			<PreviewForm embedCode={ iframeEmbedCode ?? '' } />
		</div>
	);
}
