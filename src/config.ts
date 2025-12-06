import Conf from 'conf';

export type AIProvider = 'openai' | 'ollama' | 'google' | 'openrouter';

export interface ConfigSchema {
	provider: AIProvider;
	model: string;
	apiKeys: {
		openai?: string;
		google?: string;
		openrouter?: string;
		[key: string]: string | undefined;
	};
}

const config = new Conf<ConfigSchema>({
	projectName: 'aiterm',
	defaults: {
		provider: 'ollama', // Default to ollama if nothing set, will be overridden by setup
		model: '',
		apiKeys: {},
	},
});

export const getConfig = () => config.store;
export const setConfig = (newConfig: Partial<ConfigSchema>) => {
	Object.entries(newConfig).forEach(([key, value]) => {
		if (value !== undefined) {
			config.set(key, value);
		}
	});
};

export const getProvider = () => config.get('provider');
export const getModel = () => config.get('model');
export const getApiKey = (provider: string) =>
	config.get(`apiKeys.${provider}`);
export const setApiKey = (provider: string, key: string) =>
	config.set(`apiKeys.${provider}`, key);
export const setProvider = (provider: AIProvider) =>
	config.set('provider', provider);
export const setModel = (model: string) => config.set('model', model);
export const clearConfig = () => config.clear();

export const hasConfig = () => {
	// Check if we have a valid provider and model set
	const provider = config.get('provider');
	const model = config.get('model');
	return Boolean(provider && model);
};
