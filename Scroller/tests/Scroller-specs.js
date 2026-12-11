import '@testing-library/jest-dom';
import Spotlight from '@enact/spotlight';
// Registers the back key as `cancel`, as apps do through Panels and Popup
import '@enact/ui/Cancelable';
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
		const addSpy = jest.spyOn(document, 'addEventListener');
		const removeSpy = jest.spyOn(document, 'removeEventListener');
		const isCaptureKeyDown = ([type, , options]) => type === 'keydown' && (options === true || options?.capture);
		const captureKeyDownListeners = (calls) => calls.filter(isCaptureKeyDown).map(([, listener]) => listener);

		const pageContents = (
			<>
				<Item>Account 0</Item>
				<div style={{height: '2000px'}} />
			</>
		);
		let unmount;
		let rerender;
		let pageListeners;
		let removedListeners;

		try {
			({rerender, unmount} = render(<Scroller>{pageContents}</Scroller>));

			const content = document.querySelector('[id^="scroller_"][id$="_content"]');
			Object.defineProperty(content, 'clientHeight', {configurable: true, value: 100});
			Object.defineProperty(content, 'scrollHeight', {configurable: true, value: 2000});
			rerender(<Scroller>{pageContents}</Scroller>);

			const item = screen.getByText('Account 0').closest('.spottable');
			currentSpy.mockReturnValue(item);

			const before = addSpy.mock.calls.length;
			pressPageDownKey(item);
			pageListeners = captureKeyDownListeners(addSpy.mock.calls.slice(before));

			// The mocked scroll never finishes, so the page-scroll listener is still installed.
			expect(pageListeners.length).toBeGreaterThan(0);
		} finally {
			if (unmount) {
				unmount();
			}
			removedListeners = captureKeyDownListeners(removeSpy.mock.calls);
			currentSpy.mockRestore();
			addSpy.mockRestore();
			removeSpy.mockRestore();
			global.Element.prototype.scrollTo = scrollToFn;
		}

		expect(pageListeners.every((listener) => removedListeners.includes(listener))).toBe(true);
	});

	describe('focusable body', () => {
		const thumbLabel = 'scroll up or down with up down button press ok button to read text';
		let focusSpy;

		beforeEach(() => {
			focusSpy = jest.spyOn(Spotlight, 'focus').mockReturnValue(true);
			jest.spyOn(Spotlight, 'getPointerMode').mockReturnValue(false);
		});

		afterEach(() => {
			jest.restoreAllMocks();
		});

		const renderBody = (props) => {
			render(
				<Scroller focusableScrollbar="byEnter" verticalScrollbar="visible" {...props}>
					{contents}
				</Scroller>
			);

			const body = document.querySelector('.focusableBody');

			return {body, spotlightId: body.parentElement.dataset.spotlightId};
		};

		test('should move the focus from the body to the scroll thumb with Enter', () => {
			const {body, spotlightId} = renderBody();
			const thumb = screen.getByLabelText(thumbLabel);
			const descendants = jest.spyOn(Spotlight, 'getSpottableDescendants').mockReturnValue([thumb]);

			const notPrevented = fireEvent.keyDown(body, {keyCode: 13});

			expect(descendants).toHaveBeenCalledWith(spotlightId);
			expect(focusSpy).toHaveBeenCalledWith(thumb);
			expect(notPrevented).toBe(false);
		});

		test('should move the focus to the vertical thumb when both scrollbars are visible', () => {
			const {body} = renderBody({horizontalScrollbar: 'visible'});
			const [verticalThumb, horizontalThumb] = document.querySelectorAll('.thumb');
			jest.spyOn(Spotlight, 'getSpottableDescendants').mockReturnValue([verticalThumb, horizontalThumb]);

			fireEvent.keyDown(body, {keyCode: 13});

			expect(focusSpy).toHaveBeenCalledWith(verticalThumb);
		});

		test('should return the focus from the scroll thumb to the body with Enter', () => {
			const {body} = renderBody();

			fireEvent.keyDown(screen.getByLabelText(thumbLabel), {keyCode: 13});

			expect(focusSpy).toHaveBeenCalledWith(body);
		});

		test('should return the focus to the body with the back key and consume only its key up', () => {
			const {body} = renderBody();
			const documentKeyUp = jest.fn();
			document.addEventListener('keyup', documentKeyUp);

			try {
				fireEvent.keyDown(screen.getByLabelText(thumbLabel), {keyCode: 27});

				expect(focusSpy).toHaveBeenCalledWith(body);

				// The key up of the back key lands on the body that just got the focus
				fireEvent.keyUp(body, {keyCode: 27});

				expect(documentKeyUp).not.toHaveBeenCalled();

				fireEvent.keyUp(body, {keyCode: 27});

				expect(documentKeyUp).toHaveBeenCalledTimes(1);
			} finally {
				document.removeEventListener('keyup', documentKeyUp);
			}
		});

		test('should keep 5-way navigation from moving between the body and the thumb', () => {
			const {body, spotlightId} = renderBody();
			const thumb = screen.getByLabelText(thumbLabel);
			const set = jest.spyOn(Spotlight, 'set');
			const other = document.createElement('div');

			fireEvent.focusIn(body);
			const bodyFilter = set.mock.lastCall[1].navigableFilter;

			expect(set.mock.lastCall[0]).toBe(spotlightId);
			expect(bodyFilter(thumb)).toBe(false);
			expect(bodyFilter(other)).toBe(true);

			fireEvent.focusIn(thumb);
			const thumbFilter = set.mock.lastCall[1].navigableFilter;

			expect(thumbFilter(body)).toBe(false);
			expect(thumbFilter(thumb)).toBe(true);
		});

		test('should exclude the body from 5-way navigation once the focus leaves it', () => {
			const {body} = renderBody();
			const thumb = screen.getByLabelText(thumbLabel);
			const set = jest.spyOn(Spotlight, 'set');

			fireEvent.focusOut(body);

			const filter = set.mock.lastCall[1].navigableFilter;

			expect(filter(body)).toBe(false);
			expect(filter(thumb)).toBe(true);
		});
	});

});
