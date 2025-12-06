#!/usr/bin/env node
import {render} from 'ink';
import meow from 'meow';
import App from './app.js';
import {
	setProvider,
	setModel,
	setApiKey,
	AIProvider,
	getProvider,
} from './config.js';
import {Setup} from './setup.js';

const cli = meow(
	`
	Usage
	  $ clix

	Options
		--query, -q    Text to convert to commands
		--provider     AI Provider (openai, ollama, google, openrouter)
		--model        Model name
		--api-key, -k  API Key for the provider

	Examples
	  $ clix -q "create a new file"
	  $ clix --provider google --model gemini-2.5-flash
`,
	{
		importMeta: import.meta,
		flags: {
			query: {
				type: 'string',
				shortFlag: 'q',
			},
			provider: {
				type: 'string',
			},
			model: {
				type: 'string',
			},
			apiKey: {
				type: 'string',
				shortFlag: 'k',
			},
		},
	},
);

if (cli.input[0] === 'config') {
	render(
		<Setup onComplete={() => process.exit(0)} initialStep="CONFIG_SUMMARY" />,
	);
} else {
	if (cli.flags.provider) {
		setProvider(cli.flags.provider as AIProvider);
	}

	if (cli.flags.model) {
		setModel(cli.flags.model);
	}

	if (cli.flags.apiKey) {
		const currentProvider = cli.flags.provider
			? (cli.flags.provider as AIProvider)
			: getProvider();
		if (currentProvider) {
			setApiKey(currentProvider, cli.flags.apiKey);
		}
	}

	render(<App query={cli.flags.query} />);
}
