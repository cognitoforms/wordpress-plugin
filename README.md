# Cognito Forms WordPress Plugin

## Development

1. Install [Docker](https://www.docker.com/products/docker-desktop) and Node.js 22.22+ or 24.15+, then enable pnpm (the version is pinned in `package.json`):

		corepack enable

2. Start WordPress and MySQL:

		docker compose up -d

3. Install dependencies:

		pnpm install

4. Build the plugin:

		pnpm build

	or rebuild on changes:

		pnpm start

5. Visit the local WordPress instance at `localhost:8085` and go through the installation steps.

6. Activate the Cognito Forms plugin (Plugins > Installed Plugins > Cognito Forms).

Before opening a pull request, run `pnpm lint`, `pnpm typecheck` and `pnpm test`. `pnpm package` builds the zip that ships to WordPress.org in `build/`.

## Pull requests

Pull requests are squash merged, and the PR title becomes the commit message, so titles must follow [Conventional Commits](https://www.conventionalcommits.org/):

| Title | Effect on the next release |
| --- | --- |
| `feat: …` | Minor version, listed under Features |
| `fix: …`, `perf: …`, `deps: …` | Patch version |
| `feat!: …`, or `BREAKING CHANGE:` in the description | Major version |
| `docs:`, `refactor:`, `test:`, `build:`, `ci:`, `chore:`, `style:` | No release on their own |

Each pull request gets a [WordPress Playground](https://wordpress.org/playground/) link in a comment, with the built plugin installed, for testing the change.

## Releasing

Releases are automated with [release-please](https://github.com/googleapis/release-please):

1. Merging to `main` opens or updates a release pull request that bumps the version in `package.json` and updates `CHANGELOG.md`.
2. Test the release pull request's Playground preview, then merge it.
3. release-please tags the release and creates a GitHub release. After approval, the plugin is deployed to WordPress.org and the zip is attached to the GitHub release.

The version in `cognito-forms.php`, `readme.txt` and `block.json` is filled in from `package.json` when the plugin is packaged, so those files contain `#{VERSION}` in the repository.

Changes to `readme.txt` or `.wp-org-assets/` (banners, icons, screenshots) are published to WordPress.org as soon as they reach `main`, without a release. Use this to update "Tested up to" after testing a new WordPress version, and avoid describing unreleased features there.
