import {createOpenAI} from '@ai-sdk/openai';
import {ollama} from 'ollama-ai-provider-v2';
import {createGoogleGenerativeAI} from '@ai-sdk/google';
import {createOpenRouter} from '@openrouter/ai-sdk-provider';
import {streamText, LanguageModel} from 'ai';
import {TerminalContext} from './types.js';
import {getConfig, getApiKey} from './config.js';

export const getProvider = (): LanguageModel => {
	const config = getConfig();
	const {provider} = config;

	if (provider === 'ollama') {
		const model = config.model || 'llama3';
		return ollama(model);
	}

	if (provider === 'openai') {
		const model = config.model || 'gpt-4o';
		const apiKey = getApiKey('openai');
		const openai = createOpenAI({
			apiKey, // Optional, defaults to process.env.OPENAI_API_KEY
		});
		return openai(model);
	}

	if (provider === 'google') {
		const model = config.model || 'gemini-2.5-flash-lite';
		const apiKey = getApiKey('google');
		const google = createGoogleGenerativeAI({
			apiKey,
		});
		return google(model);
	}

	if (provider === 'openrouter') {
		const model = config.model || 'openai/gpt-3.5-turbo';
		const apiKey = getApiKey('openrouter');
		const openrouter = createOpenRouter({
			apiKey,
		});
		return openrouter(model);
	}

	// Fallback
	return ollama('llama3');
};

export const scanOllamaModels = async () => {
	try {
		const response = await fetch('http://localhost:11434/api/tags');
		if (!response.ok) return [];
		const data = (await response.json()) as {models: Array<{name: string}>};
		return data.models.map(m => m.name);
	} catch (error) {
		return [];
	}
};

export const scanApiKeys = () => {
	const keys: Record<string, string> = {};
	if (process.env['OPENAI_API_KEY']) {
		keys['openai'] = 'Found in Environment';
	}

	if (process.env['GOOGLE_GENERATIVE_AI_API_KEY']) {
		keys['google'] = 'Found in Environment';
	}

	if (process.env['OPENROUTER_API_KEY']) {
		keys['openrouter'] = 'Found in Environment';
	}

	return keys;
};

export const generateCommand = async (
	input: string,
	context: TerminalContext,
) => {
	const systemPrompt = `
You are a terminal assistant. Your goal is to convert natural language requests into the correct terminal command for the user's environment.


Context:
- OS: ${context.os}
- Shell: ${context.shell}
- CWD: ${context.cwd}
- Recent History:
${context.history.slice(-10).join('\n')}

Rules:
1. Return a JSON object with the following structure:
{
  "command": "the terminal command to execute",
  "explanation": "a brief explanation of what the command does",
  "args": [
    { "arg": "-f", "description": "force flag" }
  ]
}
2. The "command" field must contain ONLY the command string.
3. The "explanation" should be concise.
4. The "args" array should list key arguments and their descriptions.
5. Do not include any markdown formatting or code blocks outside the JSON object.
6. Always try to infer from context first.
`;

	const result = streamText({
		model: getProvider(),
		system: systemPrompt,
		prompt: input,
	});

	return result;
};
