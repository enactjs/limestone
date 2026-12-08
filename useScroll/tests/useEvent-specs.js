import '@testing-library/jest-dom';
import {createEvent, fireEvent, render, screen} from '@testing-library/react';

import Scroller from '../../Scroller';
// `useEventMouse` uses no React hooks, so it can be called outside a component here
import {useEventMouse as getMouseHandlers} from '../useEvent';

const setup = ({canScroll = true, ...props} = {}) => {
	const setContainerDisabled = jest.fn();
	const instances = {
		themeScrollContentHandle: {current: {setContainerDisabled}},
		scrollContainerHandle: {
			current: {
				canScrollHorizontally: () => canScroll,
				canScrollVertically: () => canScroll,
				getScrollBounds: () => ({})
			}
		}
	};

	return {setContainerDisabled, ...getMouseHandlers(props, instances)};
};

describe('useScroll useEventMouse', () => {
	describe('handleMouseDown', () => {
		test('should call `preventDefault` and not re-enable the container when \'data-spotlight-container-disabled\' is set', () => {
			const preventDefault = jest.fn();
			const {handleMouseDown, setContainerDisabled} = setup({'data-spotlight-container-disabled': true, scrollMode: 'native'});

			handleMouseDown({preventDefault});

			expect(preventDefault).toHaveBeenCalled();
			expect(setContainerDisabled).not.toHaveBeenCalled();
		});

		test('should re-enable the container when \'scrollMode\' is "native"', () => {
			const preventDefault = jest.fn();
			const {handleMouseDown, setContainerDisabled} = setup({scrollMode: 'native'});

			handleMouseDown({preventDefault});

			expect(setContainerDisabled).toHaveBeenCalledWith(false);
			expect(preventDefault).not.toHaveBeenCalled();
		});

		test('should do nothing when \'scrollMode\' is "translate"', () => {
			const preventDefault = jest.fn();
			const {handleMouseDown, setContainerDisabled} = setup({scrollMode: 'translate'});

			handleMouseDown({preventDefault});

			expect(setContainerDisabled).not.toHaveBeenCalled();
			expect(preventDefault).not.toHaveBeenCalled();
		});
	});

	describe('handleFlick', () => {
		test('should disable the container when it can scroll in the flick direction', () => {
			const {handleFlick, setContainerDisabled} = setup({scrollMode: 'native'});

			handleFlick({direction: 'vertical'});

			expect(setContainerDisabled).toHaveBeenCalledWith(true);
		});

		test('should not disable the container when it cannot scroll', () => {
			const {handleFlick, setContainerDisabled} = setup({canScroll: false, scrollMode: 'native'});

			handleFlick({direction: 'vertical'});

			expect(setContainerDisabled).not.toHaveBeenCalled();
		});

		test('should not touch the container when \'data-spotlight-container-disabled\' is set', () => {
			const {handleFlick, setContainerDisabled} = setup({'data-spotlight-container-disabled': true, scrollMode: 'native'});

			handleFlick({direction: 'vertical'});

			expect(setContainerDisabled).not.toHaveBeenCalled();
		});
	});
});

describe('useScroll mouse down on Scroller', () => {
	const contents = <div>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</div>;
	let scrollToFn;

	beforeEach(() => {
		// jsdom does not implement `Element.scrollTo`, which `stop()` calls in native mode
		scrollToFn = global.Element.prototype.scrollTo;
		global.Element.prototype.scrollTo = jest.fn();
	});

	afterEach(() => {
		global.Element.prototype.scrollTo = scrollToFn;
	});

	test('should re-enable the spotlight container on mouse down when \'scrollMode\' is "native"', () => {
		render(<Scroller scrollMode="native">{contents}</Scroller>);

		const content = screen.getByText(/Lorem ipsum/).closest('[data-spotlight-container-disabled]');
		content.setAttribute('data-spotlight-container-disabled', 'true');

		fireEvent.mouseDown(content);

		expect(content).toHaveAttribute('data-spotlight-container-disabled', 'false');
	});

	test('should prevent default on mouse down when \'spotlightDisabled\' is set', () => {
		render(<Scroller scrollMode="native" spotlightDisabled>{contents}</Scroller>);

		const content = screen.getByText(/Lorem ipsum/);
		const mouseDown = createEvent.mouseDown(content);

		fireEvent(content, mouseDown);

		expect(mouseDown.defaultPrevented).toBe(true);
	});

	test('should not prevent default on mouse down when \'spotlightDisabled\' is not set', () => {
		render(<Scroller scrollMode="native">{contents}</Scroller>);

		const content = screen.getByText(/Lorem ipsum/);
		const mouseDown = createEvent.mouseDown(content);

		fireEvent(content, mouseDown);

		expect(mouseDown.defaultPrevented).toBe(false);
	});
});
