export interface TerminalContext {
	cwd: string;
	shell: string;
	os: string;
	history: string[];
}

export interface AIResponse {
	command: string;
	explanation?: string;
}
