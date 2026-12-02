import * as React from 'react';

import { BlockEditProps } from '@wordpress/blocks';
import {
	Placeholder,
	ToolbarButton,
	RadioControl,
	PanelBody,
	PanelRow,
	ExternalLink,
	Button,
	Notice,
} from '@wordpress/components';
import { edit, external } from '@wordpress/icons';
import { useEffect, useRef, useState } from '@wordpress/element';
import { BlockControls, InspectorControls } from '@wordpress/block-editor';

import { IBlockAttributes, EmbedMode, IFormSelection } from '@/types';
import { baseUrl } from './globals';

import { ReactComponent as CogIcon } from '@/../cogicon.svg';
import { startFormPicker, FormPickerSession } from '@/components/form-picker';
import PreviewForm from '@/components/preview-form';

const Edit: React.FC<BlockEditProps<IBlockAttributes>> = ( { attributes, setAttributes, className } ) => {
	const pickerSession = useRef<FormPickerSession | null>( null );
	const [ popupBlocked, setPopupBlocked ] = useState( false );

	useEffect( () => () => pickerSession.current?.cancel(), [] );

	const handleForm = ( selection: IFormSelection ) => {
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
		pickerSession.current = startFormPicker( handleForm );
		setPopupBlocked( ! pickerSession.current );
	};

	return (
		<div className={ className }>
			{ popupBlocked &&
				<Notice status="warning" isDismissible={ false }>
					Allow pop-ups for this site to choose a Cognito form, then try again.
				</Notice>
			}
			{ attributes.formId ?
			// A form has already been selected, so render the form preview.
				<div>
					<BlockControls>
						<ToolbarButton
							icon={ edit }
							label="Edit"
							onClick={ pickForm }
						/>
					</BlockControls>

					<InspectorControls key="setting">
						<PanelBody title="Form Settings">
							<PanelRow>
								<RadioControl
									label="Embed Mode"
									help={
										<span>
											The type of embed code to use with your form. <ExternalLink href="https://www.cognitoforms.com/support/10/style-publish">Learn more</ExternalLink>
										</span>
									}
									selected={ attributes.embedMode }
									options={ [
										{ label: 'Seamless', value: EmbedMode.Seamless },
										{ label: 'Iframe', value: EmbedMode.IFrame },
									] }
									onChange={ ( value: EmbedMode ) => setAttributes( { embedMode: parseInt( value.toString() ) } ) }
								/>
							</PanelRow>
						</PanelBody>
					</InspectorControls>

					<PreviewForm
						embedCode={ attributes.iframeEmbedCode }
					/>
				</div>
				:
				// No form has been selected yet, so render the placeholder.
				<div>
					<Placeholder
						icon={ CogIcon }
						label="Cognito Forms"
						instructions="Choose an existing form to embed or create a new one."
					>
						<div style={ { display: 'flex' } }>
							<Button
								variant="primary"
								onClick={ pickForm }
							>
								Select Form
							</Button>
							<Button
								href={ `${ baseUrl }/forms/new` }
								target="_blank"
								icon={ external }
								iconPosition="right"
								iconSize={ 16 }
								variant="secondary"
							>
								New Form
							</Button>
						</div>
					</Placeholder>
				</div>
			}

		</div>
	);
};

export default Edit;
