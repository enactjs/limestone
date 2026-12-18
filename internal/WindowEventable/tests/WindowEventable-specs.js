import '@testing-library/jest-dom';
import {fireEvent, render, screen} from '@testing-library/react';

import WindowEventable from '../WindowEventable';

const Base = (props) => <div data-testid="base" {...props} />;

describe('WindowEventable', () => {
	test('should call a configured function with the event and the props for window events', () => {
		const handleKeyDown = jest.fn();
		const Component = WindowEventable({onKeyDown: handleKeyDown}, Base);

		render(<Component title="keys" />);
		fireEvent.keyDown(window, {keyCode: 13});

		expect(handleKeyDown).toHaveBeenCalledTimes(1);
		expect(handleKeyDown.mock.calls[0][0]).toMatchObject({type: 'keydown', keyCode: 13});
		expect(handleKeyDown.mock.calls[0][1]).toMatchObject({title: 'keys'});
	});

	test('should forward window events to the prop named by a string config value', () => {
		const handleWindowKeyDown = jest.fn();
		const Component = WindowEventable({onKeyDown: 'onWindowKeyDown'}, Base);

		render(<Component onWindowKeyDown={handleWindowKeyDown} />);
		fireEvent.keyDown(window, {keyCode: 13});

		expect(handleWindowKeyDown).toHaveBeenCalledTimes(1);
		expect(handleWindowKeyDown.mock.calls[0][0]).toMatchObject({type: 'keydown', keyCode: 13});
	});

	test('should forward window events to the current prop when it changes after mount', () => {
		const firstHandler = jest.fn();
		const secondHandler = jest.fn();
		const Component = WindowEventable({onKeyDown: 'onWindowKeyDown'}, Base);

		const {rerender} = render(<Component onWindowKeyDown={firstHandler} />);
		rerender(<Component onWindowKeyDown={secondHandler} />);
		fireEvent.keyDown(window, {keyCode: 13});

		expect(firstHandler).not.toHaveBeenCalled();
		expect(secondHandler).toHaveBeenCalledTimes(1);
		expect(secondHandler.mock.calls[0][0]).toMatchObject({type: 'keydown', keyCode: 13});
	});

	test('should not throw when the prop named by a string config value is not set', () => {
		const Component = WindowEventable({onKeyDown: 'onWindowKeyDown'}, Base);

		render(<Component />);

		expect(() => fireEvent.keyDown(window, {keyCode: 13})).not.toThrow();
	});

	test('should not pass the prop named by a string config value to the wrapped component', () => {
		const Wrapped = jest.fn(() => <div />);
		const Component = WindowEventable({onKeyDown: 'onWindowKeyDown'}, Wrapped);

		render(<Component onWindowKeyDown={() => {}} title="keys" />);
		const wrappedProps = Wrapped.mock.calls[0][0];

		expect(wrappedProps).not.toHaveProperty('onWindowKeyDown');
		expect(wrappedProps).toHaveProperty('title', 'keys');
	});

	test('should call a configured function with the current props when they change after mount', () => {
		const handleKeyDown = jest.fn();
		const Component = WindowEventable({onKeyDown: handleKeyDown}, Base);

		const {rerender} = render(<Component title="a" />);
		rerender(<Component title="b" />);
		fireEvent.keyDown(window, {keyCode: 13});

		expect(handleKeyDown).toHaveBeenCalledTimes(1);
		expect(handleKeyDown.mock.calls[0][1]).toMatchObject({title: 'b'});
	});

	test('should listen on the document when `globalNode` is "document"', () => {
		const handleClick = jest.fn();
		const Component = WindowEventable({globalNode: 'document', onClick: handleClick}, Base);

		render(<Component />);
		fireEvent.click(document);

		expect(handleClick).toHaveBeenCalledTimes(1);
	});

	test('should stop listening when unmounted', () => {
		const handleKeyDown = jest.fn();
		const Component = WindowEventable({onKeyDown: handleKeyDown}, Base);

		const {unmount} = render(<Component />);
		unmount();
		fireEvent.keyDown(window, {keyCode: 13});

		expect(handleKeyDown).not.toHaveBeenCalled();
	});

	test('should not pass the configured event props to the wrapped component', () => {
		const Component = WindowEventable({onKeyDown: () => {}}, Base);

		render(<Component onKeyDown={() => {}} />);
		const base = screen.getByTestId('base');

		expect(base.onkeydown).toBeNull();
	});
});
