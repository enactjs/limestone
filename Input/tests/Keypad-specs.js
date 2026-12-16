import '@testing-library/jest-dom';
import {fireEvent, render} from '@testing-library/react';

import Keypad from '../Keypad';

describe('Keypad Specs', () => {
	test('should call onAdd for a top row number key', () => {
		const onAdd = jest.fn();
		render(<Keypad onAdd={onAdd} />);

		fireEvent.keyDown(window, {keyCode: 49, key: '1'});

		expect(onAdd).toHaveBeenCalledTimes(1);
	});

	test('should call onAdd for a numpad number key when NumLock is on', () => {
		const onAdd = jest.fn();
		render(<Keypad onAdd={onAdd} />);

		fireEvent.keyDown(window, {keyCode: 97, key: '1', location: 3});
		fireEvent.keyDown(window, {keyCode: 105, key: '9', location: 3});

		expect(onAdd).toHaveBeenCalledTimes(2);
	});

	test('should not call onAdd for a numpad navigation key when NumLock is off', () => {
		const onAdd = jest.fn();
		render(<Keypad onAdd={onAdd} />);

		fireEvent.keyDown(window, {keyCode: 35, key: 'End', location: 3});

		expect(onAdd).not.toHaveBeenCalled();
	});
});
