import * as dispatcher from '@enact/core/dispatcher';
import {getPointerMode} from '@enact/spotlight/src/pointer';
import {FloatingLayerDecorator} from '@enact/ui/FloatingLayer';
import '@testing-library/jest-dom';
import {act, fireEvent, render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {createRef} from 'react';

import Button from '../../Button';
import {ContextualPopupDecorator} from '../ContextualPopupDecorator';

const ContextualButton = ContextualPopupDecorator(Button);

const keyDown = (keyCode) => (picker) => fireEvent.keyDown(picker, {keyCode});

const leftKeyDown = keyDown(37);

describe('ContextualPopupDecorator Specs', () => {
	beforeEach(() => {
		global.Element.prototype.getBoundingClientRect = jest.fn(() => {
			return {
				width: 1800,
				height: 1000,
				top: 500,
				left: 500,
				bottom: 0,
				right: 0
			};
		});
	});

	test('should emit onOpen event with type when opening', () => {
		const handleOpen = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton onOpen={handleOpen} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);

		const expected = 1;
		const expectedType = {type: 'onOpen'};
		const actual = handleOpen.mock.calls.length && handleOpen.mock.calls[0][0];

		expect(handleOpen).toHaveBeenCalledTimes(expected);
		expect(actual).toMatchObject(expectedType);
	});

	test('should emit onClose event with type when clicking on contextual button', async () => {
		const handleClose = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		const user = userEvent.setup();
		render(
			<Root>
				<ContextualButton onClose={handleClose} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualButton = screen.getByRole('button');

		await user.click(contextualButton);

		const expected = 1;
		const expectedType = {type: 'onClose'};
		const actual = handleClose.mock.calls.length && handleClose.mock.calls[0][0];

		expect(handleClose).toHaveBeenCalledTimes(expected);
		expect(actual).toMatchObject(expectedType);
	});

	test('should render component into FloatingLayer if open', () => {
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualPopup = screen.getByRole('alert');

		const expected = message;
		const actual = contextualPopup.children.item(0);

		expect(actual).toHaveTextContent(expected);
	});

	test('should not render into FloatingLayer if not open', () => {
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);

		const popup = screen.queryByText(message);

		expect(popup).toBeNull();
	});

	test('should not close popup when clicking outside if noAutoDismiss is true', async () => {
		const handleClose = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		const user = userEvent.setup();
		render(
			<Root data-testid="outsideArea">
				<ContextualButton noAutoDismiss onClose={handleClose} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const outsideArea = screen.getByTestId('outsideArea');

		await user.click(outsideArea);

		expect(handleClose).not.toHaveBeenCalled();
	});

	test('should have \'below\' className when direction is set to \'below\'', () => {
		const handleClose = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton direction="below" onClose={handleClose} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualPopup = screen.getByRole('alert');

		const expected = 'below';
		const actual = contextualPopup.children.item(0);

		expect(actual).toHaveClass(expected);
	});

	test('should have \'below center\' className when direction is set to \'below center\'', () => {
		const handleClose = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton direction="below center" onClose={handleClose} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualPopup = screen.getByRole('alert');

		const expected = 'below center';
		const actual = contextualPopup.children.item(0);

		expect(actual).toHaveClass(expected);
	});

	test('should have \'below left\' className when direction is set to \'below left\'', () => {
		const handleClose = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton direction="below left" onClose={handleClose} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualPopup = screen.getByRole('alert');

		const expected = 'below left';
		const actual = contextualPopup.children.item(0);

		expect(actual).toHaveClass(expected);
	});

	test('should have \'below right\' className when direction is set to \'below right\'', () => {
		const handleClose = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton direction="below right" onClose={handleClose} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualPopup = screen.getByRole('alert');

		const expected = 'below right';
		const actual = contextualPopup.children.item(0);

		expect(actual).toHaveClass(expected);
	});

	test('should have \'right bottom\' className when direction is set to \'right bottom\'', () => {
		const handleClose = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton direction="right bottom" onClose={handleClose} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualPopup = screen.getByRole('alert');

		const expected = 'right bottom';
		const actual = contextualPopup.children.item(0);

		expect(actual).toHaveClass(expected);
	});

	test('should have \'right middle\' className when direction is set to \'right middle\'', () => {
		const handleClose = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton direction="right middle" onClose={handleClose} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualPopup = screen.getByRole('alert');

		const expected = 'right middle';
		const actual = contextualPopup.children.item(0);

		expect(actual).toHaveClass(expected);
	});

	test('should have \'right top\' className when direction is set to \'right top\'', () => {
		const handleClose = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton direction="right top" onClose={handleClose} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualPopup = screen.getByRole('alert');

		const expected = 'right top';
		const actual = contextualPopup.children.item(0);

		expect(actual).toHaveClass(expected);
	});

	test('should have \'above\' className when direction is set to \'above\'', () => {
		const handleClose = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton direction="above" onClose={handleClose} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualPopup = screen.getByRole('alert');

		const expected = 'above';
		const actual = contextualPopup.children.item(0);

		expect(actual).toHaveClass(expected);
	});

	test('should have \'above center\' className when direction is set to \'above center\'', () => {
		const handleClose = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton direction="above center" onClose={handleClose} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualPopup = screen.getByRole('alert');

		const expected = 'above center';
		const actual = contextualPopup.children.item(0);

		expect(actual).toHaveClass(expected);
	});

	test('should have \'above left\' className when direction is set to \'above left\'', () => {
		const handleClose = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton direction="above left" onClose={handleClose} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualPopup = screen.getByRole('alert');

		const expected = 'above left';
		const actual = contextualPopup.children.item(0);

		expect(actual).toHaveClass(expected);
	});

	test('should have \'above right\' className when direction is set to \'above right\'', () => {
		const handleClose = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton direction="above right" onClose={handleClose} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualPopup = screen.getByRole('alert');

		const expected = 'above right';
		const actual = contextualPopup.children.item(0);

		expect(actual).toHaveClass(expected);
	});

	test('should have \'left bottom\' className when direction is set to \'left bottom\'', () => {
		const handleClose = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton direction="left bottom" onClose={handleClose} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualPopup = screen.getByRole('alert');

		const expected = 'left bottom';
		const actual = contextualPopup.children.item(0);

		expect(actual).toHaveClass(expected);
	});

	test('should have \'left middle\' className when direction is set to \'left middle\'', () => {
		const handleClose = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton direction="left middle" onClose={handleClose} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualPopup = screen.getByRole('alert');

		const expected = 'left middle';
		const actual = contextualPopup.children.item(0);

		expect(actual).toHaveClass(expected);
	});

	test('should have \'left top\' className when direction is set to \'left top\'', () => {
		const handleClose = jest.fn();
		const Root = FloatingLayerDecorator('div');
		const message = 'goodbye';
		render(
			<Root>
				<ContextualButton direction="left top" onClose={handleClose} open popupComponent={() => message}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualPopup = screen.getByRole('alert');

		const expected = 'left top';
		const actual = contextualPopup.children.item(0);

		expect(actual).toHaveClass(expected);
	});

	test('should set pointerMode to be false when directional key is pressed', () => {
		const Root = FloatingLayerDecorator('div');
		render(
			<Root>
				<ContextualButton open popupComponent={() => <div><Button>first</Button><Button>second</Button></div>}>
					Hello
				</ContextualButton>
			</Root>
		);
		const contextualButton = screen.getByRole('alert');

		leftKeyDown(contextualButton);

		const expected = false;
		const pointerMode = getPointerMode();

		expect(pointerMode).toBe(expected);
	});

	test('should close popup if prop \'open\' is omitted on rerender', () => {
		const Root = FloatingLayerDecorator('div');
		const {rerender} = render(
			<Root>
				<ContextualButton open popupComponent={() => <div><Button>first</Button><Button>second</Button></div>}>
					Hello
				</ContextualButton>
			</Root>
		);
		const firstRender = screen.getAllByRole('button').length;
		const expectedFirst = 3;

		rerender(
			<Root>
				<ContextualButton popupComponent={() => <div><Button>first</Button><Button>second</Button></div>}>
					Hello
				</ContextualButton>
			</Root>
		);
		const secondRender = screen.getAllByRole('button').length;
		const expectedSecond = 1;

		expect(firstRender).toBe(expectedFirst);
		expect(secondRender).toBe(expectedSecond);
	});

	test('should open popup if prop \'open\' is added on rerender', () => {
		const Root = FloatingLayerDecorator('div');
		const {rerender} = render(
			<Root>
				<ContextualButton popupComponent={() => <div><Button>first</Button><Button>second</Button></div>}>
					Hello
				</ContextualButton>
			</Root>
		);
		const firstRender = screen.getAllByRole('button').length;
		const expectedFirst = 1;

		rerender(
			<Root>
				<ContextualButton open popupComponent={() => <div><Button>first</Button><Button>second</Button></div>}>
					Hello
				</ContextualButton>
			</Root>
		);
		const secondRender = screen.getAllByRole('button').length;
		const expectedSecond = 3;

		expect(firstRender).toBe(expectedFirst);
		expect(secondRender).toBe(expectedSecond);
	});

	test('should capture \'onKeyDown\' event from outside of popup', () => {
		const handleOnKeyDown = jest.fn();
		const Root = FloatingLayerDecorator('div');
		render(
			<Root>
				<ContextualButton onKeyDown={handleOnKeyDown} open popupComponent={() => <div><Button>first</Button><Button>second</Button></div>}>
					Hello
				</ContextualButton>
			</Root>
		);

		const button = screen.getAllByRole('button')[0];
		leftKeyDown(button);

		expect(handleOnKeyDown).toHaveBeenCalled();
	});

	test('should render floatingLayer according to prop \'scrimType\'', async () => {
		const Root = FloatingLayerDecorator('div');
		const {rerender} = render(
			<Root>
				<ContextualButton scrimType="holepunch" open popupComponent={() => <div><Button>Button</Button></div>}>
					Hello
				</ContextualButton>
			</Root>
		);
		await act(() => Promise.resolve());

		const scrimDivFirst = screen.getByRole('alert').previousElementSibling;
		const expectedFirst = 'holePunchScrim';

		rerender(
			<Root>
				<ContextualButton scrimType="transparent" open popupComponent={() => <div><Button>Button</Button></div>}>
					Hello
				</ContextualButton>
			</Root>
		);
		await act(() => Promise.resolve());

		const scrimDivSecond = screen.getByRole('alert').parentElement.previousElementSibling;
		const expectedSecond = 'transparent';

		expect(scrimDivFirst).toHaveClass(expectedFirst);
		expect(scrimDivSecond).toHaveClass(expectedSecond);
	});

	test('should remove global key listeners on unmount while open', () => {
		const offSpy = jest.spyOn(dispatcher, 'off');
		const Root = FloatingLayerDecorator('div');
		const popup = () => <div><Button>first</Button><Button>second</Button></div>;
		const {rerender, unmount} = render(
			<Root>
				<ContextualButton popupComponent={popup} spotlightRestrict="self-only">
					Hello
				</ContextualButton>
			</Root>
		);

		rerender(
			<Root>
				<ContextualButton open popupComponent={popup} spotlightRestrict="self-only">
					Hello
				</ContextualButton>
			</Root>
		);

		offSpy.mockClear();
		unmount();

		expect(offSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
		expect(offSpy).toHaveBeenCalledWith('keyup', expect.any(Function));

		offSpy.mockRestore();
	});

	// Guard for WRR-21642 / NXT-19858.
	// #270 converted the decorator to a functional component and collapsed
	// getSnapshotBeforeUpdate/componentDidUpdate into a single post-render effect. The fix
	// persists the previous render's measurements in a ref and compares the current DOM
	// against them so the popup still repositions when the wrapped component is updated.
	// A fully isolated assertion of the reset is impractical here: `getClientSiblingNodeWidth`
	// reads through the same ref that goes stale, and the sampler `WithChangingComponent`
	// story is what exercises the real re-resolution. This guard exercises the effect on a
	// rerender while open (where the collapsed logic lives) with a wrapped component whose
	// output changes, asserting the effect runs without throwing and the popup stays open and
	// positioned. It would fail if the snapshot logic threw (e.g. reading a null snapshot).
	test('should keep the popup rendered and positioned when the wrapped component is updated', () => {
		const Root = FloatingLayerDecorator('div');
		const popup = () => <div><Button>Button</Button></div>;
		const {rerender} = render(
			<Root>
				<ContextualButton direction="right middle" open popupComponent={popup}>
					Hello
				</ContextualButton>
			</Root>
		);

		const popupContainer = screen.getByRole('alert').querySelector('[class][style]');

		expect(popupContainer).toBeInTheDocument();
		// The container carries the computed position as inline style (top/left/right).
		expect(popupContainer.style.top).not.toBe('');

		// Update the wrapped (activator) component; the reposition effect runs on this rerender.
		rerender(
			<Root>
				<ContextualButton direction="right middle" open popupComponent={popup}>
					A much longer activator label
				</ContextualButton>
			</Root>
		);

		const popupContainerAfter = screen.getByRole('alert').querySelector('[class][style]');

		expect(popupContainerAfter).toBeInTheDocument();
		expect(popupContainerAfter.style.top).not.toBe('');
	});

	// Guard for the hole punch scrim staying aligned with the activator.
	// The `holeBounds` were previously measured once, in an effect keyed on the (effectively
	// constant) holepunch flag, so the scrim's hole never moved when the popup repositioned
	// (e.g. after a wrapped-component update). `holeBounds` are now measured inside
	// `positionContextualPopup` from the same rect used to position the popup, so the hole is
	// re-applied on every reposition. This changes the activator's measured rect between the
	// initial open and a wrapped-component update and asserts the scrim's `--hole-*` custom
	// properties are recomputed from the new rect. With the old once-only measurement the
	// values would stay at the initial rect and this test would fail.
	test('should update the hole punch scrim hole to match the activator when the wrapped component is updated', () => {
		// `--hole-*` are set via ri.unit(px, 'rem'); the rem factor is 12, so px/12 + 'rem'.
		const toRem = (px) => `${px / 12}rem`;

		// Distinct rects: the whole document uses `initialRect` until we swap it below.
		const initialRect = {width: 1800, height: 1000, top: 500, left: 500, bottom: 1500, right: 2300};
		const updatedRect = {width: 900, height: 400, top: 200, left: 300, bottom: 600, right: 1200};
		let currentRect = initialRect;
		global.Element.prototype.getBoundingClientRect = jest.fn(() => ({...currentRect}));

		const Root = FloatingLayerDecorator('div');
		const popup = () => <div><Button>Button</Button></div>;
		const {rerender} = render(
			<Root>
				<ContextualButton scrimType="holepunch" open popupComponent={popup}>
					Hello
				</ContextualButton>
			</Root>
		);

		const scrim = screen.getByRole('alert').previousElementSibling;

		expect(scrim).toHaveClass('holePunchScrim');
		// Hole matches the activator's initial rect.
		expect(scrim.style.getPropertyValue('--hole-width')).toBe(toRem(initialRect.width));
		expect(scrim.style.getPropertyValue('--hole-height')).toBe(toRem(initialRect.height));
		expect(scrim.style.getPropertyValue('--hole-top')).toBe(toRem(initialRect.top));
		expect(scrim.style.getPropertyValue('--hole-left')).toBe(toRem(initialRect.left));

		// The activator now measures a different rect; updating the wrapped component runs the
		// reposition effect, which must re-measure the hole.
		currentRect = updatedRect;
		rerender(
			<Root>
				<ContextualButton scrimType="holepunch" open popupComponent={popup}>
					A much longer activator label
				</ContextualButton>
			</Root>
		);

		const scrimAfter = screen.getByRole('alert').previousElementSibling;

		// Hole tracks the new activator rect rather than the stale initial one.
		expect(scrimAfter.style.getPropertyValue('--hole-width')).toBe(toRem(updatedRect.width));
		expect(scrimAfter.style.getPropertyValue('--hole-height')).toBe(toRem(updatedRect.height));
		expect(scrimAfter.style.getPropertyValue('--hole-top')).toBe(toRem(updatedRect.top));
		expect(scrimAfter.style.getPropertyValue('--hole-left')).toBe(toRem(updatedRect.left));
	});

	// The ref API is registered through ApiDecorator. It has to keep working after re-renders and
	// move an open popup when its measured size changes.
	test('should reposition an open popup when positionContextualPopup is called', () => {
		const ref = createRef();
		const Root = FloatingLayerDecorator('div');
		const activatorRect = {width: 100, height: 40, top: 800, left: 400, bottom: 840, right: 500};
		let popupRect = {width: 120, height: 80, top: 0, left: 0, bottom: 80, right: 120};
		const originalInnerWidth = window.innerWidth;
		const originalInnerHeight = window.innerHeight;

		window.innerWidth = 1920;
		window.innerHeight = 1080;
		global.Element.prototype.getBoundingClientRect = jest.fn(function () {
			if (typeof this.closest === 'function' && this.closest('[role="alert"]')) {
				return {...popupRect};
			}

			return {...activatorRect};
		});

		try {
			const popup = () => <div>Item</div>;
			const {rerender} = render(
				<Root>
					<ContextualButton direction="above" popupComponent={popup} ref={ref}>
						Hello
					</ContextualButton>
				</Root>
			);

			expect(ref.current.positionContextualPopup).toEqual(expect.any(Function));

			rerender(
				<Root>
					<ContextualButton direction="above" open popupComponent={popup} ref={ref}>
						Hello
					</ContextualButton>
				</Root>
			);

			const popupContainer = screen.getByRole('alert').querySelector('[class][style]');
			const topBefore = popupContainer.style.top;

			expect(topBefore).not.toBe('');

			// Content grew. Nothing else repositions the popup until the ref API is called.
			popupRect = {width: 120, height: 280, top: 0, left: 0, bottom: 280, right: 120};

			act(() => {
				ref.current.positionContextualPopup();
			});

			const topAfter = screen.getByRole('alert').querySelector('[class][style]').style.top;

			expect(topAfter).not.toBe(topBefore);
			expect(parseFloat(topAfter)).toBeLessThan(parseFloat(topBefore));
		} finally {
			window.innerWidth = originalInnerWidth;
			window.innerHeight = originalInnerHeight;
		}
	});

	test('should create and observe with `ResizeObserver` when the popup opened and disconnect when the popup closed', () => {
		const originalObserver = global.ResizeObserver;

		const MockObserverInstance = {
			observe: jest.fn(),
			disconnect: jest.fn()
		};
		global.ResizeObserver = jest.fn().mockImplementation(() => MockObserverInstance);

		const Root = FloatingLayerDecorator('div');
		const {rerender} = render(
			<Root>
				<ContextualButton data-testid="contextualButton" open popupComponent={() => <div><Button>Button</Button></div>}>
					Hello
				</ContextualButton>
			</Root>
		);

		const contextualButton = screen.getByTestId('contextualButton');

		expect(contextualButton).toBeInTheDocument();
		expect(MockObserverInstance.observe).toHaveBeenCalled();

		rerender(
			<Root>
				<ContextualButton data-testid="contextualButton" popupComponent={() => <div><Button>Button</Button></div>}>
					Hello
				</ContextualButton>
			</Root>
		);

		expect(MockObserverInstance.disconnect).toHaveBeenCalled();

		global.ResizeObserver = originalObserver;
	});
});
