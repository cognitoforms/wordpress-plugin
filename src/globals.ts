declare const COGNITO_BASEURL: string;
declare const COGNITO_RETURN_URL: string;

let baseUrl: string;
if ( window.hasOwnProperty( 'COGNITO_BASEURL' ) ) {
	baseUrl = COGNITO_BASEURL;
} else {
	baseUrl = 'https://www.cognitoforms.com';
}

const returnUrl: string = window.hasOwnProperty( 'COGNITO_RETURN_URL' )
	? COGNITO_RETURN_URL
	: '';

export { baseUrl, returnUrl };
