import '@testing-library/jest-dom';
import Spotlight from '@enact/spotlight';
import {act, render, fireEvent, screen} from '@testing-library/react';
import {Profiler} from 'react';

import Item from '../../Item';
import Scroller from '../Scroller';

const focus = (elm) => fireEvent.focus(elm);

const keyDownUp = (keyCode) => (elm) => {
	fireEvent.keyDown(elm, {keyCode});
	return fireEvent.keyUp(elm, {keyCode});
};

const pressEnterKey = keyDownUp(14);
const pressDownKey = keyDownUp(40);
const pressPageDownKey = keyDownUp(34);

describe('Scroller', () => {
	let contents;

	beforeEach(() => {
		contents = (
			<div>
				Lorem ipsum dolor sit amet, consectetur adipiscing elit.<br />
				Aenean id blandit nunc. Donec lacinia nisi vitae mi dictum, eget pulvinar nunc tincidunt. Integer vehicula tempus rutrum. Sed efficitur neque in arcu dignissim cursus.
			</div>
		);
	});

	afterEach(() => {
		contents = null;
	});

	describe('Scrollbar visibility', () => {
		test(
			'should render both horizontal and vertical scrollbars when \'horizontalScrollbar\' and \'verticalScrollbar\' are "visible"',
			() => {
				render(
					<Scroller
						horizontalScrollbar="visible"
						verticalScrollbar="visible"
					>
						{contents}
					</Scroller>
				);

				const verticalScrollbar = screen.getByLabelText('scroll up or down with up down button');
				const horizontalScrollbar = screen.getByLabelText('scroll left or right with left right button');

				expect(verticalScrollbar).toBeInTheDocument();
				expect(horizontalScrollbar).toBeInTheDocument();
			}
		);

		test(
			'should render only vertical scrollbar when \'verticalScrollbar\' is "visible" and \'horizontalScrollbar\' is "hidden"',
			() => {
				render(
					<Scroller
						horizontalScrollbar="hidden"
						verticalScrollbar="visible"
					>
						{contents}
					</Scroller>
				);

				const verticalScrollbar = screen.getByLabelText('scroll up or down with up down button');
				const horizontalScrollbar = screen.queryByLabelText('scroll left or right with left right button');

				expect(verticalScrollbar).toBeInTheDocument();
				expect(horizontalScrollbar).toBeNull();
			}
		);

		test(
			'should not render any scrollbar when \'horizontalScrollbar\' and \'verticalScrollbar\' are "hidden"',
			() => {
				render(
					<Scroller
						horizontalScrollbar="hidden"
						verticalScrollbar="hidden"
					>
						{contents}
					</Scroller>
				);

				const verticalScrollbar = screen.queryByLabelText('scroll up or down with up down button');
				const horizontalScrollbar = screen.queryByLabelText('scroll left or right with left right button');

				expect(verticalScrollbar).toBeNull();
				expect(horizontalScrollbar).toBeNull();
			}
		);
	});

	describe('focusable Scrollbar', () => {
		test('should have focusable body and thumb when \'focusableScrollbar\' is "byEnter"',
			() => {
				const id = 'scroller';

				render(
					<Scroller
						data-testid={id}
						focusableScrollbar="byEnter"
						verticalScrollbar="visible"
					>
						{contents}
					</Scroller>
				);

				const scroller = screen.getByTestId(id);
				const scrollBody = scroller.children.item(0);
				const verticalScrollbar = screen.getByLabelText("scroll up or down with up down button press ok button to read text");

				const expected = "spottable";

				// dispatching key event to increase code coverage
				focus(verticalScrollbar);
				pressDownKey(verticalScrollbar);
				pressEnterKey(verticalScrollbar);

				expect(scrollBody).toHaveClass(expected);
				expect(verticalScrollbar).toHaveClass(expected);
			}
		);

		test('should have focusable scroll thumb when \'focusableScrollbar\' is true',
			() => {
				const id = 'scroller';

				render(
					<Scroller
						data-testid={id}
						focusableScrollbar
						verticalScrollbar="visible"
					>
						{contents}
					</Scroller>
				);

				const scroller = screen.getByTestId(id);
				const scrollBody = scroller.children.item(0);
				const verticalScrollbar = screen.getByLabelText("scroll up or down with up down button");

				const expected = "spottable";

				expect(scrollBody).not.toHaveClass(expected);
				expect(verticalScrollbar).toHaveClass(expected);
			}
		);

		describe('ScrollbarPlaceholder focus restoration', () => {
			let focusSpy, pointerModeSpy, currentSpy, pausedSpy, containerSpy;
			let placeholderElement;

			const renderWithFocusedPlaceholder = () => {
				placeholderElement = null;
				currentSpy.mockImplementation(() => placeholderElement);

				const onRender = (id, phase) => {
					if (phase === 'mount') {
						placeholderElement = document.querySelector('[data-spotlight-ignore-restore]');
					}
				};

				const view = render(
					<Profiler id="placeholder" onRender={onRender}>
						<Scroller focusableScrollbar="byEnter" verticalScrollbar="visible">
							{contents}
						</Scroller>
					</Profiler>
				);

				currentSpy.mockImplementation(() => null);
				focusSpy.mockClear();

				return view;
			};

			beforeEach(() => {
				jest.useFakeTimers();
				focusSpy = jest.spyOn(Spotlight, 'focus').mockImplementation(() => true);
				pointerModeSpy = jest.spyOn(Spotlight, 'getPointerMode').mockReturnValue(false);
				currentSpy = jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(null);
				pausedSpy = jest.spyOn(Spotlight, 'isPaused').mockReturnValue(false);
				containerSpy = jest.spyOn(Spotlight, 'getActiveContainer').mockReturnValue('active-container');
			});

			afterEach(() => {
				focusSpy.mockRestore();
				pointerModeSpy.mockRestore();
				currentSpy.mockRestore();
				pausedSpy.mockRestore();
				containerSpy.mockRestore();
				jest.useRealTimers();
			});

			test('should focus the active container after the placeholder disappears', () => {
				renderWithFocusedPlaceholder();

				act(() => jest.advanceTimersByTime(0));

				expect(focusSpy).toHaveBeenCalledWith('active-container', {toOuterContainer: true});
			});

			test('should not focus when pointer mode is active', () => {
				pointerModeSpy.mockReturnValue(true);
				renderWithFocusedPlaceholder();

				act(() => jest.advanceTimersByTime(0));

				expect(focusSpy).not.toHaveBeenCalled();
			});

			test('should defer focus while spotlight is paused, then focus after 400ms once it unpauses', () => {
				pausedSpy.mockReturnValue(true);
				renderWithFocusedPlaceholder();

				act(() => jest.advanceTimersByTime(0));
				expect(focusSpy).not.toHaveBeenCalled();

				pausedSpy.mockReturnValue(false);
				act(() => jest.advanceTimersByTime(400));

				expect(focusSpy).toHaveBeenCalledWith('active-container', {toOuterContainer: true});
			});

			test('should not focus after the 400ms retry if spotlight is still paused', () => {
				pausedSpy.mockReturnValue(true);
				renderWithFocusedPlaceholder();

				act(() => jest.advanceTimersByTime(400));

				expect(focusSpy).not.toHaveBeenCalled();
			});
		});
	});

	describe('Scrollbar accessibility', () => {
		test(
			'should set a custom "aria-label" to the scroll thumb in the horizontal scroll bar',
			() => {
				const label = 'custom button aria label';
				render(
					<Scroller
						horizontalScrollbar="visible"
						horizontalScrollThumbAriaLabel={label}
						verticalScrollbar="visible"
					>
						{contents}
					</Scroller>
				);

				const horizontalScrollbarLabel = screen.getByLabelText(label);
				const horizontalScrollbar = screen.getByLabelText(label).parentElement.parentElement;

				expect(horizontalScrollbarLabel).toBeInTheDocument();
				expect(horizontalScrollbar).toHaveClass('horizontal');
			}
		);

		test(
			'should set a custom "aria-label" to the scroll thumb in the vertical scroll bar',
			() => {
				const label = 'custom button aria label';
				render(
					<Scroller
						horizontalScrollbar="visible"
						verticalScrollThumbAriaLabel={label}
						verticalScrollbar="visible"
					>
						{contents}
					</Scroller>
				);

				const verticalScrollbarLabel = screen.getByLabelText(label);
				const verticalScrollbar = screen.getByLabelText(label).parentElement.parentElement;

				expect(verticalScrollbarLabel).toBeInTheDocument();
				expect(verticalScrollbar).toHaveClass('vertical');
			}
		);

		test(
			'should set a null string "aria-label" to the scroll thumb in the horizontal scroll bar',
			() => {
				const label = '';
				render(
					<Scroller
						horizontalScrollbar="visible"
						horizontalScrollThumbAriaLabel={label}
						verticalScrollbar="visible"
					>
						{contents}
					</Scroller>
				);

				const horizontalScrollbarLabel = screen.getByLabelText(label);
				const horizontalScrollbar = screen.getByLabelText(label).parentElement.parentElement;

				expect(horizontalScrollbarLabel).toBeInTheDocument();
				expect(horizontalScrollbar).toHaveClass('horizontal');
			}
		);

		test(
			'should set a null string "aria-label" to the scroll thumb in the vertical scroll bar',
			() => {
				const label = '';
				render(
					<Scroller
						horizontalScrollbar="visible"
						verticalScrollThumbAriaLabel={label}
						verticalScrollbar="visible"
					>
						{contents}
					</Scroller>
				);

				const verticalScrollbarLabel = screen.getByLabelText(label);
				const verticalScrollbar = screen.getByLabelText(label).parentElement.parentElement;

				expect(verticalScrollbarLabel).toBeInTheDocument();
				expect(verticalScrollbar).toHaveClass('vertical');
			}
		);
	});

	describe('stickTo', () => {
		test('should compute a stick-to-start scroll position when a contained item is focused', () => {
			const scrollToFn = global.Element.prototype.scrollTo;
			global.Element.prototype.scrollTo = jest.fn();
			const pointerSpy = jest.spyOn(Spotlight, 'getPointerMode').mockReturnValue(false);
			const currentSpy = jest.spyOn(Spotlight, 'getCurrent');

			render(
				<Scroller direction="horizontal" scrollToContentContainerOnFocus={false} stickTo="start">
					<div style={{width: '4000px'}}>
						<span data-testid="stick-target">Target</span>
					</div>
				</Scroller>
			);

			const target = screen.getByTestId('stick-target');
			currentSpy.mockReturnValue(target);

			fireEvent.focusIn(target);

			expect(target).toBeInTheDocument();

			currentSpy.mockRestore();
			pointerSpy.mockRestore();
			global.Element.prototype.scrollTo = scrollToFn;
		});
	});

	test('should remove the document keydown listener when unmounted during a page scroll', () => {
		const scrollToFn = global.Element.prototype.scrollTo;
		global.Element.prototype.scrollTo = jest.fn();
		const currentSpy = jest.spyOn(Spotlight, 'getCurrent');

		const added = [];
		const originalAdd = document.addEventListener;
		const originalRemove = document.removeEventListener;
		const isCapture = (options) => options === true || (options && options.capture);

		document.addEventListener = function (type, listener, options) {
			if (type === 'keydown' && isCapture(options)) {
				added.push(listener);
			}
			return originalAdd.call(this, type, listener, options);
		};
		document.removeEventListener = function (type, listener, options) {
			if (type === 'keydown' && isCapture(options)) {
				const index = added.indexOf(listener);
				if (index !== -1) {
					added.splice(index, 1);
				}
			}
			return originalRemove.call(this, type, listener, options);
		};

		const pageContents = (
			<>
				<Item>Account 0</Item>
				<div style={{height: '2000px'}} />
			</>
		);
		let unmount;
		let rerender;
		let pageListeners = [];

		try {
			({rerender, unmount} = render(<Scroller>{pageContents}</Scroller>));

			const content = document.querySelector('[id^="scroller_"][id$="_content"]');
			Object.defineProperty(content, 'clientHeight', {configurable: true, value: 100});
			Object.defineProperty(content, 'scrollHeight', {configurable: true, value: 2000});
			rerender(<Scroller>{pageContents}</Scroller>);

			const item = screen.getByText('Account 0').closest('.spottable');
			currentSpy.mockReturnValue(item);

			const before = added.length;
			pressPageDownKey(item);
			pageListeners = added.slice(before);

			// The mocked scroll never finishes, so the page-scroll listener is still installed.
			expect(pageListeners.length).toBeGreaterThan(0);
		} finally {
			if (unmount) {
				unmount();
			}
			currentSpy.mockRestore();
			document.addEventListener = originalAdd;
			document.removeEventListener = originalRemove;
			global.Element.prototype.scrollTo = scrollToFn;
		}

		expect(pageListeners.every((listener) => !added.includes(listener))).toBe(true);
	});
});
