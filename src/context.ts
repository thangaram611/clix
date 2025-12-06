import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import osName from 'os-name';
import defaultShell from 'default-shell';
import {TerminalContext} from './types.js';

export const getContext = (): TerminalContext => {
	const cwd = process.cwd();
	const shell = process.env['SHELL'] || defaultShell;
	const osInfo = osName();

	const history = getHistory(shell);

	return {
		cwd,
		shell,
		os: osInfo,
		history,
	};
};

const getHistory = (shell: string): string[] => {
	const homeDir = os.homedir();
	let historyFile = '';

	if (shell.includes('zsh')) {
		historyFile = path.join(homeDir, '.zsh_history');
	} else if (shell.includes('bash')) {
		historyFile = path.join(homeDir, '.bash_history');
	}

	if (historyFile && fs.existsSync(historyFile)) {
		try {
			const content = fs.readFileSync(historyFile, 'utf-8');
			return content
				.split('\n')
				.filter(Boolean)
				.filter(
					line =>
						!line.trim().startsWith('aiterm') &&
						!line.trim().includes(';aiterm'),
				)
				.slice(-20);
		} catch (error) {
			return [];
		}
	}

	return [];
};
