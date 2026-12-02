import gulp from 'gulp';
import { promisify } from 'util';
import { readFile } from 'fs';
import zip from 'gulp-zip';
import replace from 'gulp-replace';
import conventionalRecommendedBump from 'conventional-recommended-bump';
import execa from 'execa';
import fetch from 'node-fetch';
import jsonfile from 'jsonfile'

// print output of commands into the terminal
const stdio = 'inherit';

async function updateTestedVersion() {
	// fetch latest version of WordPress from wp api
	const latestVersion = (await (await fetch('https://api.wordpress.org/core/version-check/1.7/')).json()).offers[0].version;

	// write version to package.json
	try {
		let pjson = await jsonfile.readFile('package.json')

		if (pjson['wordpressTestedUpTo'] !== latestVersion) {
			pjson['wordpressTestedUpTo'] = latestVersion;
			await jsonfile.writeFile('package.json', pjson, {spaces: "\t"})
		}
	}
	catch (e) {
		process.stdout.write('An exception occurred while updating the WordPress tested version:\n')
		process.stdout.write('    ' + e.message)
		process.stdout.write('\n')
		process.exit(1)
	}
}

export async function release() {
	// move into a new staging branch to release
	await execa('git', ['checkout', '-b', 'release/release-staging', 'main'], { stdio });
	// get recommended version bump based on commits
	const { releaseType } = await promisify(conventionalRecommendedBump)({ preset: 'conventionalcommits' });
	// bump version based using recommended version bump
	await execa('npm', ['version', releaseType, '--no-git-tag-version'], {
		stdio,
	});
	// update the 'tested up to' version to the latest version of WordPress
	await updateTestedVersion();
	// get new version from package.json
  const { version } = JSON.parse(await promisify(readFile)('package.json'));
	// name the release branch
	const branchName = `release/${version}`;
	await execa('git', ['branch', '-m', branchName], { stdio });
	// commit the updated package.json
  const commitMsg = `chore: release ${version}`;
  await execa('git', ['add', '.'], { stdio });
  await execa('git', ['commit', '--message', commitMsg], { stdio });
	// tag the new version
  await execa('git', ['tag', `release/${version}`], { stdio });
	// publish the release branch upstream
  await execa('git', ['push', '--follow-tags', '--set-upstream', 'origin', branchName], { stdio });
}

async function getSource() {
	const { version, wordpressTestedUpTo } = JSON.parse(await promisify(readFile)('package.json'));

	return gulp.src( [
		'dist/**/*',
		'tinymce/**/*',
		'*.php',
		'cogicon.svg',
		'LICENSE',
		'readme.txt',
		'screenshot*.png',
	], {
		base: './',
	} )
		.pipe( replace( '#{VERSION}', version ) )
		.pipe( replace( '#{WP_TESTED_UP_TO}', wordpressTestedUpTo ) );
}

export async function exportToFolder() {
	return ( await getSource() )
		.pipe( gulp.dest( './result' ) );
}

export async function exportToZip() {
	const { version } = JSON.parse(await promisify(readFile)('package.json'));

	return ( await getSource() )
		.pipe( zip( `cognito-forms-${ version }.zip` ) )
		.pipe( gulp.dest( '.' ) );
}
