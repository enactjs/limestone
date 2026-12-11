import '@testing-library/jest-dom';
import Spotlight from '@enact/spotlight';
import ri from '@enact/ui/resolution';
import {act, createEvent, fireEvent, render, screen} from '@testing-library/react';

import {SharedState} from '../../internal/SharedStateDecorator';
import Item from '../../Item';
import Scroller from '../../Scroller';

const keyDown = (node, keyCode, init) => fireEvent.keyDown(node, {keyCode, ...init});

const mockRect = (node, {left = 0, top = 0, width = 0, height = 0}) => {
	node.getBoundingClientRect = () => ({left, top, width, height, right: left + width, bottom: top + height, x: left, y: top});
	return node;
};

const defineValues = (node, values) => {
	Object.entries(values).forEach(([key, value]) => {
		Object.defineProperty(node, key, {configurable: true, writable: true, value});
	});
};

// jsdom has no layout, so the content gets its sizes here; a 500px viewport over 1500px of content
// can scroll vertically by default
const verticalLayout = {clientHeight: 500, clientWidth: 500, scrollHeight: 1500, scrollWidth: 500};
const horizontalLayout = {clientHeight: 500, clientWidth: 500, scrollHeight: 500, scrollWidth: 1500};

const renderScroller = (props = {}, children = <div>Content</div>, layout = verticalLayout) => {
	const scroller = (extraProps) => <Scroller data-testid="scroller" {...props} {...extraProps}>{children}</Scroller>;
	const view = render(scroller());
	const content = document.querySelector('[id^="scroller_"][id$="_content"]');

	defineValues(content, {...layout, scrollLeft: 0, scrollTop: 0});
	mockRect(content, {width: layout.clientWidth, height: layout.clientHeight});
	// Re-rendering measures the content again and shows the scrollbars it needs
	view.rerender(scroller());

	return {...view, content, scroller: screen.getByTestId('scroller'), rerenderScroller: (extraProps) => view.rerender(scroller(extraProps))};
};

// Lets the scroller know about a scroll position as the browser would report it
const emitScroll = (content, {scrollLeft = 0, scrollTop = 0}) => {
	defineValues(content, {scrollLeft, scrollTop});
	fireEvent.scroll(content);
};

describe('limestone useScroll', () => {
	let scrollTo;
	let scrollToFn;

	beforeEach(() => {
		jest.useFakeTimers();
		// jsdom does not implement `Element.scrollTo`
		scrollToFn = global.Element.prototype.scrollTo;
		scrollTo = jest.fn();
		global.Element.prototype.scrollTo = scrollTo;
		jest.spyOn(Spotlight, 'getPointerMode').mockReturnValue(false);
	});

	afterEach(() => {
		act(() => jest.runOnlyPendingTimers());
		jest.useRealTimers();
		jest.restoreAllMocks();
		global.Element.prototype.scrollTo = scrollToFn;
	});

	describe('scrollbar track click', () => {
		const clickTrack = (track, offsetY) => {
			const ev = createEvent.click(track);
			Object.defineProperty(ev, 'offsetY', {value: offsetY});
			fireEvent(track, ev);
			return ev;
		};

		const setup = (props) => {
			const view = renderScroller({focusableScrollbar: true, ...props});
			const track = view.scroller.querySelector('.scrollbarTrack');
			defineValues(track.children[0], {offsetHeight: 100, offsetTop: 200});
			scrollTo.mockClear();

			return {...view, track};
		};

		test('should page down when the track below the thumb is clicked', () => {
			const {track} = setup();

			const ev = clickTrack(track, 400);

			expect(ev.defaultPrevented).toBe(true);
			expect(scrollTo).toHaveBeenCalledWith({left: 0, top: 330, behavior: 'smooth'});
		});

		test('should page up when the track above the thumb is clicked', () => {
			const {content, track} = setup();
			emitScroll(content, {scrollTop: 600});

			clickTrack(track, 50);

			expect(scrollTo).toHaveBeenCalledWith({left: 0, top: 270, behavior: 'smooth'});
		});

		test('should not scroll when the thumb itself is clicked', () => {
			const {track} = setup();

			const ev = clickTrack(track, 250);

			expect(ev.defaultPrevented).toBe(false);
			expect(scrollTo).not.toHaveBeenCalled();
		});

		test('should not scroll by a track click when the scrollbar is not focusable', () => {
			const {track} = setup({focusableScrollbar: false});

			clickTrack(track, 400);

			expect(scrollTo).not.toHaveBeenCalled();
		});
	});

	describe('scrollbar thumb keys', () => {
		const setup = (props, layout) => {
			const view = renderScroller({focusableScrollbar: true, ...props}, <div>Content</div>, layout);
			const thumb = view.scroller.querySelector('.scrollbarTrack .thumb');
			// jsdom gives the track no size, so the thumb would fill the whole track as if nothing could scroll
			thumb.parentElement.style.setProperty('--scrollbar-thumb-size-ratio', '0.3');
			scrollTo.mockClear();

			return {...view, alert: view.scroller.querySelector('[role="alert"]'), thumb, track: thumb.parentElement};
		};

		test('should scroll down a step and announce it when down is pressed on the thumb', () => {
			const {alert, thumb} = setup();

			const notPrevented = keyDown(thumb, 40);

			expect(notPrevented).toBe(false);
			expect(scrollTo).toHaveBeenCalledWith({left: 0, top: 100, behavior: 'smooth'});
			expect(alert).toHaveAttribute('aria-label', 'DOWN');
		});

		test('should scroll down a page when page down is pressed on the thumb', () => {
			const {thumb} = setup();

			keyDown(thumb, 34);

			expect(scrollTo).toHaveBeenCalledWith({left: 0, top: 330, behavior: 'smooth'});
		});

		test('should not scroll up when the thumb is already at the top', () => {
			const {alert, thumb} = setup();

			keyDown(thumb, 38);

			expect(scrollTo).not.toHaveBeenCalled();
			expect(alert).toHaveAttribute('aria-label', 'UP');
		});

		test('should announce the bottom once a held key scrolls the thumb to the end', () => {
			const {alert, thumb, track} = setup();

			keyDown(thumb, 40, {repeat: true});
			track.style.setProperty('--scrollbar-thumb-progress-ratio', '1');
			act(() => jest.advanceTimersByTime(500));

			expect(alert).toHaveAttribute('aria-label', 'DOWNMOST');
		});

		test('should scroll right with the right key on a horizontal thumb but ignore page keys', () => {
			const {thumb} = setup({direction: 'horizontal'}, horizontalLayout);

			keyDown(thumb, 34);

			expect(scrollTo).not.toHaveBeenCalled();

			keyDown(thumb, 39);

			expect(scrollTo).toHaveBeenCalledWith({left: 100, top: 0, behavior: 'smooth'});
		});
	});

	describe('overscroll effect', () => {
		const translate = (content) => content.style.getPropertyValue('--scroll-overscroll-translate-vertical');

		test('should pull the content down and release it when the wheel scrolls up at the top', () => {
			const {content} = renderScroller();

			fireEvent.wheel(content, {deltaY: -100});

			expect(translate(content)).toBe(`translateY(${0.5 * ri.scale(180)}px)`);

			act(() => jest.advanceTimersByTime(220));

			expect(translate(content)).toBe('translateY(0px)');
		});

		test('should bounce the content when page up is pressed at the top', () => {
			const {content} = renderScroller({overscrollEffectOn: {pageKey: true}}, <Item>Item</Item>);
			const item = screen.getByText('Item').closest('.spottable');
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(item);

			keyDown(item, 33);

			expect(translate(content)).toBe(`translateY(${0.5 * ri.scale(180)}px)`);
		});
	});

	describe('focus', () => {
		const focusItem = (item) => {
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(item);
			fireEvent.focusIn(item);
		};

		const renderItems = (props, layout) => {
			const view = renderScroller(props, (
				<>
					<div data-testid="item">Item</div>
					<div data-spotlight-container data-spotlight-id="group" data-testid="group">
						<div data-testid="grouped">Grouped</div>
					</div>
				</>
			), layout);
			scrollTo.mockClear();

			return view;
		};

		test('should scroll down to show a focused item below the viewport', () => {
			renderItems();
			const item = mockRect(screen.getByTestId('item'), {top: 600, height: 100, width: 100});

			focusItem(item);

			// Brings the bottom of the item into view and leaves room for the affordance
			expect(scrollTo).toHaveBeenCalledWith({left: 0, top: 200 + ri.scale(48), behavior: 'smooth'});
		});

		test('should scroll up to show a focused item above the viewport', () => {
			const {content} = renderItems();
			emitScroll(content, {scrollTop: 600});
			const item = mockRect(screen.getByTestId('item'), {top: -300, height: 100, width: 100});

			focusItem(item);

			expect(scrollTo).toHaveBeenCalledWith({left: 0, top: 300, behavior: 'smooth'});
		});

		test('should scroll to the very top when the focused item is close to it', () => {
			const {content} = renderItems();
			emitScroll(content, {scrollTop: 600});
			const item = mockRect(screen.getByTestId('item'), {top: -580, height: 100, width: 100});

			focusItem(item);

			expect(scrollTo).toHaveBeenCalledWith({left: 0, top: 0, behavior: 'smooth'});
		});

		test('should bring the whole spotlight container of the focused item into view when it fits', () => {
			renderItems({scrollToContentContainerOnFocus: false});
			mockRect(screen.getByTestId('group'), {top: 600, height: 200, width: 100});
			const item = mockRect(screen.getByTestId('grouped'), {top: 650, height: 50, width: 100});

			focusItem(item);

			expect(scrollTo).toHaveBeenCalledWith({left: 0, top: 300 + ri.scale(48), behavior: 'smooth'});
		});

		test('should scroll right just enough to show a focused item beyond the right edge', () => {
			renderItems({direction: 'horizontal'}, horizontalLayout);
			const item = mockRect(screen.getByTestId('item'), {left: 600, height: 100, width: 100});

			focusItem(item);

			expect(scrollTo).toHaveBeenCalledWith({left: 200, top: 0, behavior: 'smooth'});
		});

		test('should scroll left to show a focused item beyond the left edge', () => {
			const {content} = renderItems({direction: 'horizontal'}, horizontalLayout);
			emitScroll(content, {scrollLeft: 300});
			const item = mockRect(screen.getByTestId('item'), {left: -200, height: 100, width: 100});

			focusItem(item);

			expect(scrollTo).toHaveBeenCalledWith({left: 100, top: 0, behavior: 'smooth'});
		});
	});

	describe('page keys', () => {
		test('should focus the item at the same position after a page scroll', () => {
			const focus = jest.spyOn(Spotlight, 'focus').mockReturnValue(true);
			const {content, scroller} = renderScroller({}, (
				<>
					<Item>First</Item>
					<Item>Second</Item>
				</>
			));
			mockRect(scroller, {width: 500, height: 500});
			const first = mockRect(screen.getByText('First').closest('.spottable'), {top: 100, width: 500, height: 100});
			const second = mockRect(screen.getByText('Second').closest('.spottable'), {top: 100, width: 500, height: 100});
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(first);
			const elementFromPoint = document.elementFromPoint;
			document.elementFromPoint = jest.fn(() => second.firstChild);

			try {
				keyDown(first, 34);

				expect(scrollTo).toHaveBeenCalledWith({left: 0, top: 330, behavior: 'smooth'});

				// The browser scrolls and then stops
				emitScroll(content, {scrollTop: 330});
				act(() => jest.advanceTimersByTime(500));

				// Looks for the next focus at the center of the item that had the focus
				expect(document.elementFromPoint).toHaveBeenCalledWith(250, 150);
				expect(focus).toHaveBeenCalledWith(second);
			} finally {
				document.elementFromPoint = elementFromPoint;
			}
		});

		test('should scroll the scroller under the pointer by a page key when nothing is focused', () => {
			Spotlight.getPointerMode.mockReturnValue(true);
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(null);
			const {content} = renderScroller();
			const elementFromPoint = document.elementFromPoint;
			document.elementFromPoint = jest.fn(() => content.firstChild);

			try {
				fireEvent.mouseMove(document, {clientX: 10, clientY: 20});
				keyDown(document, 34);

				expect(document.elementFromPoint).toHaveBeenCalledWith(10, 20);
				expect(scrollTo).toHaveBeenCalledWith({left: 0, top: 330, behavior: 'smooth'});
			} finally {
				document.elementFromPoint = elementFromPoint;
			}
		});

		test('should block arrow keys while a popup pauses spotlight', () => {
			const {content} = renderScroller();
			jest.spyOn(Spotlight, 'isPaused').mockReturnValue(true);
			const pausedInstance = jest.spyOn(Spotlight, 'getPausedInstance').mockReturnValue('Popup');

			expect(keyDown(content, 38)).toBe(false);

			pausedInstance.mockReturnValue('Other');

			expect(keyDown(content, 38)).toBe(true);
		});
	});

	describe('window resize', () => {
		test('should keep the focused item in view instead of resetting the scroll position', () => {
			renderScroller({}, <Item>Item</Item>);
			const item = screen.getByText('Item').closest('.spottable');
			item.scrollIntoView = jest.fn();
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(item);
			scrollTo.mockClear();

			fireEvent(window, new Event('resize'));
			act(() => jest.runOnlyPendingTimers());

			expect(item.scrollIntoView).toHaveBeenCalledWith(true);
			expect(scrollTo).not.toHaveBeenCalled();
		});

		test('should reset the scroll position when nothing is focused', () => {
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(null);
			renderScroller();
			scrollTo.mockClear();

			fireEvent(window, new Event('resize'));
			act(() => jest.runOnlyPendingTimers());

			expect(scrollTo).toHaveBeenCalledWith({left: 0, top: 0, behavior: 'instant'});
		});
	});

	describe('with a shared state', () => {
		beforeEach(() => {
			// The position is restored on mount, so the content has to be scrollable from the start
			Object.entries(verticalLayout).forEach(([key, value]) => {
				jest.spyOn(global.HTMLElement.prototype, key, 'get').mockReturnValue(value);
			});
		});

		test('should restore the stored scroll position on mount', () => {
			const shared = {get: jest.fn(() => ({x: 0, y: 200})), set: jest.fn()};

			render(
				<SharedState value={shared}>
					<Scroller id="list"><div>Content</div></Scroller>
				</SharedState>
			);

			expect(shared.get).toHaveBeenCalledWith('list.scrollPosition');
			expect(scrollTo).toHaveBeenCalledWith({left: 0, top: 200, behavior: 'instant'});
		});

		test('should store the scroll position when it scrolls', () => {
			const shared = {get: jest.fn(), set: jest.fn()};

			render(
				<SharedState value={shared}>
					<Scroller id="list"><div>Content</div></Scroller>
				</SharedState>
			);
			const content = document.querySelector('[id^="scroller_"][id$="_content"]');
			emitScroll(content, {scrollTop: 120});

			expect(shared.set).toHaveBeenCalledWith('list.scrollPosition', {x: 0, y: 120});
		});

		test('should not store the scroll position without an `id`', () => {
			const shared = {get: jest.fn(), set: jest.fn()};

			render(
				<SharedState value={shared}>
					<Scroller><div>Content</div></Scroller>
				</SharedState>
			);
			const content = document.querySelector('[id^="scroller_"][id$="_content"]');
			emitScroll(content, {scrollTop: 120});

			expect(shared.get).not.toHaveBeenCalled();
			expect(shared.set).not.toHaveBeenCalled();
		});
	});

	describe('overscroll effect at the other edges', () => {
		const translate = (content, orientation) => content.style.getPropertyValue(`--scroll-overscroll-translate-${orientation}`);
		const bounce = ri.scale(180) / 2;

		test('should push the content up when the wheel scrolls down at the bottom', () => {
			const {content} = renderScroller();
			emitScroll(content, {scrollTop: 1000});

			fireEvent.wheel(content, {deltaY: 100});

			expect(translate(content, 'vertical')).toBe(`translateY(${-bounce}px)`);
		});

		test('should bounce the content when page down is pressed at the bottom', () => {
			const {content} = renderScroller({overscrollEffectOn: {pageKey: true}}, <Item>Item</Item>);
			emitScroll(content, {scrollTop: 1000});
			const item = screen.getByText('Item').closest('.spottable');
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(item);

			keyDown(item, 34);

			expect(translate(content, 'vertical')).toBe(`translateY(${-bounce}px)`);
		});

		test('should push the content right when the wheel scrolls left at the start of a horizontal scroller', () => {
			const {content} = renderScroller({direction: 'horizontal'}, <div>Content</div>, horizontalLayout);

			fireEvent.wheel(content, {deltaY: -100});

			expect(translate(content, 'horizontal')).toBe(`translateX(${bounce}px)`);
		});

		test('should bounce horizontally only for the arrow keys along a horizontal scroller', () => {
			const {content} = renderScroller({direction: 'horizontal', overscrollEffectOn: {arrowKey: true}}, <Item>Item</Item>, horizontalLayout);
			const item = screen.getByText('Item').closest('.spottable');
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(item);

			keyDown(item, 38);

			expect(translate(content, 'vertical')).toBe('');

			keyDown(item, 37);

			expect(translate(content, 'horizontal')).toBe(`translateX(${bounce}px)`);
		});
	});

	test('should let 5-way navigation back into the scroller on the next key press after a wheel scroll', () => {
		const {scroller} = renderScroller();

		fireEvent.wheel(scroller.querySelector('.verticalScrollbar'), {deltaY: 100});

		expect(scroller).toHaveAttribute('data-spotlight-container-disabled', 'true');

		keyDown(document.body, 40);

		expect(scroller).toHaveAttribute('data-spotlight-container-disabled', 'false');
	});

	describe('focus near the edges', () => {
		test('should scroll to the very end when the focused item is close to it', () => {
			const {content} = renderScroller({}, <div data-testid="item">Item</div>);
			emitScroll(content, {scrollTop: 900});
			scrollTo.mockClear();
			const item = mockRect(screen.getByTestId('item'), {top: 480, height: 100, width: 100});
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(item);

			fireEvent.focusIn(item);

			expect(scrollTo).toHaveBeenCalledWith({left: 0, top: 1000, behavior: 'smooth'});
		});

		test('should bring the top of a spotlight container taller than the viewport into view', () => {
			renderScroller({scrollToContentContainerOnFocus: false}, (
				<div data-spotlight-container data-spotlight-id="tall" data-testid="tall">
					<div data-testid="item">Item</div>
				</div>
			));
			scrollTo.mockClear();
			mockRect(screen.getByTestId('tall'), {top: 600, height: 800, width: 100});
			const item = mockRect(screen.getByTestId('item'), {top: 650, height: 50, width: 100});
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(item);

			fireEvent.focusIn(item);

			expect(scrollTo).toHaveBeenCalledWith({left: 0, top: 600, behavior: 'smooth'});
		});
	});

	test.each([
		['vertical', 'verticalFadeout', {verticalScrollbar: 'visible'}],
		['horizontal', 'horizontalFadeout', {direction: 'horizontal', horizontalScrollbar: 'visible', verticalScrollbar: 'hidden'}]
	])('should fade out the content along the %s scrollbar with `fadeOut`', (_, fadeClass, props) => {
		const {content} = renderScroller({fadeOut: true, ...props});

		expect(content).toHaveClass(fadeClass);
	});

});
