export enum EmbedMode {
	Seamless,
	IFrame,
}

export type IBlockAttributes = {
	formId?: string;
	iframeEmbedCode?: string;
	seamlessEmbedCode?: string;
	ampEmbedCode?: string;
	embedMode?: EmbedMode;
};

export interface IFormSelection {
	form: string;
	embedCodes: {
		Seamless: string;
		IFrame: string;
		Amp: string;
	};
}
