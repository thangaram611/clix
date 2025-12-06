export const cleanJsonOutput = (text: string): string => {
	let cleaned = text.trim();
	// Remove markdown code block start
	cleaned = cleaned.replace(/^```json\s*/, '').replace(/^```\s*/, '');
	// Remove markdown code block end
	cleaned = cleaned.replace(/\s*```$/, '');
	return cleaned;
};
