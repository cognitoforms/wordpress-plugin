declare module '*.svg' {
	import type { FunctionComponent, SVGProps } from 'react';

	export const ReactComponent: FunctionComponent< SVGProps< SVGSVGElement > >;
	const url: string;
	export default url;
}

declare module '*.svg?url' {
	const url: string;
	export default url;
}
