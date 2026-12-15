import {FloatingLayerDecorator} from '@enact/ui/FloatingLayer';
import '@testing-library/jest-dom';
import {createEvent, fireEvent, render, screen} from '@testing-library/react';

import {Alert, AlertBase, AlertImage} from '../Alert';
import Button from '../../Button';

const FloatingLayerController = FloatingLayerDecorator('div');

describe('Alert', () => {
	test('should be rendered opened if open is set to true', () => {
		render(
			<FloatingLayerController>
				<Alert open />
			</FloatingLayerController>
		);
		const alert = screen.getByRole('alert');

		expect(alert).toBeInTheDocument();
	});

	test('should not be rendered if open is set to false', () => {
		render(
			<FloatingLayerController>
				<Alert />
			</FloatingLayerController>
		);
		const alert = screen.queryByRole('alert');

		expect(alert).toBeNull();
	});

	test('should render title', () => {
		render(
			<FloatingLayerController>
				<AlertBase open title="alert title" />
			</FloatingLayerController>

		);
		const alert = screen.getByRole('alert');

		const expected = 'alert title';

		expect(alert).toHaveTextContent(expected);
	});

	test('should render content', () => {
		render(
			<FloatingLayerController>
				<AlertBase open title="alert title">
					{'alert message'}
				</AlertBase>
			</FloatingLayerController>

		);
		const alert = screen.getByRole('alert');

		const actual = alert.textContent;
		const expected = 'alert message';

		expect(actual).toContain(expected);
	});

	test('should render to empty string if children is not set', () => {
		render(
			<FloatingLayerController>
				<AlertBase open title="alert title" />
			</FloatingLayerController>

		);
		const alert = screen.getByRole('alert');

		const actual = alert.querySelector('.content').hasChildNodes();

		expect(actual).toBeFalsy();
	});

	test('should have `icon` className if `type` prop is set to `icon`', () => {
		render(
			<FloatingLayerController>
				<Alert open title="alert title">
					<image>
						<AlertImage src="testIconImage.png" type="icon" />
					</image>
					<buttons>
						<Button>yes</Button>
					</buttons>
				</Alert>
			</FloatingLayerController>
		);
		const image = screen.getAllByRole('img')[0];

		const expectedClass = 'icon';

		expect(image).toHaveClass(expectedClass);
	});

	test('should have `thumbnail` className if `type` prop is set to `thumbnail`', () => {
		render(
			<FloatingLayerController>
				<Alert open title="alert title">
					<image>
						<AlertImage src="testThumbnailImage.png" type="thumbnail" />
					</image>
					<buttons>
						<Button>yes</Button>
					</buttons>
				</Alert>
			</FloatingLayerController>
		);
		const image = screen.getAllByRole('img')[0];

		const expectedClass = 'thumbnail';

		expect(image).toHaveClass(expectedClass);
	});

	test('should align buttons horizontally by default in fullscreen when button count is less than 4', () => {
		render(
			<FloatingLayerController>
				<Alert open>
					<buttons>
						<Button>yes</Button>
						<Button>no</Button>
						<Button>maybe</Button>
					</buttons>
				</Alert>
			</FloatingLayerController>
		);

		const alert = screen.getByRole('alert');
		const buttonsLayout = alert.querySelector('[id$="_buttons"]');

		expect(buttonsLayout).toHaveClass('horizontal');
	});

	test('should align buttons vertically by default in fullscreen when button count is 4', () => {
		render(
			<FloatingLayerController>
				<Alert open>
					<buttons>
						<Button>yes</Button>
						<Button>no</Button>
						<Button>maybe</Button>
						<Button>later</Button>
					</buttons>
				</Alert>
			</FloatingLayerController>
		);

		const alert = screen.getByRole('alert');
		const buttonsLayout = alert.querySelector('[id$="_buttons"]');

		expect(buttonsLayout).toHaveClass('vertical');
	});

	test('should allow overriding button direction to vertical', () => {
		render(
			<FloatingLayerController>
				<Alert open buttonDirection="vertical">
					<buttons>
						<Button>yes</Button>
						<Button>no</Button>
					</buttons>
				</Alert>
			</FloatingLayerController>
		);

		const alert = screen.getByRole('alert');
		const buttonsLayout = alert.querySelector('[id$="_buttons"]');

		expect(buttonsLayout).toHaveClass('vertical');
	});
});

describe('AlertOverlay specs', () => {
	test('should be rendered opened if open is set to true', () => {
		render(
			<FloatingLayerController>
				<Alert open type="overlay" />
			</FloatingLayerController>
		);
		const alert = screen.getByRole('alert');

		expect(alert).toBeInTheDocument();
	});

	test('should not be rendered if open is set to false', () => {
		render(
			<FloatingLayerController>
				<Alert type="overlay" />
			</FloatingLayerController>
		);
		const alert = screen.queryByRole('alert');

		expect(alert).toBeNull();
	});

	test('should render content', () => {
		render(
			<FloatingLayerController>
				<Alert open type="overlay">
					<span>
						this is alert overlay.
					</span>
					<buttons>
						<Button size="small">yes</Button>
						<Button size="small">yes</Button>
					</buttons>
				</Alert>
			</FloatingLayerController>
		);
		const alert = screen.getByRole('alert');

		const actual = alert.textContent;
		const expected = 'this is alert overlay.';

		expect(actual).toContain(expected);
	});

	test('should render to empty string if children is not set', () => {
		render(
			<FloatingLayerController>
				<AlertBase open type="overlay" />
			</FloatingLayerController>

		);
		const alert = screen.getByRole('alert');

		const actual = alert.querySelector('.content').hasChildNodes();

		expect(actual).toBeFalsy();
	});

	test('should have `icon` classname if `type` prop is set to `icon`', () => {
		render(
			<FloatingLayerController>
				<Alert open type="overlay">
					<image>
						<AlertImage src="testIconImage.png" type="icon" />
					</image>
					<buttons>
						<Button size="small">yes</Button>
					</buttons>
				</Alert>
			</FloatingLayerController>
		);
		const image = screen.getAllByRole('img')[0];

		const expectedClass = 'icon';

		expect(image).toHaveClass(expectedClass);
	});

	test('should have `icon` classname if `type` prop is set to `thumbnail`', () => {
		render(
			<FloatingLayerController>
				<Alert open type="overlay">
					<image>
						<AlertImage src="testThumbnailImage.png" type="thumbnail" />
					</image>
					<buttons>
						<Button size="small">yes</Button>
					</buttons>
				</Alert>
			</FloatingLayerController>
		);
		const image = screen.getAllByRole('img')[0];

		const expectedClass = 'thumbnail';

		expect(image).toHaveClass(expectedClass);
	});

	test('should align buttons horizontally by default in overlay when button count is 2', () => {
		render(
			<FloatingLayerController>
				<Alert open type="overlay">
					<buttons>
						<Button size="small">yes</Button>
						<Button size="small">no</Button>
					</buttons>
				</Alert>
			</FloatingLayerController>
		);

		const alert = screen.getByRole('alert');
		const buttonsLayout = alert.querySelector('[id$="_buttons"]');

		expect(buttonsLayout).toHaveClass('horizontal');
	});

	test('should align buttons vertically by default in overlay when button count is not 2', () => {
		render(
			<FloatingLayerController>
				<Alert open type="overlay">
					<buttons>
						<Button size="small">yes</Button>
					</buttons>
				</Alert>
			</FloatingLayerController>
		);

		const alert = screen.getByRole('alert');
		const buttonsLayout = alert.querySelector('[id$="_buttons"]');

		expect(buttonsLayout).toHaveClass('vertical');
	});

	test('should resolve size to `medium` when size is omitted', () => {
		render(
			<FloatingLayerController>
				<Alert open type="overlay">
					<buttons>
						<Button size="small">yes</Button>
					</buttons>
				</Alert>
			</FloatingLayerController>
		);

		const alert = screen.getByRole('alert');

		expect(alert).toHaveClass('medium');
		expect(alert).not.toHaveClass('small');
	});

	test('should align buttons vertically when size is `small` and buttonDirection is `auto` even with 2 buttons', () => {
		render(
			<FloatingLayerController>
				<Alert open type="overlay" size="small">
					<buttons>
						<Button size="small">yes</Button>
						<Button size="small">no</Button>
					</buttons>
				</Alert>
			</FloatingLayerController>
		);

		const alert = screen.getByRole('alert');
		const buttonsLayout = alert.querySelector('[id$="_buttons"]');

		expect(buttonsLayout).toHaveClass('vertical');
	});

	test('should show the title in a `large` overlay Alert', () => {
		render(
			<FloatingLayerController>
				<Alert open size="large" title="alert title" type="overlay">
					<buttons>
						<Button>yes</Button>
					</buttons>
				</Alert>
			</FloatingLayerController>
		);

		expect(screen.getByText('alert title')).toBeInTheDocument();
	});

	test('should not show the title in a `medium` overlay Alert', () => {
		render(
			<FloatingLayerController>
				<Alert open title="alert title" type="overlay">
					<buttons>
						<Button>yes</Button>
					</buttons>
				</Alert>
			</FloatingLayerController>
		);

		expect(screen.queryByText('alert title')).toBeNull();
	});

	test.each([
		['a `large` overlay', {size: 'large', type: 'overlay'}, 'large'],
		['a `medium` overlay', {type: 'overlay'}, 'small'],
		['a fullscreen', {size: 'large'}, 'small']
	])('should size the thumbnail icon of %s Alert accordingly', (_, alertProps, expected) => {
		render(
			<FloatingLayerController>
				<Alert open {...alertProps}>
					<image>
						<AlertImage src="testThumbnailImage.png" type="thumbnail" />
					</image>
					<buttons>
						<Button>yes</Button>
					</buttons>
				</Alert>
			</FloatingLayerController>
		);

		expect(screen.getAllByRole('img')[0]).toHaveClass(expected);
	});

	describe('while hiding', () => {
		const renderAlert = (props, msg, buttons) => (
			<FloatingLayerController>
				<Alert type="overlay" {...props}>
					{msg}
					{buttons ?
						<buttons>
							<Button>no</Button>
							<Button>yes</Button>
						</buttons> : null
					}
				</Alert>
			</FloatingLayerController>
		);

		const fireHideTransitionEnd = () => {
			const node = screen.getByRole('alert').parentElement;
			const event = createEvent.transitionEnd(node);
			Object.defineProperty(event, 'propertyName', {value: 'transform'});
			fireEvent(node, event);
		};

		test('should keep the content and buttons when they are cleared together with `open`', () => {
			const {rerender} = render(renderAlert({open: true}, 'alert message', true));

			rerender(renderAlert({open: false}, '', false));

			expect(screen.getByText('alert message')).toBeInTheDocument();
			expect(screen.getByText('yes')).toBeInTheDocument();

			const alert = screen.getByRole('alert');

			expect(alert).toHaveClass('horizontal');
			expect(alert).not.toHaveClass('vertical');
		});

		test('should forward `onHide` when the hide transition ends', () => {
			const handleHide = jest.fn();
			const {rerender} = render(renderAlert({onHide: handleHide, open: true}, 'alert message', true));

			rerender(renderAlert({onHide: handleHide, open: false}, '', false));
			fireHideTransitionEnd();

			expect(handleHide).toHaveBeenCalledTimes(1);
		});

		test('should render the new content when reopened after hiding', () => {
			const {rerender} = render(renderAlert({open: true}, 'first message', true));

			rerender(renderAlert({open: false}, '', false));
			fireHideTransitionEnd();
			rerender(renderAlert({open: true}, 'second message', false));

			expect(screen.getByText('second message')).toBeInTheDocument();
			expect(screen.queryByText('first message')).toBeNull();
			expect(screen.queryByText('yes')).toBeNull();
		});

		test('should render the new content when reopened before the hide transition ends', () => {
			const {rerender} = render(renderAlert({open: true}, 'first message', true));

			rerender(renderAlert({open: false}, '', false));
			rerender(renderAlert({open: true}, 'second message', true));

			expect(screen.getByText('second message')).toBeInTheDocument();
			expect(screen.queryByText('first message')).toBeNull();
		});
	});
});

describe('FittedContentCell', () => {
	const originalGetClientRects = window.Range.prototype.getClientRects;

	afterEach(() => {
		window.Range.prototype.getClientRects = originalGetClientRects;
	});

	test('should set content width based on measured rects', () => {
		window.Range.prototype.getClientRects = () => [{left: 10, right: 210}];

		render(
			<FloatingLayerController>
				<Alert open>{'text content'}</Alert>
			</FloatingLayerController>
		);

		const content = document.querySelector('[id$="_content"]');
		expect(content.style.width).toBe('200px');
	});

	test('should set content width spanning multiple rects', () => {
		window.Range.prototype.getClientRects = () => [{left: 10, right: 110}, {left: 10, right: 210}];

		render(
			<FloatingLayerController>
				<Alert open>{'text content'}</Alert>
			</FloatingLayerController>
		);

		const content = document.querySelector('[id$="_content"]');
		expect(content.style.width).toBe('200px');
	});

	test('should remeasure content width on window resize', () => {
		window.Range.prototype.getClientRects = () => [{left: 10, right: 210}];

		render(
			<FloatingLayerController>
				<Alert open>{'text content'}</Alert>
			</FloatingLayerController>
		);

		const content = document.querySelector('[id$="_content"]');
		expect(content.style.width).toBe('200px');

		window.Range.prototype.getClientRects = () => [{left: 10, right: 310}];
		window.dispatchEvent(new Event('resize'));

		expect(content.style.width).toBe('300px');
	});

	test('should leave the content width unset when the content has no text rects', () => {
		window.Range.prototype.getClientRects = () => [];

		render(
			<FloatingLayerController>
				<Alert open>{'text content'}</Alert>
			</FloatingLayerController>
		);

		const content = document.querySelector('[id$="_content"]');
		expect(content.style.width).toBe('');
	});
});
