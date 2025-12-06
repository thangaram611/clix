import test from 'ava';
import {scanApiKeys} from '../src/ai.js';

test('scanApiKeys detects environment variables', t => {
	// Save original env
	const originalEnv = process.env;

	// Mock env
	process.env = {...originalEnv, OPENAI_API_KEY: 'test-key'};

	const keys = scanApiKeys();
	t.is(keys['openai'], 'Found in Environment');
	t.falsy(keys['google']);

	// Restore env
	process.env = originalEnv;
});

test('scanApiKeys returns empty object if no keys found', t => {
	const originalEnv = process.env;
	process.env = {}; // Clear all env vars for this test
	const keys = scanApiKeys();
	t.deepEqual(keys, {});
	process.env = originalEnv;
});
