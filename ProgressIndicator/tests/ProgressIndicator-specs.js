import '@testing-library/jest-dom';
import {fireEvent, render, screen} from '@testing-library/react';

import ProgressIndicator, {ProgressIndicatorBase} from '../ProgressIndicator';

const getDots = () => screen.getByTestId('progressIndicator').children;

describe('ProgressIndicator Specs', () => {
	test('should render two dots with no props specified', () => {
		render(<ProgressIndicatorBase data-testid="progressIndicator" />);

		const expected = 2;

		expect(getDots()).toHaveLength(expected);
	});

	test('should render five dots with `total` set to 5', () => {
		render(<ProgressIndicatorBase data-testid="progressIndicator" total={5} />);

		const expected = 5;

		expect(getDots()).toHaveLength(expected);
	});

	test.each([0, 1])('should render nothing with `total` set to %p', (total) => {
		const {container} = render(<ProgressIndicatorBase total={total} />);

		expect(container).toBeEmptyDOMElement();
	});

	test('should indicate the first dot as current with no props specified', () => {
		render(<ProgressIndicatorBase data-testid="progressIndicator" />);
		const dots = getDots();

		const expected = 'current';

		expect(dots.item(0)).toHaveClass(expected);
		expect(dots.item(1)).not.toHaveClass(expected);
	});

	test('should correctly indicate the `index`', () => {
		render(<ProgressIndicatorBase data-testid="progressIndicator" index={1} total={3} />);
		const dots = getDots();

		const expected = 'current';

		expect(dots.item(0)).not.toHaveClass(expected);
		expect(dots.item(1)).toHaveClass(expected);
		expect(dots.item(2)).not.toHaveClass(expected);
	});

	test('should render the fill only in the current dot', () => {
		render(<ProgressIndicatorBase data-testid="progressIndicator" index={1} total={3} />);
		const dots = getDots();

		expect(dots.item(0)).toBeEmptyDOMElement();
		expect(dots.item(1).firstElementChild).toHaveClass('fill');
		expect(dots.item(2)).toBeEmptyDOMElement();
	});

	test('should have no progress with no props specified', () => {
		render(<ProgressIndicatorBase data-testid="progressIndicator" />);
		const progressIndicator = screen.getByTestId('progressIndicator');

		const expected = '0';

		expect(progressIndicator.style.getPropertyValue('--lime-progressindicator-proportion')).toBe(expected);
	});

	test.each([
		[0.25, '0.25'],
		[0.5, '0.5'],
		[1, '1'],
		[-1, '0'],
		[2, '1']
	])('should set `progress` %p as proportion %p', (progress, expected) => {
		render(<ProgressIndicatorBase data-testid="progressIndicator" progress={progress} />);
		const progressIndicator = screen.getByTestId('progressIndicator');

		expect(progressIndicator.style.getPropertyValue('--lime-progressindicator-proportion')).toBe(expected);
	});

	test('should keep the supplied `style`', () => {
		render(<ProgressIndicatorBase data-testid="progressIndicator" style={{opacity: 0.5}} />);
		const progressIndicator = screen.getByTestId('progressIndicator');

		expect(progressIndicator).toHaveStyle({opacity: 0.5});
	});

	test('should call `onSelect` with the index of the clicked dot', () => {
		const handleSelect = jest.fn();
		render(<ProgressIndicatorBase data-testid="progressIndicator" onSelect={handleSelect} total={3} />);

		fireEvent.click(getDots().item(2));

		const expected = {type: 'onSelect', index: 2};

		expect(handleSelect).toHaveBeenCalledTimes(1);
		expect(handleSelect).toHaveBeenCalledWith(expect.objectContaining(expected));
	});

	test('should call `onSelect` when the current dot is clicked', () => {
		const handleSelect = jest.fn();
		render(<ProgressIndicatorBase data-testid="progressIndicator" index={1} onSelect={handleSelect} total={3} />);

		fireEvent.click(getDots().item(1));

		const expected = {type: 'onSelect', index: 1};

		expect(handleSelect).toHaveBeenCalledWith(expect.objectContaining(expected));
	});

	test('should not change the current dot by itself when a dot is clicked', () => {
		render(<ProgressIndicatorBase data-testid="progressIndicator" total={3} />);
		const dots = getDots();

		fireEvent.click(dots.item(2));

		const expected = 'current';

		expect(dots.item(0)).toHaveClass(expected);
		expect(dots.item(2)).not.toHaveClass(expected);
	});

	test('should apply the skin with `ProgressIndicator`', () => {
		render(<ProgressIndicator data-testid="progressIndicator" />);
		const progressIndicator = screen.getByTestId('progressIndicator');

		const expected = 'progressIndicator';

		expect(progressIndicator).toHaveClass(expected);
		expect(progressIndicator.children).toHaveLength(2);
	});
});
