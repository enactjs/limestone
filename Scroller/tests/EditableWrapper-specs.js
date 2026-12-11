import Spotlight from '@enact/spotlight';
import SpotlightContainerDecorator from '@enact/spotlight/SpotlightContainerDecorator';
// Registers the back key as `cancel`, as apps do through Panels and Popup
import '@enact/ui/Cancelable';
import '@testing-library/jest-dom';
import {act, createEvent, render, fireEvent, screen} from '@testing-library/react';
import {createRef} from 'react';

import Button from '../../Button';
import IconItem from '../../IconItem';
import Scroller from '../Scroller';

let mockTargetFromElement = null;
let mockTargetFromPosition = null;

// jsdom has no layout, so tests decide where 5-way navigation goes next
jest.mock('@enact/spotlight/src/target', () => {
	const actual = jest.requireActual('@enact/spotlight/src/target');

	return {
		...actual,
		getTargetByDirectionFromElement: (...args) => (mockTargetFromElement ? mockTargetFromElement(...args) : actual.getTargetByDirectionFromElement(...args)),
		getTargetByDirectionFromPosition: (...args) => (mockTargetFromPosition ? mockTargetFromPosition(...args) : actual.getTargetByDirectionFromPosition(...args))
	};
});

const keyDownUp = (keyCode) => (elm) => {
	fireEvent.keyDown(elm, {keyCode});
	return fireEvent.keyUp(elm, {keyCode});
};

const pressEnterKey = keyDownUp(13);

const populateItems = ({index}) => {
	const iconItemProps = {
		background: '#ffffff',
		bordered: true,
		disabled: false,
		label: `Icon ${index}`
	};

	return {index, iconItemProps};
};

const ContainerDivWithLeaveForConfig = SpotlightContainerDecorator({leaveFor: {left: '', right: ''}}, 'div');

describe('Editable Scroller', () => {
	let items;
	let editableScrollerContents;

	beforeEach(() => {
		items = [];

		for (let i = 0; i < 20; i++) {
			items.push(populateItems({index: i}));
		}

		editableScrollerContents = (
			items.map((item, index) => {
				return (
					<div key={item.index} aria-label={`Icon ${item.index}`} data-index={item.index} style={{order: index + 1}}>
						<ContainerDivWithLeaveForConfig>
							{item.disabled ? null : <Button aria-label="Delete" icon="trash" />}
							{item.disabled ? null : <Button aria-label="Hide" icon="minus" />}
							{item.disabled ? <Button aria-label="Show" icon="plus" /> : null}
						</ContainerDivWithLeaveForConfig>
						<IconItem
							{...item.iconItemProps}
							disabled={item.iconItemProps['disabled'] || item.hidden}
						/>
					</div>
				);
			})
		);
	});

	afterEach(() => {
		items = null;
		editableScrollerContents = null;
	});

	describe('Select Item', () => {
		test(
			'should have selected class and custom selected class when item is selected',
			() => {
				render(<Scroller
					direction="horizontal"
					editable={{
						css: {
							'selected': 'customSelected'
						},
						onComplete: jest.fn(),
						removeItemFuncRef: jest.fn(),
						hideItemFuncRef: jest.fn(),
						showItemFuncRef: jest.fn(),
						focusItemFuncRef: jest.fn(),
						selectItemBy: 'press'
					}}
				>
					{editableScrollerContents}
				</Scroller>);
				const item = screen.getByLabelText('Icon 0');
				pressEnterKey(item);
				expect(item).toHaveClass('selected');
				expect(item).toHaveClass('customSelected');
			}
		);
		test(
			'should not have selected class and custom selected class and should have custom focused class when item is unselected',
			() => {
				render(<Scroller
					direction="horizontal"
					editable={{
						css: {
							'selected': 'customSelected',
							'focused': 'customFocused'
						},
						onComplete: jest.fn(),
						removeItemFuncRef: jest.fn(),
						hideItemFuncRef: jest.fn(),
						showItemFuncRef: jest.fn(),
						focusItemFuncRef: jest.fn(),
						selectItemBy: 'press'
					}}
				>
					{editableScrollerContents}
				</Scroller>);
				Spotlight.setPointerMode(false);

				const item = screen.getByLabelText('Icon 0');
				pressEnterKey(item);
				pressEnterKey(item);
				expect(item).not.toHaveClass('selected');
				expect(item).not.toHaveClass('customSelected');
				expect(item).toHaveClass('customFocused');
			}
		);
	});
});

describe('EditableWrapper', () => {
	const LEFT = 37, UP = 38, RIGHT = 39, DOWN = 40, ENTER = 13, BACK = 27;
	let scrollTo;
	let scrollToFn;

	const keyDown = (node, keyCode, init) => fireEvent.keyDown(node, {keyCode, ...init});
	const pressKey = (node, keyCode) => {
		keyDown(node, keyCode);
		return fireEvent.keyUp(node, {keyCode});
	};
	const mockRect = (node, {left = 0, top = 0, width = 100, height = 100}) => {
		node.getBoundingClientRect = () => ({left, top, width, height, right: left + width, bottom: top + height, x: left, y: top});
	};

	const renderEditable = (editable = {}, props = {}) => {
		const onComplete = jest.fn();
		const onButtonClick = jest.fn();
		const refs = {
			blurItemFuncRef: createRef(),
			focusItemFuncRef: createRef(),
			hideItemFuncRef: createRef(),
			removeItemFuncRef: createRef(),
			showItemFuncRef: createRef()
		};

		render(
			<Scroller data-testid="scroller" direction="horizontal" editable={{onComplete, selectItemBy: 'press', ...refs, ...editable}} {...props}>
				{[0, 1, 2, 3, 4].map((index) => (
					<div key={index} aria-label={`Icon ${index}`} data-index={index} style={{order: index + 1}}>
						<div>
							<Button aria-label={`Delete ${index}`} icon="trash" onClick={onButtonClick} />
						</div>
						<IconItem aria-label={`Item ${index}`} label={`Icon ${index}`} />
					</div>
				))}
			</Scroller>
		);

		const item = (index) => screen.getByLabelText(`Icon ${index}`);
		const wrapper = item(0).parentElement;
		const content = wrapper.parentElement;
		// A 300px wide viewport showing three 100px items
		Object.defineProperty(content, 'clientWidth', {configurable: true, value: 300});

		return {
			announced: () => wrapper.querySelector(':scope > [role="alert"]').getAttribute('aria-label'),
			content,
			// The orders of the items reported by the last `onComplete`
			completed: () => onComplete.mock.lastCall[0],
			item,
			onButtonClick,
			onComplete,
			// The spottable item inside each item wrapper
			itemTarget: (index) => item(index).children[1],
			offset: () => wrapper.style.getPropertyValue('--selected-item-offset'),
			refs,
			scroller: screen.getByTestId('scroller')
		};
	};

	beforeEach(() => {
		jest.useFakeTimers();
		// jsdom does not implement `Element.scrollTo`
		scrollToFn = global.Element.prototype.scrollTo;
		scrollTo = jest.fn();
		global.Element.prototype.scrollTo = scrollTo;
		// jsdom has no layout, so the items are laid out 100px apart by their index
		jest.spyOn(global.HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function () {
			return this.dataset.index != null ? Number(this.dataset.index) * 100 : 0;
		});
		// jsdom does not reflect `aria-label` to `ariaLabel` as browsers do
		Object.defineProperty(global.Element.prototype, 'ariaLabel', {
			configurable: true,
			get () {
				return this.getAttribute('aria-label');
			},
			set (value) {
				this.setAttribute('aria-label', value);
			}
		});
		Spotlight.setPointerMode(false);
	});

	afterEach(() => {
		act(() => jest.runOnlyPendingTimers());
		jest.useRealTimers();
		jest.restoreAllMocks();
		global.Element.prototype.scrollTo = scrollToFn;
		delete global.Element.prototype.ariaLabel;
		mockTargetFromElement = null;
		mockTargetFromPosition = null;
		Spotlight.setPointerMode(false);
	});

	describe('moving an item with 5-way keys', () => {
		test('should move the selected item right and announce its new neighbor', () => {
			const {announced, item, itemTarget, offset} = renderEditable();

			pressKey(itemTarget(0), ENTER);
			pressKey(itemTarget(0), RIGHT);

			expect(offset()).toBe('100px');
			expect(item(1)).toHaveClass('rearranged');
			expect(announced()).toBe('Icon 0  moved to the right of Icon 1');
		});

		test('should report the new order when the move is completed with Enter', () => {
			const {completed, item, itemTarget} = renderEditable();

			pressKey(itemTarget(0), ENTER);
			pressKey(itemTarget(0), RIGHT);
			pressKey(itemTarget(0), RIGHT);
			pressKey(itemTarget(0), ENTER);

			expect(completed()).toEqual(expect.objectContaining({orders: [2, 3, 1, 4, 5], hideIndex: 5}));
			expect(item(0)).not.toHaveClass('selected');
			expect(item(0).style.order).toBe('3');
		});

		test('should put the passed items back when the item moves back', () => {
			const {announced, completed, item, itemTarget} = renderEditable();

			pressKey(itemTarget(0), ENTER);
			pressKey(itemTarget(0), RIGHT);
			pressKey(itemTarget(0), RIGHT);
			pressKey(itemTarget(0), LEFT);

			expect(announced()).toBe('Icon 0  moved to the left of Icon 2');

			pressKey(itemTarget(0), ENTER);

			expect(completed().orders).toEqual([2, 1, 3, 4, 5]);
			expect(item(2).style.order).toBe('3');
		});

		test('should move the selected item left over several items', () => {
			const {completed, itemTarget} = renderEditable();

			pressKey(itemTarget(3), ENTER);
			pressKey(itemTarget(3), LEFT);
			pressKey(itemTarget(3), LEFT);
			pressKey(itemTarget(3), ENTER);

			expect(completed().orders).toEqual([1, 4, 2, 3, 5]);
		});

		test('should not move past the first item and announce that it is the leftmost', () => {
			const {announced, itemTarget, offset} = renderEditable();

			pressKey(itemTarget(0), ENTER);
			// Let the selection announcement finish
			act(() => jest.advanceTimersByTime(1000));
			pressKey(itemTarget(0), LEFT);

			// The item never moved
			expect(offset()).toBe('');
			expect(announced()).toBe('LEFTMOST');
		});

		test('should announce that it is the rightmost when it cannot move past the last item', () => {
			const {announced, itemTarget} = renderEditable();

			pressKey(itemTarget(4), ENTER);
			act(() => jest.advanceTimersByTime(1000));
			pressKey(itemTarget(4), RIGHT);

			expect(announced()).toBe('RIGHTMOST');
		});

		test('should move the selected item toward the next index with the left key in RTL', () => {
			const {announced, offset, itemTarget} = renderEditable({}, {rtl: true});

			pressKey(itemTarget(0), ENTER);
			pressKey(itemTarget(0), LEFT);

			expect(offset()).toBe('-100px');
			expect(announced()).toBe('Icon 0  moved to the left of Icon 1');
		});

		test('should scroll to keep the moved item visible', () => {
			const {itemTarget} = renderEditable();

			pressKey(itemTarget(0), ENTER);
			pressKey(itemTarget(0), RIGHT);
			pressKey(itemTarget(0), RIGHT);

			expect(scrollTo).not.toHaveBeenCalled();

			// The fourth slot is past the 300px viewport
			pressKey(itemTarget(0), RIGHT);

			expect(scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({left: 100}));
		});

		test('should mark the selected item at the first and last visible slots so it can hide its arrows', () => {
			const {item, itemTarget} = renderEditable({css: {noAfter: 'noAfter', noBefore: 'noBefore'}, hideIndex: 3});

			pressKey(itemTarget(0), ENTER);

			expect(item(0)).toHaveClass('noBefore');

			pressKey(itemTarget(0), RIGHT);
			pressKey(itemTarget(0), RIGHT);

			expect(item(0)).not.toHaveClass('noBefore');
			expect(item(0)).toHaveClass('noAfter');
		});

		test('should complete the move with the down key and keep the focus on the item', () => {
			const {completed, itemTarget} = renderEditable();
			const focus = jest.spyOn(Spotlight, 'focus');

			pressKey(itemTarget(0), ENTER);
			pressKey(itemTarget(0), RIGHT);
			pressKey(itemTarget(0), DOWN);

			expect(completed().orders).toEqual([2, 1, 3, 4, 5]);
			expect(focus).toHaveBeenCalledWith(itemTarget(0));
		});

		test('should complete the move with the back key without letting it go back further', () => {
			const {completed, itemTarget} = renderEditable();
			const documentKeyUp = jest.fn();
			document.addEventListener('keyup', documentKeyUp);

			try {
				pressKey(itemTarget(0), ENTER);
				pressKey(itemTarget(0), RIGHT);
				documentKeyUp.mockClear();
				pressKey(itemTarget(0), BACK);

				expect(completed().orders).toEqual([2, 1, 3, 4, 5]);
				expect(documentKeyUp).not.toHaveBeenCalled();
			} finally {
				document.removeEventListener('keyup', documentKeyUp);
			}
		});

		test('should announce that the movement completed and update the item hint', () => {
			const {announced, itemTarget} = renderEditable();

			pressKey(itemTarget(0), ENTER);
			pressKey(itemTarget(0), ENTER);
			act(() => jest.advanceTimersByTime(300));

			expect(announced()).toBe('Icon 0 Movement completed');

			act(() => jest.advanceTimersByTime(300));

			expect(itemTarget(0)).toHaveAttribute('aria-label', 'Icon 0 Press the OK button to move or press the up button to select other options.');
		});

		test('should move the selected item and focus it when right is pressed on one of its buttons', () => {
			const {itemTarget, offset} = renderEditable();
			const focus = jest.spyOn(Spotlight, 'focus');
			mockTargetFromElement = () => itemTarget(1);

			pressKey(itemTarget(0), ENTER);
			pressKey(screen.getByLabelText('Delete 0'), RIGHT);

			expect(offset()).toBe('100px');
			expect(focus).toHaveBeenCalledWith(itemTarget(0));
		});

		test.each([
			['up', UP],
			['right', RIGHT]
		])('should complete the move and hand the focus over when %s leads out of the scroller', (_, keyCode) => {
			const {completed, itemTarget} = renderEditable();
			const outside = document.createElement('div');
			// Another button outside of the scroller
			outside.setAttribute('role', 'button');
			document.body.appendChild(outside);
			const focus = jest.spyOn(Spotlight, 'focus').mockReturnValue(true);
			mockTargetFromElement = () => outside;

			try {
				pressKey(itemTarget(0), ENTER);
				pressKey(screen.getByLabelText('Delete 0'), keyCode);

				expect(focus).toHaveBeenCalledWith(outside);
				expect(completed().orders).toEqual([1, 2, 3, 4, 5]);
			} finally {
				outside.remove();
			}
		});

		test('should hand the focus to a target outside the scroller with left or right when nothing is selected', () => {
			const {itemTarget, onComplete} = renderEditable();
			const outside = document.createElement('div');
			document.body.appendChild(outside);
			const focus = jest.spyOn(Spotlight, 'focus').mockReturnValue(true);
			mockTargetFromElement = () => outside;

			try {
				const notPrevented = keyDown(itemTarget(0), RIGHT);

				expect(focus).toHaveBeenCalledWith(outside);
				expect(notPrevented).toBe(false);
				expect(onComplete).toHaveBeenCalled();
			} finally {
				outside.remove();
			}
		});
	});

	describe('selecting by long press', () => {
		test('should start editing after holding Enter on an item and not on a short press', () => {
			const {item, itemTarget} = renderEditable({selectItemBy: 'longPress'});

			pressKey(itemTarget(0), ENTER);

			expect(item(0)).not.toHaveClass('selected');

			keyDown(itemTarget(0), ENTER);
			keyDown(itemTarget(0), ENTER, {repeat: true});
			act(() => jest.advanceTimersByTime(200));

			expect(item(0)).toHaveClass('selected');
		});

		test('should not start editing when Enter is released before the hold time', () => {
			const {item, itemTarget} = renderEditable({selectItemBy: 'longPress'});

			keyDown(itemTarget(0), ENTER, {repeat: true});
			fireEvent.keyUp(itemTarget(0), {keyCode: ENTER});
			act(() => jest.advanceTimersByTime(200));

			expect(item(0)).not.toHaveClass('selected');
		});

		test('should start editing after holding the pointer down on an item', () => {
			const {item, itemTarget} = renderEditable({selectItemBy: 'longPress'});

			fireEvent.mouseDown(itemTarget(0));

			expect(item(0)).not.toHaveClass('selected');

			// Touchable checks the 500ms hold every 200ms
			act(() => jest.advanceTimersByTime(600));

			expect(item(0)).toHaveClass('selected');
		});
	});

	describe('moving an item with the pointer', () => {
		test('should move the selected item to the slot under the pointer and complete on the next press', () => {
			const {completed, itemTarget, offset} = renderEditable();

			fireEvent.mouseDown(itemTarget(0));
			fireEvent.mouseMove(itemTarget(0), {clientX: 250});

			expect(offset()).toBe('200px');

			fireEvent.mouseDown(itemTarget(2));

			expect(completed().orders).toEqual([2, 3, 1, 4, 5]);
		});

		test('should keep the item in place until the pointer is well into the next slot', () => {
			const {itemTarget, offset} = renderEditable();

			fireEvent.mouseDown(itemTarget(0));
			fireEvent.mouseMove(itemTarget(0), {clientX: 120});

			expect(offset()).toBe('0px');
		});

		test('should consume the clicks that select and deselect an item', () => {
			const {itemTarget} = renderEditable();

			fireEvent.mouseDown(itemTarget(0));

			expect(fireEvent.click(itemTarget(0))).toBe(false);

			fireEvent.mouseDown(itemTarget(0));

			expect(fireEvent.click(itemTarget(0))).toBe(false);
			expect(fireEvent.click(itemTarget(0))).toBe(true);
		});

		test('should let the buttons of an item handle the pointer while editing', () => {
			const {item, itemTarget, onButtonClick} = renderEditable();
			const button = screen.getByLabelText('Delete 1');

			fireEvent.mouseDown(itemTarget(0));
			fireEvent.mouseDown(button);
			fireEvent.click(button);

			expect(item(0)).toHaveClass('selected');
			expect(onButtonClick).toHaveBeenCalled();
		});

		test('should release the pointer capture so that moving the pointer moves the selected item', () => {
			// jsdom has no `PointerEvent`, so `pointerId` has to be added
			const pointerDown = (node) => {
				const ev = createEvent.pointerDown(node);
				Object.defineProperty(ev, 'pointerId', {value: 3});
				fireEvent(node, ev);
			};
			const {itemTarget} = renderEditable();
			const target = itemTarget(0);
			target.hasPointerCapture = () => true;
			target.releasePointerCapture = jest.fn();

			pointerDown(target);

			expect(target.releasePointerCapture).not.toHaveBeenCalled();

			fireEvent.mouseDown(target);
			pointerDown(target);

			expect(target.releasePointerCapture).toHaveBeenCalledWith(3);
		});

		test('should complete the move when the pointer leaves the scroller', () => {
			const {completed, itemTarget, scroller} = renderEditable();

			fireEvent.mouseDown(itemTarget(0));
			fireEvent.mouseMove(itemTarget(0), {clientX: 150});
			fireEvent.mouseLeave(scroller);

			expect(completed().orders).toEqual([2, 1, 3, 4, 5]);
		});

		test('should move the selected item along with the content when it scrolls under the pointer', () => {
			const {content, itemTarget, offset} = renderEditable();

			fireEvent.mouseDown(itemTarget(0));
			fireEvent.mouseMove(itemTarget(0), {clientX: 50});
			// The scroll listener is attached once the initial scroll animation is over
			act(() => jest.advanceTimersByTime(400));
			Object.defineProperty(content, 'scrollLeft', {configurable: true, value: 200});
			fireEvent.scroll(content);

			expect(offset()).toBe('200px');
		});
	});

	describe('moving an item by touch', () => {
		const touch = (clientX) => ({changedTouches: [{clientX, clientY: 0}], targetTouches: [{clientX, clientY: 0}], touches: [{clientX, clientY: 0}]});

		test('should select an item with a tap and complete with another tap', () => {
			const {completed, item, itemTarget} = renderEditable();

			const selectTap = fireEvent.touchEnd(itemTarget(0), touch(50));

			expect(item(0)).toHaveClass('selected');
			expect(selectTap).toBe(false);

			fireEvent.touchEnd(itemTarget(0), touch(50));

			expect(item(0)).not.toHaveClass('selected');
			expect(completed().orders).toEqual([1, 2, 3, 4, 5]);
		});

		test('should drag the selected item to the slot under the finger', () => {
			const {completed, item, itemTarget, offset} = renderEditable();
			// Touchable stops dragging when the finger leaves the bounds of the items
			mockRect(item(0).parentElement, {width: 500});

			fireEvent.touchEnd(itemTarget(0), touch(50));
			fireEvent.touchStart(itemTarget(0), touch(50));
			// Dragging starts once the finger moves 16px, still over the selected item
			fireEvent.touchMove(itemTarget(0), touch(70));
			fireEvent.touchMove(itemTarget(0), touch(250));

			expect(offset()).toBe('200px');

			fireEvent.touchEnd(itemTarget(0), touch(250));

			expect(completed().orders).toEqual([2, 3, 1, 4, 5]);
		});

		test('should not move the selected item when dragging starts on another item', () => {
			const {item, itemTarget, offset} = renderEditable();
			mockRect(item(0).parentElement, {width: 500});

			fireEvent.touchEnd(itemTarget(0), touch(50));
			fireEvent.touchStart(itemTarget(3), touch(350));
			fireEvent.touchMove(itemTarget(3), touch(250));
			fireEvent.touchMove(itemTarget(3), touch(150));

			expect(offset()).toBe('');
		});

		test('should prevent scrolling the content by dragging while an item is selected', () => {
			const {itemTarget} = renderEditable();

			expect(fireEvent.touchMove(itemTarget(0), touch(50))).toBe(true);

			fireEvent.touchEnd(itemTarget(0), touch(50));

			expect(fireEvent.touchMove(itemTarget(0), touch(50))).toBe(false);
		});
	});

	describe('item functions', () => {
		test('should highlight the focused item and clear it on blur', () => {
			const {item, itemTarget, refs} = renderEditable({css: {focused: 'customFocused'}});

			act(() => refs.focusItemFuncRef.current(itemTarget(1)));

			expect(item(1)).toHaveClass('customFocused');

			act(() => refs.blurItemFuncRef.current(itemTarget(1)));

			expect(item(1)).not.toHaveClass('customFocused');
		});

		test('should remove the focused item and move the focus to the item that takes its place', () => {
			const {completed, item, itemTarget, refs} = renderEditable();
			const focusNextFromPoint = jest.spyOn(Spotlight, 'focusNextFromPoint').mockReturnValue(true);
			mockRect(item(1), {left: 100, top: 10});

			act(() => refs.focusItemFuncRef.current(itemTarget(1)));
			act(() => refs.removeItemFuncRef.current());

			expect(completed()).toEqual(expect.objectContaining({orders: [1, 3, 4, 5], hideIndex: 4}));
			expect(focusNextFromPoint).toHaveBeenCalledWith('down', {x: 200, y: 10});
		});

		test('should do nothing on remove when no item is focused or selected', () => {
			const {itemTarget, onComplete, refs} = renderEditable();

			act(() => refs.focusItemFuncRef.current(itemTarget(1)));
			act(() => refs.blurItemFuncRef.current(itemTarget(1)));
			act(() => refs.removeItemFuncRef.current());
			act(() => refs.hideItemFuncRef.current());
			act(() => refs.showItemFuncRef.current());

			expect(onComplete).not.toHaveBeenCalled();
		});

		test('should remove the selected item even after it was moved', () => {
			const {completed, itemTarget, refs} = renderEditable();
			jest.spyOn(Spotlight, 'focusNextFromPoint').mockReturnValue(true);

			pressKey(itemTarget(0), ENTER);
			pressKey(itemTarget(0), RIGHT);
			act(() => refs.removeItemFuncRef.current());

			expect(completed().orders).toEqual([2, 3, 4, 5]);
		});

		test('should hide the focused item by moving it after the visible items', () => {
			const {completed, item, itemTarget, refs} = renderEditable();
			jest.spyOn(Spotlight, 'focusNextFromPoint').mockReturnValue(true);

			act(() => refs.focusItemFuncRef.current(itemTarget(1)));
			act(() => refs.hideItemFuncRef.current());

			expect(completed()).toEqual(expect.objectContaining({orders: [1, 3, 4, 5, 2], hideIndex: 4}));
			expect(item(1)).toHaveAttribute('data-is-hiding');
			expect(item(1).style.order).toBe('5');
		});

		test('should show a hidden item by moving it right after the visible items', () => {
			const {completed, item, itemTarget, refs} = renderEditable({hideIndex: 3});
			jest.spyOn(Spotlight, 'focusNextFromPoint').mockReturnValue(true);

			expect(item(3)).toHaveAttribute('data-is-hiding');
			expect(item(4)).toHaveAttribute('data-is-hiding');

			act(() => refs.focusItemFuncRef.current(itemTarget(4)));
			act(() => refs.showItemFuncRef.current());

			expect(completed()).toEqual(expect.objectContaining({orders: [1, 2, 3, 5, 4], hideIndex: 4}));
			expect(item(4)).not.toHaveAttribute('data-is-hiding');
		});

		test('should not move a hidden item', () => {
			const {item, itemTarget} = renderEditable({hideIndex: 3});

			pressKey(itemTarget(3), ENTER);
			pressKey(itemTarget(3), LEFT);

			expect(item(3)).toHaveClass('selected');
			expect(item(2)).not.toHaveClass('rearranged');
		});
	});

	describe('keys in pointer mode', () => {
		// In pointer mode, the focus is not in the scroller, so only the document listener sees the keys
		const selectWithPointer = (view, index) => {
			fireEvent.mouseDown(view.itemTarget(index));
			Spotlight.setPointerMode(true);
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(null);
		};

		test('should move the selected item with left and right', () => {
			const view = renderEditable();
			selectWithPointer(view, 0);
			mockTargetFromPosition = () => view.itemTarget(1);

			const notPrevented = keyDown(document.body, RIGHT);

			expect(view.offset()).toBe('100px');
			expect(notPrevented).toBe(false);
		});

		test('should complete the move with down', () => {
			const view = renderEditable();
			selectWithPointer(view, 0);
			mockTargetFromPosition = () => view.itemTarget(1);

			keyDown(document.body, RIGHT);
			keyDown(document.body, DOWN);

			expect(view.completed().orders).toEqual([2, 1, 3, 4, 5]);
		});

		test('should complete the move when the key leads out of the scroller', () => {
			const view = renderEditable();
			selectWithPointer(view, 0);
			mockTargetFromPosition = () => document.body;

			keyDown(document.body, UP);

			expect(view.onComplete).toHaveBeenCalled();
			expect(view.item(0)).not.toHaveClass('selected');
		});

		test('should start editing the focused item with Enter and complete with another Enter', () => {
			const view = renderEditable();
			act(() => view.refs.focusItemFuncRef.current(view.itemTarget(2)));
			Spotlight.setPointerMode(true);
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(null);

			keyDown(document.body, ENTER);

			expect(view.item(2)).toHaveClass('selected');

			keyDown(document.body, ENTER);

			expect(view.item(2)).not.toHaveClass('selected');
			expect(view.onComplete).toHaveBeenCalled();
		});

		test('should move the focus to an item above the pointer with up', () => {
			const view = renderEditable();
			act(() => view.refs.focusItemFuncRef.current(view.itemTarget(2)));
			Spotlight.setPointerMode(true);
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(null);
			const focus = jest.spyOn(Spotlight, 'focus').mockReturnValue(true);
			mockTargetFromPosition = () => view.itemTarget(1);

			keyDown(document.body, UP);

			expect(focus).toHaveBeenCalledWith(view.itemTarget(1));
			expect(Spotlight.getPointerMode()).toBe(false);
		});
	});

	describe('initial selection', () => {
		test('should select, focus and scroll to the initially selected item', () => {
			const focus = jest.spyOn(Spotlight, 'focus');
			// 800px of items in a 300px viewport, so the scroller can scroll to the item
			jest.spyOn(global.HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(800);
			jest.spyOn(global.HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(300);
			const {announced, item, itemTarget} = renderEditable({initialSelected: {itemIndex: 2, scrollLeft: 100}});

			expect(item(1)).toHaveClass('selected');
			expect(focus).toHaveBeenCalledWith(itemTarget(1));
			expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({left: 100}));
			expect(itemTarget(1).getAttribute('aria-label')).toContain('Press the left/right button to move');
			expect(itemTarget(0).getAttribute('aria-label')).toContain('Press the OK button to move');

			act(() => jest.advanceTimersByTime(300));

			// The hint is in the label of the focused item instead
			expect(announced()).toBeNull();
		});

		test('should update the hint of the initially selected item once the move completes', () => {
			const {itemTarget} = renderEditable({initialSelected: {itemIndex: 2, scrollLeft: 0}});

			fireEvent.mouseDown(itemTarget(1));

			expect(itemTarget(1).getAttribute('aria-label')).toBe('Icon 1 Press the OK button to move or press the up button to select other options.');
		});

		test('should ignore an initial selection without a valid item index', () => {
			const {item} = renderEditable({initialSelected: {itemIndex: 0}});

			expect(item(0)).not.toHaveClass('selected');
		});
	});
});
