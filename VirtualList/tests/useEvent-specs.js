import Spotlight from '@enact/spotlight';
import '@testing-library/jest-dom';
import {fireEvent, render, screen} from '@testing-library/react';

import Item from '../../Item';
import VirtualList from '../VirtualList';

const focus = (elm) => fireEvent.focus(elm);

const keyDownUp = (keyCode) => (elm) => {
	fireEvent.keyDown(elm, {keyCode});
	return fireEvent.keyUp(elm, {keyCode});
};

const keyDownRepeat = (keyCode) => (elm) => fireEvent.keyDown(elm, {keyCode, repeat: true});

const pressLeftKey = keyDownUp(37);
const pressRightKey = keyDownUp(39);
const pressUpKey = keyDownUp(38);
const pressDownKey = keyDownUp(40);
const pressPageDownKey = keyDownUp(34);

describe('VirtualList useEvent', () => {
	let
		clientSize,
		currentFocusIndex,
		dataSize,
		handlerOnFocus,
		items,
		itemSize,
		renderItem;

	beforeEach(() => {
		clientSize = {clientWidth: 1280, clientHeight: 720};
		currentFocusIndex = -1;
		dataSize = 200;
		items = [];
		itemSize = 60;

		handlerOnFocus = (index) => () => {
			currentFocusIndex = index;
		};

		renderItem = ({index, ...rest}) => { // eslint-disable-line enact/display-name
			return (
				<Item {...rest} onFocus={handlerOnFocus(index)}>
					{items[index].name}
				</Item>
			);
		};

		for (let i = 0; i < dataSize; i++) {
			items.push({name: 'Account ' + i});
		}
	});

	afterEach(() => {
		clientSize = null;
		dataSize = null;
		items = [];
		itemSize = 60;
		items = null;
		renderItem = null;
	});

	test('should navigate focus using arrow-up/down key', () => {
		render(
			<VirtualList
				clientSize={clientSize}
				dataSize={dataSize}
				itemRenderer={renderItem}
				itemSize={itemSize}
			/>
		);

		const list = screen.getByRole('list');
		const item0 = list.children.item(0).children.item(0);
		const item1 = list.children.item(1).children.item(0);
		const item2 = list.children.item(2).children.item(0);

		focus(item0);
		expect(currentFocusIndex).toBe(0);

		pressDownKey(item0);
		expect(currentFocusIndex).toBe(1);

		pressDownKey(item1);
		expect(currentFocusIndex).toBe(2);

		pressUpKey(item2);
		expect(currentFocusIndex).toBe(1);
	});

	test('should not navigate focus using arrow-up/down key when \'direction\' is horizontal', () => {
		render(
			<VirtualList
				direction="horizontal"
				clientSize={clientSize}
				dataSize={dataSize}
				itemRenderer={renderItem}
				itemSize={itemSize}
			/>
		);

		const list = screen.getByRole('list');
		const item0 = list.children.item(0).children.item(0);

		focus(item0);
		expect(currentFocusIndex).toBe(0);

		pressDownKey(item0);
		expect(currentFocusIndex).toBe(0);

		pressUpKey(item0);
		expect(currentFocusIndex).toBe(0);
	});

	test('should navigate focus using arrow-left/right key when \'direction\' is horizontal', () => {
		render(
			<VirtualList
				direction="horizontal"
				clientSize={clientSize}
				dataSize={dataSize}
				itemRenderer={renderItem}
				itemSize={itemSize}
			/>
		);

		const list = screen.getByRole('list');
		const item0 = list.children.item(0).children.item(0);
		const item1 = list.children.item(1).children.item(0);
		const item2 = list.children.item(2).children.item(0);

		focus(item0);
		expect(currentFocusIndex).toBe(0);

		pressRightKey(item0);
		expect(currentFocusIndex).toBe(1);

		pressRightKey(item1);
		expect(currentFocusIndex).toBe(2);

		pressLeftKey(item2);
		expect(currentFocusIndex).toBe(1);
	});

	test('should scroll by focus navigation using arrow-down key', () => {
		const spy = jest.fn();
		const scrollToFn = global.Element.prototype.scrollTo;
		global.Element.prototype.scrollTo = spy;

		try {
			render(
				<VirtualList
					clientSize={clientSize}
					dataSize={dataSize}
					itemRenderer={renderItem}
					itemSize={itemSize}
				/>
			);

			const list = screen.getByRole('list');
			const item13 = list.children.item(13).children.item(0);

			focus(item13);
			expect(currentFocusIndex).toBe(13);

			pressDownKey(item13);
			expect(currentFocusIndex).toBe(14);

			expect(spy).toHaveBeenCalled();
		} finally {
			global.Element.prototype.scrollTo = scrollToFn;
		}
	});

	test('should handle repeat keydown when data-index jumps unexpectedly without error', () => {
		render(
			<VirtualList
				clientSize={clientSize}
				dataSize={dataSize}
				itemRenderer={renderItem}
				itemSize={itemSize}
			/>
		);

		const list = screen.getByRole('list');
		const item0 = list.children.item(0).children.item(0);
		const item1 = list.children.item(1).children.item(0);

		focus(item0);
		pressDownKey(item0);
		expect(currentFocusIndex).toBe(1);

		item1.dataset.index = '20';
		keyDownRepeat(40)(item1);
		expect(currentFocusIndex).toBe(1);

		// Release the held key so the key hold state does not carry over to other tests
		fireEvent.keyUp(item1, {keyCode: 40});
	});

	test('should scroll by page-down key', () => {
		const spy = jest.fn();
		const scrollToFn = global.Element.prototype.scrollTo;
		global.Element.prototype.scrollTo = spy;

		try {
			render(
				<VirtualList
					clientSize={clientSize}
					dataSize={dataSize}
					itemRenderer={renderItem}
					itemSize={itemSize}
				/>
			);

			const list = screen.getByRole('list');
			const item9 = list.children.item(9).children.item(0);
			const item10 = list.children.item(10).children.item(0);

			focus(item9);
			expect(currentFocusIndex).toBe(9);

			pressDownKey(item9);
			expect(currentFocusIndex).toBe(10);

			pressPageDownKey(item10);

			expect(spy).toHaveBeenCalled();
		} finally {
			global.Element.prototype.scrollTo = scrollToFn;
		}
	});

	test('should not leave a document keydown listener after unmounting during a page scroll', () => {
		const spy = jest.fn();
		const scrollToFn = global.Element.prototype.scrollTo;
		global.Element.prototype.scrollTo = spy;
		let unmount;

		try {
			({unmount} = render(
				<VirtualList
					clientSize={clientSize}
					dataSize={dataSize}
					itemRenderer={renderItem}
					itemSize={itemSize}
				/>
			));

			const list = screen.getByRole('list');
			const item9 = list.children.item(9).children.item(0);
			const item10 = list.children.item(10).children.item(0);

			focus(item9);
			pressDownKey(item9);
			pressPageDownKey(item10);

			// The mocked scroll never finishes, so the list unmounts while the page-key listener is still on document.
			expect(spy).toHaveBeenCalled();
		} finally {
			if (unmount) {
				unmount();
			}
			global.Element.prototype.scrollTo = scrollToFn;
		}

		// A leftover capture listener calls stopPropagation() before the event reaches body.
		const handleKeyDown = jest.fn();
		document.body.addEventListener('keydown', handleKeyDown);

		try {
			fireEvent.keyDown(document.body, {keyCode: 40});
			expect(handleKeyDown).toHaveBeenCalled();
		} finally {
			document.body.removeEventListener('keydown', handleKeyDown);
		}
	});

	describe('wrap', () => {
		let focusSpy;

		beforeEach(() => {
			focusSpy = jest.spyOn(Spotlight, 'focus');
		});

		afterEach(() => {
			jest.restoreAllMocks();
		});

		// Spotlight reports the focused item as current
		const focusItem = (item) => {
			jest.spyOn(Spotlight, 'getCurrent').mockReturnValue(item);
			focus(item);
		};

		// The indexes of the items spotlight was asked to focus
		const focusedIndexes = () => focusSpy.mock.calls.map(([node]) => node && node.dataset && node.dataset.index);

		const setUpShortList = (props) => {
			render(
				<VirtualList
					clientSize={clientSize}
					dataSize={5}
					itemRenderer={renderItem}
					itemSize={itemSize}
					{...props}
				/>
			);

			const list = screen.getByRole('list');

			return (index) => list.children.item(index).children.item(0);
		};

		test('should move focus from the last item to the first one when `wrap` is set', () => {
			const getItem = setUpShortList({wrap: true});

			focusItem(getItem(4));
			pressDownKey(getItem(4));

			expect(focusedIndexes()).toContain('0');
		});

		test('should move focus from the first item to the last one when `wrap` is set', () => {
			const getItem = setUpShortList({wrap: true});

			focusItem(getItem(0));
			pressUpKey(getItem(0));

			expect(focusedIndexes()).toContain('4');
		});

		test('should not move focus past the last item when `wrap` is not set', () => {
			const getItem = setUpShortList();

			focusItem(getItem(4));
			pressDownKey(getItem(4));

			expect(focusedIndexes()).not.toContain('0');
		});
	});
});
