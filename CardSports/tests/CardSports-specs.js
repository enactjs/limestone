import '@testing-library/jest-dom';
import {render, screen} from '@testing-library/react';

import {svgGenerator} from '@enact/ui/internal/svg';

import {CardSportsBase} from '../CardSports';

const src = {
	'hd': svgGenerator(200, 200, '000000', 'ffffff', '200x200'),
	'fhd': svgGenerator(300, 300, '000000', 'ffffff', '300x300'),
	'uhd': svgGenerator(600, 600, '000000', 'ffffff', '600x600')
};

describe('CardSports', () => {
	test('should apply `sports` class', () => {
		render(
			<CardSportsBase
				data-testid="card"
				leftTeam={{backgroundColor: '#1b2a4a', score: '1/0'}}
				rightTeam={{backgroundColor: '#e31c23', score: '0/2'}}
			/>
		);

		expect(screen.getByTestId('card')).toHaveClass('sports');
	});

	test('should render the composed team score without requiring `src`', () => {
		render(
			<CardSportsBase
				leftTeam={{backgroundColor: '#1b2a4a', score: '0/0'}}
				rightTeam={{backgroundColor: '#e31c23', score: '1/1'}}
			/>
		);

		const scoreContainer = screen.getByText(':');
		expect(scoreContainer).toHaveTextContent('0/0:1/1');
	});

	test('should render team logos with the same badge implementation as `primaryBadge`', () => {
		render(
			<CardSportsBase
				leftTeam={{logo: 'Left Logo', score: '0/0'}}
				rightTeam={{logo: <div data-testid="right-team-logo" />, score: '0/0'}}
			/>
		);

		expect(screen.getByText('Left Logo')).toBeInTheDocument();
		expect(screen.getByTestId('right-team-logo')).toBeInTheDocument();
	});

	test('should not render `captionImageIconsSrc` when `captionOverlay` is true', () => {
		render(
			<CardSportsBase
				captionImageIconsSrc={[src]}
				captionOverlay
				leftTeam={{backgroundColor: '#1b2a4a', score: '0/0'}}
				rightTeam={{backgroundColor: '#e31c23', score: '0/0'}}
			>
				Title
			</CardSportsBase>
		);

		expect(screen.queryAllByRole('img')).toHaveLength(2);
	});

	test('should still render `imageOverlay` after the sports overlay', () => {
		render(
			<CardSportsBase
				imageOverlay={<div>Extra Overlay</div>}
				leftTeam={{backgroundColor: '#1b2a4a', score: '0/0'}}
				rightTeam={{backgroundColor: '#e31c23', score: '0/0'}}
			/>
		);

		const scoreContainer = screen.getByText(':');

		expect(screen.getByText('Extra Overlay')).toBeInTheDocument();
		expect(scoreContainer).toHaveTextContent('0/0:0/0');
	});

	test('should still render `primaryBadge` and `secondaryBadge`', () => {
		render(
			<CardSportsBase
				leftTeam={{backgroundColor: '#1b2a4a', score: '0/0'}}
				primaryBadge="Primary Badge"
				rightTeam={{backgroundColor: '#e31c23', score: '0/0'}}
				secondaryBadge="Secondary Badge"
			/>
		);

		expect(screen.getByText('Primary Badge')).toBeInTheDocument();
		expect(screen.getByText('Secondary Badge')).toBeInTheDocument();
	});

	test('should render a secondary score under each team score', () => {
		render(
			<CardSportsBase
				leftTeam={{backgroundColor: '#1b2a4a', score: '2', secondaryScore: '1/2'}}
				rightTeam={{backgroundColor: '#e31c23', score: '1', secondaryScore: '0/1'}}
			/>
		);

		const scoreContainer = screen.getByText('2').parentElement;

		expect(screen.getByText('1/2')).toBeInTheDocument();
		expect(screen.getByText('1')).toBeInTheDocument();
		expect(screen.getByText('0/1')).toBeInTheDocument();
		expect(scoreContainer).toHaveTextContent('2:11/2:0/1');
		expect(scoreContainer.textContent.match(/:/g)).toHaveLength(2);
	});

	test('should include the secondary score in the aria-label', () => {
		render(
			<CardSportsBase
				leftTeam={{backgroundColor: '#1b2a4a', score: '2', secondaryScore: '1/2'}}
				rightTeam={{backgroundColor: '#e31c23', score: '1', secondaryScore: '0/1'}}
			>
				Title
			</CardSportsBase>
		);

		expect(screen.getByLabelText('Title 2 : 1 1/2 : 0/1')).toBeInTheDocument();
	});

	test('should use the provided `aria-label` instead of generating one', () => {
		render(
			<CardSportsBase
				aria-label="Custom label"
				leftTeam={{backgroundColor: '#1b2a4a', score: '2', secondaryScore: '1/2'}}
				rightTeam={{backgroundColor: '#e31c23', score: '1', secondaryScore: '0/1'}}
			>
				Title
			</CardSportsBase>
		);

		expect(screen.getByLabelText('Custom label')).toBeInTheDocument();
		expect(screen.queryByLabelText('Title 2 : 1 1/2 : 0/1')).not.toBeInTheDocument();
	});

	test('should render a single score when only one team has a score', () => {
		render(
			<CardSportsBase
				leftTeam={{backgroundColor: '#1b2a4a', score: '1/0'}}
				rightTeam={{backgroundColor: '#e31c23'}}
			/>
		);

		expect(screen.getByText('1/0')).toBeInTheDocument();
	});

	test('should not render a score pill when neither team has a score', () => {
		render(
			<CardSportsBase
				data-testid="card"
				leftTeam={{backgroundColor: '#1b2a4a'}}
				rightTeam={{backgroundColor: '#e31c23'}}
			/>
		);

		expect(screen.getByTestId('card')).toHaveClass('sports');
		expect(screen.queryByText(' : ', {exact: false})).not.toBeInTheDocument();
	});

	test('should not render `captionImageIconsSrc` when `captionOverlayOnFocus` is true', () => {
		render(
			<CardSportsBase
				captionImageIconsSrc={[src]}
				captionOverlayOnFocus
				leftTeam={{backgroundColor: '#1b2a4a', score: '0/0'}}
				rightTeam={{backgroundColor: '#e31c23', score: '0/0'}}
			>
				Title
			</CardSportsBase>
		);

		expect(screen.queryAllByRole('img')).toHaveLength(2);
	});

	test('should compose its `aria-label` from the captions, the score and the selected state', () => {
		render(
			<CardSportsBase
				data-testid="card"
				label="Live"
				leftTeam={{backgroundColor: '#1b2a4a', score: '2'}}
				rightTeam={{backgroundColor: '#e31c23', score: '1'}}
				secondaryLabel="Round 1"
				selected
			>
				Match
			</CardSportsBase>
		);

		expect(screen.getByTestId('card')).toHaveAttribute('aria-label', 'Match Live Round 1 2 : 1 Selected');
	});

	test('should compose its `aria-label` from the available parts only', () => {
		render(
			<CardSportsBase
				data-testid="card"
				leftTeam={{backgroundColor: '#1b2a4a', score: '3'}}
				rightTeam={{backgroundColor: '#e31c23'}}
			/>
		);

		expect(screen.getByTestId('card')).toHaveAttribute('aria-label', ' 3');
	});

	test('should use a given `aria-label` as is', () => {
		render(
			<CardSportsBase
				aria-label="Custom label"
				data-testid="card"
				label="Live"
				leftTeam={{backgroundColor: '#1b2a4a', score: '2'}}
				rightTeam={{backgroundColor: '#e31c23', score: '1'}}
			>
				Match
			</CardSportsBase>
		);

		expect(screen.getByTestId('card')).toHaveAttribute('aria-label', 'Custom label');
	});
});
