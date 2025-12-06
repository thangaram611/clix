import {useState, useEffect} from 'react';
import {Box, Text, useInput} from 'ink';
import SelectInput from 'ink-select-input';
import TextInput from 'ink-text-input';
import Spinner from 'ink-spinner';
import {scanOllamaModels, scanApiKeys} from './ai.js';
import {
	setProvider,
	setModel,
	setApiKey,
	getApiKey,
	getProvider,
	getModel,
	AIProvider,
} from './config.js';

type Props = {
	onComplete: () => void;
	initialStep?: Step;
};

export type Step =
	| 'PROVIDER_SELECT'
	| 'API_KEY_CHECK'
	| 'MODEL_SELECT'
	| 'CUSTOM_MODEL_INPUT'
	| 'CONFIG_SUMMARY';

const PROVIDERS: Array<{label: string; value: AIProvider}> = [
	{label: 'Ollama (Local)', value: 'ollama'},
	{label: 'OpenAI', value: 'openai'},
	{label: 'Google Gemini', value: 'google'},
	{label: 'OpenRouter', value: 'openrouter'},
];

const PROVIDER_URLS: Record<string, string> = {
	openai: 'https://platform.openai.com/api-keys',
	google: 'https://aistudio.google.com/app/apikey',
	openrouter: 'https://openrouter.ai/keys',
};

const POPULAR_MODELS: Record<string, string[]> = {
	openai: ['gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo'],
	google: ['gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.5-pro'],
	openrouter: [
		'google/gemma-3-27b-it:free',
		'openai/gpt-oss-20b:free',
		'x-ai/grok-4.1-fast:free',
	],
};

export const Setup = ({onComplete, initialStep = 'PROVIDER_SELECT'}: Props) => {
	// State
	const [history, setHistory] = useState<Step[]>([]);
	const [currentStep, setCurrentStep] = useState<Step>(initialStep);
	const [selectedProvider, setSelectedProvider] =
		useState<AIProvider>('ollama');
	const [apiKey, setApiKeyValue] = useState('');
	const [model, setModelValue] = useState('');
	const [modelList, setModelList] = useState<
		Array<{label: string; value: string}>
	>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Navigation Helpers
	const goToStep = (step: Step) => {
		setHistory(previous => [...previous, currentStep]);
		setCurrentStep(step);
		setError(null);
	};

	const goBack = () => {
		if (history.length === 0) {
			// If at start, maybe exit? For now, just stay or call onComplete if configured
			if (getProvider() && getModel()) {
				onComplete();
			}

			return;
		}

		const previousStep = history.at(-1);
		if (previousStep) {
			setHistory(previous => previous.slice(0, -1));
			setCurrentStep(previousStep);
			setError(null);
		}
	};

	// Effects
	useEffect(() => {
		// Initialize from config if available
		const savedProvider = getProvider();
		if (savedProvider) {
			setSelectedProvider(savedProvider);
			const savedKey = getApiKey(savedProvider);
			if (savedKey) setApiKeyValue(savedKey);
			const savedModel = getModel();
			if (savedModel) setModelValue(savedModel);
		}
	}, []);

	// Load models when entering MODEL_SELECT
	useEffect(() => {
		if (currentStep === 'MODEL_SELECT') {
			if (selectedProvider === 'ollama') {
				setIsLoading(true);
				scanOllamaModels().then(models => {
					setIsLoading(false);
					if (models.length === 0) {
						setError(
							'No Ollama models found. Please ensure Ollama is running.',
						);
						setModelList([]);
					} else {
						setModelList(models.map(m => ({label: m, value: m})));
					}
				});
			} else {
				// Load popular models + Custom
				const popular = POPULAR_MODELS[selectedProvider] || [];
				const items = popular.map(m => ({label: m, value: m}));
				items.push({label: 'Enter Custom Model Name...', value: 'custom'});
				setModelList(items);
			}
		}
	}, [currentStep, selectedProvider]);

	// Handlers
	const handleProviderSelect = (item: {value: AIProvider}) => {
		const provider = item.value;
		setSelectedProvider(provider);
		setProvider(provider);

		if (provider === 'ollama') {
			goToStep('MODEL_SELECT');
		} else {
			// Check Env
			const envKeys = scanApiKeys();
			if (envKeys[provider]) {
				goToStep('MODEL_SELECT');
			} else {
				// Check Config
				const savedKey = getApiKey(provider);
				if (savedKey) {
					setApiKeyValue(savedKey);
					// We could skip to model, but maybe user wants to change key?
					// Let's go to key check, but pre-filled.
				} else {
					setApiKeyValue('');
				}

				goToStep('API_KEY_CHECK');
			}
		}
	};

	const handleApiKeySubmit = () => {
		if (!apiKey.trim()) {
			setError('API Key is required');
			return;
		}

		setApiKey(selectedProvider, apiKey);
		goToStep('MODEL_SELECT');
	};

	const handleModelSelect = (item: {value: string}) => {
		if (item.value === 'custom') {
			goToStep('CUSTOM_MODEL_INPUT');
		} else {
			setModel(item.value);
			onComplete();
		}
	};

	const handleCustomModelSubmit = () => {
		if (!model.trim()) {
			setError('Model name is required');
			return;
		}

		setModel(model);
		onComplete();
	};

	const handleConfigAction = (item: {value: string}) => {
		if (item.value === 'edit') {
			goToStep('PROVIDER_SELECT');
		} else {
			onComplete();
		}
	};

	// Global Key Handler for Back/Exit
	useInput((_input, key) => {
		if (key.escape) {
			goBack();
		}
	});

	// Renders
	const renderProviderSelect = () => (
		<Box flexDirection="column">
			<Text bold color="cyan">
				Select AI Provider:
			</Text>
			<Box marginTop={1}>
				<SelectInput
					items={PROVIDERS}
					onSelect={handleProviderSelect}
					initialIndex={PROVIDERS.findIndex(p => p.value === selectedProvider)}
				/>
			</Box>
		</Box>
	);

	const renderApiKeyCheck = () => (
		<Box flexDirection="column">
			<Text bold color="cyan">
				Configure {selectedProvider} API Key:
			</Text>
			<Box marginTop={1} marginBottom={1} flexDirection="column">
				<Text>To get an API key, visit:</Text>
				<Text color="blue" underline>
					{PROVIDER_URLS[selectedProvider]}
				</Text>
			</Box>
			<Text>Enter API Key:</Text>
			<Box borderStyle="round" borderColor={error ? 'red' : 'gray'}>
				<TextInput
					value={apiKey}
					onChange={setApiKeyValue}
					onSubmit={handleApiKeySubmit}
					mask="*"
				/>
			</Box>
			{error && <Text color="red">{error}</Text>}
			<Box marginTop={1}>
				<Text color="gray" dimColor>
					Press Enter to confirm, Esc to back
				</Text>
			</Box>
		</Box>
	);

	const renderModelSelect = () => {
		if (isLoading)
			return (
				<Text>
					<Spinner type="dots" /> Scanning models...
				</Text>
			);

		return (
			<Box flexDirection="column">
				<Text bold color="cyan">
					Select Model for {selectedProvider}:
				</Text>
				{error && (
					<Box marginBottom={1}>
						<Text color="red">{error}</Text>
					</Box>
				)}
				<Box marginTop={1}>
					<SelectInput items={modelList} onSelect={handleModelSelect} />
				</Box>
			</Box>
		);
	};

	const renderCustomModelInput = () => (
		<Box flexDirection="column">
			<Text bold color="cyan">
				Enter Custom Model Name:
			</Text>
			<Box
				marginTop={1}
				borderStyle="round"
				borderColor={error ? 'red' : 'gray'}
			>
				<TextInput
					value={model}
					onChange={setModelValue}
					onSubmit={handleCustomModelSubmit}
				/>
			</Box>
			{error && <Text color="red">{error}</Text>}
			<Box marginTop={1}>
				<Text color="gray" dimColor>
					Press Enter to confirm, Esc to back
				</Text>
			</Box>
		</Box>
	);

	const renderConfigSummary = () => {
		const currentProvider = getProvider();
		const currentModel = getModel();
		const currentKey = currentProvider ? getApiKey(currentProvider) : null;

		return (
			<Box flexDirection="column">
				<Text bold color="cyan">
					Current Configuration:
				</Text>
				<Box
					marginTop={1}
					flexDirection="column"
					borderStyle="single"
					borderColor="gray"
					padding={1}
				>
					<Text>
						Provider: <Text color="green">{currentProvider || 'Not Set'}</Text>
					</Text>
					<Text>
						Model: <Text color="green">{currentModel || 'Not Set'}</Text>
					</Text>
					<Text>
						API Key:{' '}
						<Text color="green">{currentKey ? '********' : 'Not Set'}</Text>
					</Text>
				</Box>

				<Box marginTop={1}>
					<SelectInput
						items={[
							{label: 'Edit Configuration', value: 'edit'},
							{label: 'Exit', value: 'exit'},
						]}
						onSelect={handleConfigAction}
					/>
				</Box>
			</Box>
		);
	};

	return (
		<Box
			flexDirection="column"
			padding={1}
			borderStyle="round"
			borderColor="cyan"
			width={60}
		>
			{currentStep === 'CONFIG_SUMMARY' && renderConfigSummary()}
			{currentStep === 'PROVIDER_SELECT' && renderProviderSelect()}
			{currentStep === 'API_KEY_CHECK' && renderApiKeyCheck()}
			{currentStep === 'MODEL_SELECT' && renderModelSelect()}
			{currentStep === 'CUSTOM_MODEL_INPUT' && renderCustomModelInput()}
		</Box>
	);
};
