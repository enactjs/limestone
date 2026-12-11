import '@testing-library/jest-dom';
import {add} from '@enact/core/keymap';
import Spotlight from '@enact/spotlight';
import * as pointer from '@enact/spotlight/src/pointer';
import {act, fireEvent, render} from '@testing-library/react';

import HoverToScroll from '../HoverToScroll';

// Registered by webOS; the remote sends it when the pointer hides
add('pointerHide', 1537);

// A 500x1000 viewport that can scroll 1000px vertically by default
const createScrollContainer = ({maxLeft = 0, maxTop = 1000, ...rest} = {}) => ({
	canScrollHorizontally: (bounds) => bounds.maxLeft > 0,
	canScrollVertically: (bounds) => bounds.maxTop > 0,
	getScrollBounds: () => ({clientHeight: 500, clientWidth: 1000, maxLeft, maxTop}),
	rtl: false,
	scrollLeft: 0,
	scrollTop: 0,
	scrolling: false,
	scrollTo: jest.fn(function ({position: {x, y}}) {
		if (x != null) this.scrollLeft = x;
		if (y != null) this.scrollTop = y;
	}),
	stop: jest.fn(),
	...rest
});

describe('HoverToScroll', () => {
	let frames;
	let observers;
	let now;

	// Runs the frame queued by the last `requestAnimationFrame`, `elapsed` ms after the hover started
	const runFrame = (elapsed) => {
		const job = frames.pop();
		frames = [];
		act(() => job(elapsed));
	};

	// Lets the hover areas know about a new scroll position as the scroller would
	const notifyScroll = (scrollContainer, position) => {
		Object.assign(scrollContainer, position);
		act(() => observers.forEach((update) => update()));
	};

	const renderHoverToScroll = (scrollContainer) => {
		const view = render(
			<HoverToScroll
				scrollContainerHandle={{current: scrollContainer}}
				scrollObserver={{
					addObserverOnScroll: (fn) => observers.add(fn),
					removeObserverOnScroll: (fn) => observers.delete(fn)
				}}
			/>
		);
		const area = (orientation, position) => document.querySelector(`.hoverToScroll.${orientation}.${position}`);

		return {...view, area};
	};

	beforeEach(() => {
		frames = [];
		observers = new Set();
		now = 0;
		jest.spyOn(window.performance, 'now').mockImplementation(() => now);
		jest.spyOn(window, 'requestAnimationFrame').mockImplementation((job) => frames.push(job));
		jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	test('should render nothing without a scroll container handle', () => {
		const {container} = render(<HoverToScroll />);

		expect(container).toBeEmptyDOMElement();
	});

	test('should show a hover area only at the edges the content can scroll toward', () => {
		const scrollContainer = createScrollContainer();
		const {area} = renderHoverToScroll(scrollContainer);

		expect(area('vertical', 'before')).toBeNull();
		expect(area('vertical', 'after')).not.toBeNull();
		expect(area('horizontal', 'before')).toBeNull();
		expect(area('horizontal', 'after')).toBeNull();

		notifyScroll(scrollContainer, {scrollTop: 500});

		expect(area('vertical', 'before')).not.toBeNull();
		expect(area('vertical', 'after')).not.toBeNull();

		notifyScroll(scrollContainer, {scrollTop: 1000});

		expect(area('vertical', 'before')).not.toBeNull();
		expect(area('vertical', 'after')).toBeNull();
	});

	test('should show no hover area when the scroll container cannot report its bounds', () => {
		const {container} = renderHoverToScroll({
			getScrollBounds: null,
			scrollLeft: 0,
			scrollTop: 0
		});

		expect(container).toBeEmptyDOMElement();
	});

	test('should start scrolling down only after hovering for a while and speed up over time', () => {
		const scrollContainer = createScrollContainer();
		const {area} = renderHoverToScroll(scrollContainer);

		fireEvent.pointerEnter(area('vertical', 'after'));
		runFrame(500);

		// Within the 0.7s delay the position does not change
		expect(scrollContainer.scrollTo).toHaveBeenLastCalledWith({position: {y: 0}, animate: false});

		runFrame(1000);
		const slow = scrollContainer.scrollTop;

		runFrame(2000);
		const fast = scrollContainer.scrollTop - slow;

		// 2% of the viewport height per frame at full speed
		expect(slow).toBeGreaterThan(0);
		expect(fast).toBe(500 * 0.02);
	});

	test('should scroll up from the top hover area and not go past the start', () => {
		const scrollContainer = createScrollContainer({scrollTop: 5});
		const {area} = renderHoverToScroll(scrollContainer);

		fireEvent.pointerEnter(area('vertical', 'before'));
		runFrame(2000);

		expect(scrollContainer.scrollTo).toHaveBeenLastCalledWith({position: {y: 0}, animate: false});
	});

	test('should scroll horizontally more slowly than vertically', () => {
		const scrollContainer = createScrollContainer({maxLeft: 2000, maxTop: 0});
		const {area} = renderHoverToScroll(scrollContainer);

		fireEvent.pointerEnter(area('horizontal', 'after'));
		runFrame(2000);

		// 0.8% of the viewport width per frame at full speed
		expect(scrollContainer.scrollTo).toHaveBeenLastCalledWith({position: {x: 1000 * 0.008}, animate: false});
	});

	test('should stop scrolling when the pointer leaves the hover area', () => {
		const scrollContainer = createScrollContainer();
		const {area} = renderHoverToScroll(scrollContainer);

		fireEvent.pointerEnter(area('vertical', 'after'));

		expect(scrollContainer.isHoveringToScroll).toBe(true);

		fireEvent.pointerLeave(area('vertical', 'after'));

		expect(window.cancelAnimationFrame).toHaveBeenCalled();
		expect(scrollContainer.isHoveringToScroll).toBe(false);
	});

	test('should not scroll by hovering while the scroller is already scrolling', () => {
		const scrollContainer = createScrollContainer({scrolling: true});
		const {area} = renderHoverToScroll(scrollContainer);

		fireEvent.pointerEnter(area('vertical', 'after'));
		runFrame(2000);

		expect(scrollContainer.scrollTo).not.toHaveBeenCalled();
		expect(frames).toHaveLength(0);
		expect(scrollContainer.isHoveringToScroll).toBe(false);
	});

	test('should stop scrolling and remove the hover area once the end is reached', () => {
		const scrollContainer = createScrollContainer({scrollTop: 900});
		const {area} = renderHoverToScroll(scrollContainer);

		fireEvent.pointerEnter(area('vertical', 'after'));
		notifyScroll(scrollContainer, {scrollTop: 1000});

		expect(window.cancelAnimationFrame).toHaveBeenCalled();
		expect(area('vertical', 'after')).toBeNull();
	});

	test.each([
		['the bottom area', 'vertical', 'after', 'up', {}],
		['the top area', 'vertical', 'before', 'down', {scrollTop: 500}],
		['the right area', 'horizontal', 'after', 'left', {maxLeft: 1000, maxTop: 0}],
		['the right area in RTL', 'horizontal', 'after', 'right', {maxLeft: 1000, maxTop: 0, rtl: true}]
	])('should stop and move the focus into the content when a 5-way key is pressed while hovering %s', (_, orientation, position, focusDirection, options) => {
		const scrollContainer = createScrollContainer(options);
		const {area} = renderHoverToScroll(scrollContainer);
		const pointerPosition = {x: 10, y: 20};
		jest.spyOn(pointer, 'getLastPointerPosition').mockReturnValue(pointerPosition);
		const focusNextFromPoint = jest.spyOn(Spotlight, 'focusNextFromPoint').mockReturnValue(true);

		fireEvent.pointerEnter(area(orientation, position));
		fireEvent.keyDown(document.body, {keyCode: 40});

		expect(focusNextFromPoint).toHaveBeenCalledWith(focusDirection, pointerPosition);
		expect(scrollContainer.stop).toHaveBeenCalled();
	});

	test('should stop scrolling on the next frame when the pointer hides', () => {
		const scrollContainer = createScrollContainer();
		const {area} = renderHoverToScroll(scrollContainer);

		fireEvent.pointerEnter(area('vertical', 'after'));
		fireEvent.keyDown(document.body, {keyCode: 1537});
		runFrame(2000);

		expect(scrollContainer.scrollTo).not.toHaveBeenCalled();
		expect(scrollContainer.isHoveringToScroll).toBe(false);
	});

	test('should stop listening to keys once hovering ends', () => {
		const scrollContainer = createScrollContainer();
		const {area} = renderHoverToScroll(scrollContainer);
		const focusNextFromPoint = jest.spyOn(Spotlight, 'focusNextFromPoint').mockReturnValue(true);

		fireEvent.pointerEnter(area('vertical', 'after'));
		fireEvent.pointerLeave(area('vertical', 'after'));
		fireEvent.keyDown(document.body, {keyCode: 40});

		expect(focusNextFromPoint).not.toHaveBeenCalled();
	});

	test('should stop scrolling when unmounted while hovering', () => {
		const scrollContainer = createScrollContainer();
		const {area, unmount} = renderHoverToScroll(scrollContainer);

		fireEvent.pointerEnter(area('vertical', 'after'));
		unmount();

		expect(window.cancelAnimationFrame).toHaveBeenCalled();
		expect(scrollContainer.isHoveringToScroll).toBe(false);
	});
});
