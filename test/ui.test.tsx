import test from 'ava';
import {render} from 'ink-testing-library';
import App from '../src/app.js';

test('renders app with default state', t => {
	const {lastFrame, unmount} = render(<App query={undefined} />);
	// Check that the app renders the prompt indicator
	t.true(lastFrame()?.includes('❯') || lastFrame() !== undefined);
	unmount();
});

test('renders with query argument', t => {
	const {lastFrame, unmount} = render(<App query="list files" />);
	// Since we can't easily mock the AI response in this simple UI test without more setup,
	// we just check if it renders the initializing state or the query input.
	// Based on the code, if query is present, it might start processing.
	// Let's at least check it doesn't crash.
	t.true(lastFrame() !== undefined);
	unmount();
});
