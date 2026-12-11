import '@testing-library/jest-dom';
import Spotlight from '@enact/spotlight';
import {constants} from '@enact/ui/useScroll';
import {createEvent, fireEvent, render, renderHook, screen} from '@testing-library/react';

import Scroller from '../../Scroller';
// Only `useEventMonitor` and `useEventVoice` use React hooks, so the others can be called outside a component here
import {
	useEventFocus as getFocusHandlers,
	useEventKey as getKeyHandlers,
	useEventMouse as getMouseHandlers,
	useEventTouch as getTouchHandlers,
	useEventVoice,
	useEventWheel as getWheelHandlers
} from '../useEvent';

// Lets a test run the voice handling as on webOS
let mockPlatformType = null;

jest.mock('@enact/core/platform', () => {
	const actual = jest.requireActual('@enact/core/platform');
	const platform = new Proxy(actual.platform, {
		get: (target, key) => ((key === 'type' && mockPlatformType) ? mockPlatformType : target[key])
	});

	return {__esModule: true, ...actual, default: platform, platform};
});

// Spotlight only knows the spottable descendants of registered containers, so tests can supply them
const mockGetDeepSpottableDescendants = jest.fn();

jest.mock('@enact/spotlight/src/container', () => {
	const actual = jest.requireActual('@enact/spotlight/src/container');

	return {
		...actual,
		getDeepSpottableDescendants: (...args) => (
			mockGetDeepSpottableDescendants.getMockImplementation() ?
				mockGetDeepSpottableDescendants(...args) :
				actual.getDeepSpottableDescendants(...args)
		)
	};
});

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

		test('should blur the focused item so the flick does not scroll it back into view', () => {
			const item = document.createElement('div');
			const blur = jest.spyOn(item, 'blur');
			const getCurrent = jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(item);

			try {
				const {handleFlick} = setup({scrollMode: 'native'});

				handleFlick({direction: 'horizontal'});

				expect(blur).toHaveBeenCalled();
			} finally {
				getCurrent.mockRestore();
			}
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

// Stand-in for the scroll container handle that `useScroll` shares with the event hooks
const createScrollContainerHandle = (overrides = {}) => ({
	current: {
		animator: {isAnimating: () => false},
		applyOverscrollEffect: jest.fn(),
		bounds: {},
		calculateDistanceByWheel: jest.fn((deltaMode, delta) => delta),
		canScrollHorizontally: jest.fn(() => false),
		canScrollVertically: jest.fn(() => true),
		checkAndApplyOverscrollEffect: jest.fn(),
		getScrollBounds: () => ({clientWidth: 1000, clientHeight: 1000, maxLeft: 2000, maxTop: 2000, scrollHeight: 3000}),
		isScrollAnimationTargetAccumulated: true,
		lastInputType: null,
		rtl: false,
		scrollLeft: 0,
		scrollTo: jest.fn(),
		scrollToAccumulatedTarget: jest.fn(),
		scrollTop: 0,
		showScrollbarTrack: jest.fn(),
		start: jest.fn(),
		startHidingScrollbarTrack: jest.fn(),
		stop: jest.fn(),
		wheelDirection: 0,
		...overrides
	}
});

const createSyntheticEvent = (overrides) => ({
	preventDefault: jest.fn(),
	stopPropagation: jest.fn(),
	...overrides
});

const mockRect = (node, {left = 0, top = 0, width = 0, height = 0}) => {
	node.getBoundingClientRect = () => ({left, top, width, height, right: left + width, bottom: top + height});
	return node;
};

describe('useScroll useEventWheel', () => {
	let content;
	let item;

	beforeEach(() => {
		content = document.createElement('div');
		item = document.createElement('div');
		content.appendChild(item);
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	const setupWheel = ({handle, props, scrollContentHandle} = {}) => {
		const instances = {
			scrollContainerHandle: createScrollContainerHandle(handle),
			scrollContentHandle: {current: scrollContentHandle},
			scrollContentRef: {current: content},
			spottable: {current: {isWheeling: false}},
			themeScrollContentHandle: {
				current: {
					addScaleEffect: jest.fn(),
					removeScaleEffect: jest.fn(),
					resetSnapToCenterStatus: jest.fn(),
					setContainerDisabled: jest.fn()
				}
			}
		};
		const {handleWheel} = getWheelHandlers({overscrollEffectOn: {wheel: false}, scrollMode: 'native', ...props}, instances);

		return {handleWheel, ...instances, handle: instances.scrollContainerHandle.current, theme: instances.themeScrollContentHandle.current};
	};

	describe('in native mode', () => {
		test('should scroll by the wheel over a scrollbar and disable the container while wheeling', () => {
			const {handle, handleWheel, spottable, theme} = setupWheel();
			const ev = createSyntheticEvent({deltaY: 100, target: document.createElement('div')});

			handleWheel(ev);

			expect(handle.showScrollbarTrack).toHaveBeenCalled();
			expect(handle.scrollToAccumulatedTarget).toHaveBeenCalledWith(100, true, false);
			expect(ev.preventDefault).toHaveBeenCalled();
			expect(theme.setContainerDisabled).toHaveBeenCalledWith(true);
			expect(spottable.current.isWheeling).toBe(true);
		});

		test('should leave a wheel over the content to the native scroll and only check the overscroll', () => {
			const {handle, handleWheel} = setupWheel({props: {overscrollEffectOn: {wheel: true}}});
			const ev = createSyntheticEvent({deltaY: 100, target: item});

			handleWheel(ev);

			expect(handle.checkAndApplyOverscrollEffect).toHaveBeenCalledWith('vertical', 'after', constants.overscrollTypeOnce);
			expect(handle.scrollToAccumulatedTarget).not.toHaveBeenCalled();
			expect(ev.preventDefault).not.toHaveBeenCalled();
			expect(ev.stopPropagation).toHaveBeenCalled();
		});

		test('should bounce and hide the scrollbar when the wheel scrolls up at the top', () => {
			const {handle, handleWheel} = setupWheel({props: {overscrollEffectOn: {wheel: true}}});

			handleWheel(createSyntheticEvent({deltaY: -100, target: item}));

			expect(handle.applyOverscrollEffect).toHaveBeenCalledWith('vertical', 'before', constants.overscrollTypeOnce);
			expect(handle.startHidingScrollbarTrack).toHaveBeenCalled();
			expect(handle.scrollToAccumulatedTarget).not.toHaveBeenCalled();
		});

		test('should scroll horizontally by the wheel over any child', () => {
			const {handle, handleWheel} = setupWheel({
				handle: {canScrollHorizontally: jest.fn(() => true), canScrollVertically: jest.fn(() => false)}
			});
			const ev = createSyntheticEvent({deltaY: 100, target: item});

			handleWheel(ev);

			expect(handle.scrollToAccumulatedTarget).toHaveBeenCalledWith(100, false, false);
			expect(ev.preventDefault).toHaveBeenCalled();
			expect(ev.stopPropagation).toHaveBeenCalled();
		});

		test('should bounce at the right edge when the wheel scrolls horizontally past it', () => {
			const {handle, handleWheel} = setupWheel({
				handle: {canScrollHorizontally: jest.fn(() => true), canScrollVertically: jest.fn(() => false), scrollLeft: 2000},
				props: {overscrollEffectOn: {wheel: true}}
			});

			handleWheel(createSyntheticEvent({deltaY: 100, target: item}));

			expect(handle.applyOverscrollEffect).toHaveBeenCalledWith('horizontal', 'after', constants.overscrollTypeOnce);
			expect(handle.startHidingScrollbarTrack).toHaveBeenCalled();
		});

		test('should restart the accumulated target when the wheel changes direction', () => {
			const {handle, handleWheel} = setupWheel({handle: {scrollTop: 500, wheelDirection: 1}});

			handleWheel(createSyntheticEvent({deltaY: -100, target: document.createElement('div')}));

			expect(handle.isScrollAnimationTargetAccumulated).toBe(false);
			expect(handle.wheelDirection).toBe(-1);
			expect(handle.scrollToAccumulatedTarget).toHaveBeenCalledWith(-100, true, false);
		});

		test('should not disable a container that is disabled by its owner', () => {
			const {handleWheel, spottable, theme} = setupWheel({props: {'data-spotlight-container-disabled': true}});

			handleWheel(createSyntheticEvent({deltaY: 100, target: document.createElement('div')}));

			expect(theme.setContainerDisabled).not.toHaveBeenCalled();
			expect(spottable.current.isWheeling).toBe(true);
		});

		describe('with `snapToCenter`', () => {
			const scrollContentHandle = (centerIndex) => ({
				dimensionToExtent: 1,
				getCenterItemIndexFromScrollPosition: () => centerIndex,
				primary: {gridSize: 100}
			});

			test('should center the next item and move the scale effect to it', () => {
				const next = document.createElement('div');
				const target = document.createElement('div');
				next.setAttribute('data-index', '3');
				next.appendChild(target);
				content.appendChild(next);
				const {handle, handleWheel, theme} = setupWheel({
					handle: {scrollTop: 500},
					props: {dataSize: 10, snapToCenter: true},
					scrollContentHandle: scrollContentHandle(2)
				});

				handleWheel(createSyntheticEvent({deltaY: 100, target: item}));

				expect(theme.removeScaleEffect).toHaveBeenCalled();
				expect(theme.addScaleEffect).toHaveBeenCalledWith(target);
				expect(theme.resetSnapToCenterStatus).toHaveBeenCalled();
				expect(handle.scrollTo).toHaveBeenCalledWith({index: 3, stickTo: 'center'});
				expect(handle.scrollToAccumulatedTarget).not.toHaveBeenCalled();
			});

			test('should not move past the last item', () => {
				const {handle, handleWheel} = setupWheel({
					handle: {scrollTop: 500},
					props: {dataSize: 10, snapToCenter: true},
					scrollContentHandle: scrollContentHandle(8)
				});

				handleWheel(createSyntheticEvent({deltaY: 100, target: item}));

				expect(handle.scrollTo).not.toHaveBeenCalled();
			});
		});
	});

	describe('in translate mode', () => {
		test('should blur the focused item and disable the container while the wheel scrolls', () => {
			const blur = jest.spyOn(item, 'blur');
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(item);
			const {handleWheel, spottable, theme} = setupWheel({props: {scrollMode: 'translate'}});

			handleWheel({delta: 100});

			expect(blur).toHaveBeenCalled();
			expect(theme.setContainerDisabled).toHaveBeenCalledWith(true);
			expect(spottable.current.isWheeling).toBe(true);
		});

		test('should not start wheeling for a wheel that does not scroll', () => {
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(null);
			const {handleWheel, spottable, theme} = setupWheel({props: {scrollMode: 'translate'}});

			handleWheel({delta: 0});

			expect(theme.setContainerDisabled).not.toHaveBeenCalled();
			expect(spottable.current.isWheeling).toBe(false);
		});
	});
});

describe('useScroll useEventKey', () => {
	let content;
	let item;

	beforeEach(() => {
		content = mockRect(document.createElement('div'), {width: 1000, height: 1000});
		item = mockRect(document.createElement('div'), {top: 100, width: 200, height: 100});
		content.appendChild(item);
		jest.spyOn(Spotlight, 'getPointerMode').mockReturnValue(false);
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	const setupKey = ({focused = item, hasFocus = true, handle, props} = {}) => {
		jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(focused);
		const checkAndApplyOverscrollEffectByDirection = jest.fn();
		const instances = {
			scrollContainerHandle: createScrollContainerHandle(handle),
			scrollContentRef: {current: content},
			spottable: {current: {}},
			themeScrollContentHandle: {current: {pauseSpotlight: jest.fn(), setContainerDisabled: jest.fn()}}
		};
		const handlers = getKeyHandlers(
			{direction: 'vertical', overscrollEffectOn: {pageKey: false}, scrollMode: 'native', ...props},
			instances,
			{checkAndApplyOverscrollEffectByDirection, hasFocus: () => hasFocus, isContent: (node) => content.contains(node)}
		);

		return {
			...handlers,
			checkAndApplyOverscrollEffectByDirection,
			handle: instances.scrollContainerHandle.current,
			spottable: instances.spottable,
			theme: instances.themeScrollContentHandle.current
		};
	};

	const pageDown = (target = item) => createSyntheticEvent({keyCode: 34, target});

	test('should page down from the focused item and remember where to focus after the scroll', () => {
		const blur = jest.spyOn(item, 'blur');
		const {handle, handleKeyDown, spottable, theme} = setupKey();
		const ev = pageDown();

		handleKeyDown(ev);

		expect(ev.preventDefault).toHaveBeenCalled();
		expect(ev.stopPropagation).toHaveBeenCalled();
		expect(blur).toHaveBeenCalled();
		expect(theme.setContainerDisabled).toHaveBeenCalledWith(true);
		expect(theme.pauseSpotlight).toHaveBeenCalledWith(true);
		expect(handle.lastInputType).toBe('pageKey');
		// The center of the focused item
		expect(spottable.current.pointToFocus).toEqual({direction: 'down', x: 100, y: 150});
		expect(handle.scrollToAccumulatedTarget).toHaveBeenCalledWith(660, true, false);
	});

	test('should look for the next focus from the far edge when the page reaches the end', () => {
		const {handleKeyDown, spottable} = setupKey({handle: {scrollTop: 1500}});

		handleKeyDown(pageDown());

		// Searches upward from just inside the bottom edge of the content
		expect(spottable.current.pointToFocus).toEqual({direction: 'up', x: 100, y: 999});
	});

	test('should not page up at the top', () => {
		const {handle, handleKeyDown} = setupKey();

		handleKeyDown(createSyntheticEvent({keyCode: 33, target: item}));

		expect(handle.scrollToAccumulatedTarget).not.toHaveBeenCalled();
	});

	test('should not page down at the bottom in translate mode', () => {
		const {handle, handleKeyDown} = setupKey({handle: {scrollTop: 2000}, props: {scrollMode: 'translate'}});

		handleKeyDown(pageDown());

		expect(handle.scrollToAccumulatedTarget).not.toHaveBeenCalled();
	});

	test('should focus near the pointer after a page scroll when nothing is focused', () => {
		fireEvent.mouseMove(document, {clientX: 30, clientY: 40});
		const {handle, handleKeyDown, spottable} = setupKey({focused: null});

		handleKeyDown(pageDown());

		expect(spottable.current.pointToFocus).toEqual({direction: 'down', x: 30, y: 40});
		expect(handle.scrollToAccumulatedTarget).toHaveBeenCalled();
	});

	test('should check the overscroll in the page direction when it is enabled for page keys', () => {
		const {checkAndApplyOverscrollEffectByDirection, handleKeyDown} = setupKey({props: {overscrollEffectOn: {pageKey: true}}});

		handleKeyDown(pageDown());

		expect(checkAndApplyOverscrollEffectByDirection).toHaveBeenCalledWith('down');
	});

	test('should not page when the scroller has no focus or the key repeats', () => {
		const noFocus = setupKey({hasFocus: false});
		noFocus.handleKeyDown(pageDown());

		const repeated = setupKey();
		repeated.handleKeyDown({...pageDown(), repeat: true});

		expect(noFocus.handle.scrollToAccumulatedTarget).not.toHaveBeenCalled();
		expect(repeated.handle.scrollToAccumulatedTarget).not.toHaveBeenCalled();
	});

	test('should check the overscroll when an arrow key has nowhere to move the focus', () => {
		const {checkAndApplyOverscrollEffectByDirection, handleKeyDown} = setupKey({focused: null, props: {overscrollEffectOn: {arrowKey: true}}});

		handleKeyDown(createSyntheticEvent({keyCode: 38, target: item}));

		expect(checkAndApplyOverscrollEffectByDirection).toHaveBeenCalledWith('up');
	});

	test('should not check the overscroll for arrow keys in pointer mode in native mode', () => {
		Spotlight.getPointerMode.mockReturnValue(true);
		const {checkAndApplyOverscrollEffectByDirection, handleKeyDown} = setupKey({focused: null, props: {overscrollEffectOn: {arrowKey: true}}});

		handleKeyDown(createSyntheticEvent({keyCode: 38, target: item}));

		expect(checkAndApplyOverscrollEffectByDirection).not.toHaveBeenCalled();
	});

	test('should only record arrow keys as the last input type', () => {
		const {applyLastInputType, handle} = setupKey();

		applyLastInputType({keyCode: 13});
		expect(handle.lastInputType).toBeNull();

		applyLastInputType({keyCode: 40});
		expect(handle.lastInputType).toBe('arrowKey');
	});

	describe('scrollByPageOnPointerMode', () => {
		test('should consume a page key in a vertical scroller', () => {
			const {handle, scrollByPageOnPointerMode} = setupKey({focused: null, props: {overscrollEffectOn: {pageKey: true}}});
			const ev = pageDown(null);

			expect(scrollByPageOnPointerMode(ev)).toBe(true);
			expect(ev.preventDefault).toHaveBeenCalled();
			expect(handle.scrollToAccumulatedTarget).toHaveBeenCalledWith(660, true, true);
		});

		test('should let a page key propagate from a horizontal scroller', () => {
			const {handle, scrollByPageOnPointerMode} = setupKey({focused: null, props: {direction: 'horizontal'}});

			expect(scrollByPageOnPointerMode(pageDown(null))).toBe(false);
			expect(handle.scrollToAccumulatedTarget).not.toHaveBeenCalled();
		});
	});
});

describe('useScroll useEventFocus', () => {
	let content;
	let item;

	beforeEach(() => {
		content = document.createElement('div');
		item = document.createElement('div');
		content.appendChild(item);
		jest.spyOn(Spotlight, 'getPointerMode').mockReturnValue(false);
		jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(item);
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	const setupFocus = ({handle, props, spottable, theme} = {}) => {
		const instances = {
			scrollContainerHandle: createScrollContainerHandle({lastInputType: 'arrowKey', ...handle}),
			scrollContainerRef: {current: content},
			scrollContentRef: {current: content},
			spottable: {current: {animateOnFocus: true, isWheeling: false, ...spottable}},
			themeScrollContentHandle: {current: {calculatePositionOnFocus: () => ({left: 0, top: 600}), ...theme}}
		};
		const handlers = getFocusHandlers({overscrollEffectOn: {arrowKey: true}, scrollMode: 'translate', ...props}, instances);

		return {...handlers, handle: instances.scrollContainerHandle.current, spottable: instances.spottable};
	};

	test('should animate to the focused item in translate mode', () => {
		const {handle, handleFocus, spottable} = setupFocus();

		handleFocus({target: item});

		expect(handle.start).toHaveBeenCalledWith({targetX: 0, targetY: 600, animate: true, overscrollEffect: true});
		expect(spottable.current.lastScrollPositionOnFocus).toEqual({left: 0, top: 600});
	});

	test('should stop a wheel scroll and jump to the focused item in translate mode', () => {
		const {handle, handleFocus} = setupFocus({spottable: {isWheeling: true}});

		handleFocus({target: item});

		expect(handle.stop).toHaveBeenCalled();
		expect(handle.start).toHaveBeenCalledWith(expect.objectContaining({animate: false}));
	});

	test('should not bounce on focus when the theme prevents the overscroll effect', () => {
		const {handle, handleFocus} = setupFocus({theme: {shouldPreventOverscrollEffect: () => true}});

		handleFocus({target: item});

		expect(handle.start).toHaveBeenCalledWith(expect.objectContaining({overscrollEffect: false}));
	});

	test('should not scroll when the scroller cannot scroll toward the focused item', () => {
		const {handle, handleFocus} = setupFocus({handle: {getScrollBounds: () => ({maxLeft: 0, maxTop: 0})}});

		handleFocus({target: item});

		expect(handle.start).not.toHaveBeenCalled();
	});

	test('should remember the focused node instead of scrolling while the theme prevents scroll by focus', () => {
		const setLastFocusedNode = jest.fn();
		const {handle, handleFocus} = setupFocus({theme: {setLastFocusedNode, shouldPreventScrollByFocus: () => true}});

		handleFocus({target: item});

		expect(setLastFocusedNode).toHaveBeenCalledWith(item);
		expect(handle.start).not.toHaveBeenCalled();
	});

	describe('while a scroll to a previously focused item is ongoing', () => {
		const lastScrollPositionOnFocus = {left: 300, top: 600};

		test('should measure from the vertical target of an ongoing animation in translate mode', () => {
			const calculatePositionOnFocus = jest.fn(() => ({left: 0, top: 900}));
			const {handleFocus} = setupFocus({
				handle: {animator: {isAnimating: () => true}},
				props: {direction: 'vertical'},
				spottable: {lastScrollPositionOnFocus},
				theme: {calculatePositionOnFocus}
			});

			handleFocus({target: item});

			expect(calculatePositionOnFocus).toHaveBeenCalledWith({item, scrollPosition: 600});
		});

		test('should measure from the horizontal target of an ongoing scroll in native mode', () => {
			const calculatePositionOnFocus = jest.fn(() => ({left: 600, top: 0}));
			const {handleFocus} = setupFocus({
				handle: {canScrollHorizontally: jest.fn(() => true), scrolling: true},
				props: {direction: 'horizontal', scrollMode: 'native'},
				spottable: {lastScrollPositionOnFocus},
				theme: {calculatePositionOnFocus}
			});

			handleFocus({target: item});

			expect(calculatePositionOnFocus).toHaveBeenCalledWith({item, scrollPosition: 300});
		});

		test('should measure from the current position once the scroll is over', () => {
			const calculatePositionOnFocus = jest.fn(() => ({left: 0, top: 900}));
			const {handleFocus} = setupFocus({
				props: {direction: 'vertical'},
				spottable: {lastScrollPositionOnFocus},
				theme: {calculatePositionOnFocus}
			});

			handleFocus({target: item});

			expect(calculatePositionOnFocus).toHaveBeenCalledWith({item});
		});

		test('should measure from the current position when the ongoing scroll was not started by focus', () => {
			const calculatePositionOnFocus = jest.fn(() => ({left: 0, top: 900}));
			const {handleFocus} = setupFocus({
				handle: {animator: {isAnimating: () => true}},
				props: {direction: 'vertical'},
				spottable: {lastScrollPositionOnFocus: null},
				theme: {calculatePositionOnFocus}
			});

			handleFocus({target: item});

			expect(calculatePositionOnFocus).toHaveBeenCalledWith({item});
		});
	});

	test('should report whether the focus is inside the scroller', () => {
		const {hasFocus} = setupFocus();

		expect(hasFocus()).toBe(true);

		Spotlight.getCurrent.mockReturnValue(document.createElement('div'));

		expect(hasFocus()).toBe(false);
	});
});

describe('useScroll useEventTouch', () => {
	afterEach(() => {
		jest.restoreAllMocks();
	});

	test('should blur the focused item on touch unless spotlight is paused', () => {
		const item = document.createElement('div');
		const blur = jest.spyOn(item, 'blur');
		jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(item);
		const isPaused = jest.spyOn(Spotlight, 'isPaused').mockReturnValue(true);
		const {handleTouchStart} = getTouchHandlers();

		handleTouchStart();
		expect(blur).not.toHaveBeenCalled();

		isPaused.mockReturnValue(false);
		handleTouchStart();
		expect(blur).toHaveBeenCalled();
	});
});

describe('useScroll useEventVoice', () => {
	let content;
	let container;

	beforeEach(() => {
		mockPlatformType = 'webos';
		container = mockRect(document.createElement('div'), {width: 1000, height: 1000});
		content = document.createElement('div');
		container.appendChild(content);
		container.dataset.spotlightId = 'voice-scroller';
	});

	afterEach(() => {
		mockPlatformType = null;
		delete window.webOSVoiceReportActionResult;
		mockGetDeepSpottableDescendants.mockReset();
		jest.restoreAllMocks();
	});

	const setupVoice = ({canScroll = true, handle, props} = {}) => {
		const instances = {
			scrollContainerHandle: createScrollContainerHandle({
				canScrollHorizontally: jest.fn(() => canScroll),
				canScrollVertically: jest.fn(() => canScroll),
				...handle
			}),
			scrollContainerRef: {current: container}
		};
		const scrollContentRef = {current: content};
		const {result} = renderHook(() => useEventVoice({direction: 'vertical', overscrollEffectOn: {pageKey: false}, ...props}, instances));

		result.current.addVoiceEventListener(scrollContentRef);

		return {...result.current, handle: instances.scrollContainerHandle.current, scrollContentRef};
	};

	const speak = (scroll) => {
		const ev = new CustomEvent('webOSVoice', {cancelable: true, detail: {scroll}});
		content.dispatchEvent(ev);
		return ev;
	};

	test('should mark a scrollable content for voice scrolling until the listener is removed', () => {
		const {removeVoiceEventListener, scrollContentRef} = setupVoice();

		expect(content).toHaveAttribute('data-webos-voice-intent', 'Scroll');

		removeVoiceEventListener(scrollContentRef);

		expect(content).not.toHaveAttribute('data-webos-voice-intent');
	});

	test('should not mark a content that cannot scroll', () => {
		setupVoice({canScroll: false});

		expect(content).not.toHaveAttribute('data-webos-voice-intent');
	});

	test('should not listen for voice commands outside webOS', () => {
		mockPlatformType = 'browser';
		const {handle} = setupVoice();

		speak('down');

		expect(content).not.toHaveAttribute('data-webos-voice-intent');
		expect(handle.scrollToAccumulatedTarget).not.toHaveBeenCalled();
	});

	test.each([
		['down', {}, 660],
		['next', {}, 660],
		['up', {scrollTop: 500}, -660],
		['previous', {scrollTop: 500}, -660]
	])('should scroll a page vertically for "%s"', (scroll, handle, distance) => {
		const {handle: scrollHandle} = setupVoice({handle});

		const ev = speak(scroll);

		expect(scrollHandle.lastInputType).toBe('pageKey');
		expect(scrollHandle.scrollToAccumulatedTarget).toHaveBeenCalledWith(distance, true, false);
		expect(ev.defaultPrevented).toBe(true);
	});

	test.each([
		['LTR', false, 660],
		['RTL', true, 660]
	])('should scroll a page forward horizontally for "next" in %s', (_, rtl, distance) => {
		const {handle} = setupVoice({handle: {rtl}, props: {direction: 'horizontal'}});

		speak('next');

		expect(handle.scrollToAccumulatedTarget).toHaveBeenCalledWith(distance, false, false);
	});

	test.each([
		['top', 'vertical', false, 'top'],
		['last', 'vertical', false, 'bottom'],
		['rightmost', 'horizontal', false, 'right'],
		['first', 'horizontal', false, 'left'],
		['leftmost', 'horizontal', true, 'right']
	])('should scroll to the edge for "%s" in a %s scroller (RTL: %s)', (scroll, direction, rtl, align) => {
		const {handle} = setupVoice({handle: {rtl, scrollLeft: 500, scrollTop: 500}, props: {direction}});

		speak(scroll);

		expect(handle.scrollTo).toHaveBeenCalledWith({align});
	});

	test('should report that the scroll is already complete at the edge', () => {
		window.webOSVoiceReportActionResult = jest.fn();
		const {handle} = setupVoice();

		const ev = speak('up');

		expect(window.webOSVoiceReportActionResult).toHaveBeenCalledWith({voiceUi: {exception: 'alreadyCompleted'}});
		expect(ev.defaultPrevented).toBe(true);
		expect(handle.scrollToAccumulatedTarget).not.toHaveBeenCalled();
	});

	test('should ignore an unknown voice command', () => {
		const {handle} = setupVoice();

		const ev = speak('sideways');

		expect(ev.defaultPrevented).toBe(false);
		expect(handle.scrollToAccumulatedTarget).not.toHaveBeenCalled();
		expect(handle.scrollTo).not.toHaveBeenCalled();
	});

	describe('stopVoice', () => {
		test('should move the focus into the viewport when a voice scroll leaves it outside', () => {
			const focused = mockRect(document.createElement('div'), {top: 1200, height: 100});
			const above = mockRect(document.createElement('div'), {top: -200, height: 100});
			const inView = mockRect(document.createElement('div'), {top: 100, height: 100});
			container.appendChild(focused);
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(focused);
			const focus = jest.spyOn(Spotlight, 'focus').mockReturnValue(true);
			mockGetDeepSpottableDescendants.mockImplementation(() => [above, inView]);
			const {stopVoice} = setupVoice();

			speak('down');
			stopVoice();

			expect(mockGetDeepSpottableDescendants).toHaveBeenCalledWith('voice-scroller');
			expect(focus).toHaveBeenCalledWith(inView);
		});

		test('should keep the focus when it is still in the viewport', () => {
			const focused = mockRect(document.createElement('div'), {top: 100, height: 100});
			container.appendChild(focused);
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(focused);
			const focus = jest.spyOn(Spotlight, 'focus').mockReturnValue(true);
			const {stopVoice} = setupVoice();

			speak('down');
			stopVoice();

			expect(focus).not.toHaveBeenCalled();
		});

		test('should focus the first spottable item when nothing is focused', () => {
			const first = document.createElement('div');
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(null);
			const focus = jest.spyOn(Spotlight, 'focus').mockReturnValue(true);
			mockGetDeepSpottableDescendants.mockImplementation(() => [first]);
			const {stopVoice} = setupVoice();

			speak('down');
			stopVoice();

			expect(focus).toHaveBeenCalledWith(first);
		});

		test('should do nothing when no voice scroll is in progress', () => {
			const focus = jest.spyOn(Spotlight, 'focus').mockReturnValue(true);
			const {stopVoice} = setupVoice();

			stopVoice();

			expect(focus).not.toHaveBeenCalled();
		});
	});
});
