/**
 * Stages the plugin as it ships to WordPress.org in build/cognito-forms/, fills in the
 * version from package.json, and zips it to build/cognito-forms.zip.
 *
 * Run `pnpm build` first. The working tree is never modified.
 */
import {
	cpSync,
	globSync,
	mkdirSync,
	readFileSync,
	rmSync,
	statSync,
	writeFileSync,
} from 'node:fs';
import { join, relative } from 'node:path';
import { zipSync } from 'fflate';

const SLUG = 'cognito-forms';

// Everything the plugin needs at runtime. WordPress.org assets (banners, icons,
// screenshots) live in .wp-org-assets/ and are deployed separately.
const PLUGIN_FILES = [
	'cognito-forms.php',
	'api.php',
	'readme.txt',
	'LICENSE',
	'dist/**',
];

// Files whose `#{VERSION}` placeholder is replaced with the release version.
const VERSIONED_FILES = [
	'cognito-forms.php',
	'readme.txt',
	'dist/block.json',
];

const { version } = JSON.parse( readFileSync( 'package.json', 'utf8' ) );
const stageDir = join( 'build', SLUG );
const zipPath = join( 'build', `${ SLUG }.zip` );

rmSync( 'build', { recursive: true, force: true } );
mkdirSync( stageDir, { recursive: true } );

// Source maps are for development and don't ship.
const files = globSync( PLUGIN_FILES, { exclude: [ '**/*.map' ] } ).filter(
	( file ) => statSync( file ).isFile()
);
if ( ! files.includes( 'dist/index.js' ) ) {
	throw new Error(
		'dist/ is missing or incomplete. Run `pnpm build` first.'
	);
}
for ( const file of files ) {
	cpSync( file, join( stageDir, file ) );
}

for ( const file of VERSIONED_FILES ) {
	const path = join( stageDir, file );
	const contents = readFileSync( path, 'utf8' ).replaceAll(
		'#{VERSION}',
		version
	);
	if ( contents.includes( '#{' ) ) {
		throw new Error( `Unreplaced placeholder in ${ file }` );
	}
	writeFileSync( path, contents );
}

const entries = {};
for ( const file of globSync( '**', { cwd: stageDir } ) ) {
	const path = join( stageDir, file );
	if ( statSync( path ).isFile() ) {
		entries[ `${ SLUG }/${ file }` ] = readFileSync( path );
	}
}
writeFileSync( zipPath, zipSync( entries, { level: 9 } ) );

process.stdout.write(
	`Packaged ${ SLUG } ${ version }: ${ Object.keys( entries ).length } files in ${ relative( '.', zipPath ) }\n`
);
