import '@testing-library/jest-dom';
import {act, render, screen} from '@testing-library/react';

import {PageViews, Page} from '../../../PageViews';
import {Panel, Panels} from '../../../Panels';
import WizardPanels, {Panel as WizardPanel} from '../../../WizardPanels';

const frame = 10;
const motionDuration = 500;

let animations = [];

// An animation that only progresses with `elapse()`, so that it can be interrupted in the middle
class MockAnimation {
	constructor (node, keyframes, {delay = 0, direction = 'normal', duration = 0, fill = 'none'} = {}) {
		this.node = node;
		this.keyframes = keyframes;
		this.delay = delay;
		this.direction = direction;
		this.end = delay + duration;
		this.fill = fill;
		this.time = 0;
		this.rate = 1;
		this.playState = 'running';
		this.onfinish = null;
		this.oncancel = null;
	}

	get active () {
		return this.playState === 'running' || (this.playState === 'finished' && this.fill === 'forwards');
	}

	get progress () {
		const duration = this.end - this.delay;
		const progress = duration ? Math.min(Math.max((this.time - this.delay) / duration, 0), 1) : 1;
		return this.direction === 'reverse' ? 1 - progress : progress;
	}

	getValue (property, parse) {
		const frames = this.keyframes
			.map((keyframe, index) => ({offset: index / (this.keyframes.length - 1), ...keyframe}))
			.filter((keyframe) => property in keyframe);
		const next = Math.max(frames.findIndex(({offset}) => offset >= this.progress), 1);
		const [from, to] = [frames[next - 1], frames[next]];
		const ratio = (this.progress - from.offset) / (to.offset - from.offset);

		return parse(from[property]) + (parse(to[property]) - parse(from[property])) * ratio;
	}

	advance (ms) {
		if (this.playState !== 'running') return;
		this.time = Math.min(Math.max(this.time + ms * this.rate, 0), this.end);
		if (this.time === (this.rate > 0 ? this.end : 0)) this.complete();
	}

	complete () {
		this.playState = 'finished';
		if (this.onfinish) this.onfinish();
	}

	finish () {
		if (this.playState !== 'running') return;
		this.time = this.rate > 0 ? this.end : 0;
		this.complete();
	}

	cancel () {
		if (this.playState === 'idle') return;
		this.playState = 'idle';
		if (this.oncancel) this.oncancel();
	}

	reverse () {
		this.rate *= -1;
		// Like the browser, play from the other end when there is nothing left to play
		if (this.time === (this.rate > 0 ? this.end : 0)) this.time = this.rate > 0 ? 0 : this.end;
		this.playState = 'running';
	}
}

const getRunning = () => animations.filter(({playState}) => playState === 'running');

const parseTransform = (value) => (!value || value === 'none' ? 0 : Number(/translateX\((-?[\d.]+)/.exec(value)[1]));
const parseOpacity = (value) => (value === '' ? 1 : Number(value));

// The last active animation of the node decides its style, then the inline style
const getStyle = (node, property, parse) => {
	const animation = animations.findLast((candidate) => (
		candidate.node === node && candidate.active && candidate.keyframes.some((keyframe) => property in keyframe)
	));

	return animation ? animation.getValue(property, parse) : parse(node.style[property]);
};

const getViews = () => screen.queryAllByText(/^View \d+$/).map((content) => {
	const {node} = animations.find((animation) => animation.node.contains(content)) || {};

	return {
		name: content.textContent,
		opacity: node ? getStyle(node, 'opacity', parseOpacity) : 1,
		position: node ? getStyle(node, 'transform', parseTransform) : 0
	};
});

// The nodes of the views moved by the arranger. Unlike `getViews()`, this includes the panels whose
// children are hidden during the transition.
const getMovedNodes = () => {
	const nodes = animations
		.filter(({keyframes, node}) => node.isConnected && keyframes.some((keyframe) => 'transform' in keyframe))
		.map(({node}) => node);

	return [...new Set(nodes)].map((node) => ({
		node,
		opacity: getStyle(node, 'opacity', parseOpacity),
		position: getStyle(node, 'transform', parseTransform)
	}));
};

// Returns the moved nodes of each frame
const elapse = (ms) => {
	const frames = [];

	for (let time = 0; time < ms; time += frame) {
		act(() => {
			jest.advanceTimersByTime(frame);
			animations.slice().forEach((animation) => animation.advance(frame));
		});
		frames.push(getMovedNodes());
	}

	return frames;
};

// The largest change of a view between two consecutive frames
const getLargestStep = (frames, property) => Math.max(...frames.slice(1).flatMap((moved, index) => (
	moved.map((view) => {
		const previous = frames[index].find(({node}) => node === view.node);
		return previous ? Math.abs(view[property] - previous[property]) : 0;
	})
)));

const indices = Array.from({length: 8}, (_, index) => index);
const getContent = (index) => <div>{`View ${index}`}</div>;

const PageViewsTest = (props) => (
	<PageViews {...props}>
		{indices.map((index) => <Page key={index}>{getContent(index)}</Page>)}
	</PageViews>
);

const PanelsTest = (props) => (
	<Panels {...props}>
		{indices.map((index) => <Panel key={index}>{getContent(index)}</Panel>)}
	</Panels>
);

const WizardPanelsTest = (props) => (
	<WizardPanels {...props}>
		{indices.map((index) => <WizardPanel key={index} title={`Title ${index}`}>{getContent(index)}</WizardPanel>)}
	</WizardPanels>
);

// Renders the component at rest on `initialIndex`
const renderViews = (Component, initialIndex) => {
	const onTransition = jest.fn();
	const {rerender, unmount} = render(<Component index={initialIndex} onTransition={onTransition} />);
	elapse(motionDuration * 2);
	onTransition.mockClear();

	return {
		goTo: (index) => rerender(<Component index={index} onTransition={onTransition} />),
		onTransition,
		unmount
	};
};

const expectSettledOn = (index) => {
	expect(getRunning()).toHaveLength(0);
	expect(getViews()).toEqual([{name: `View ${index}`, opacity: 1, position: 0}]);
};

describe.each([
	['PageViews', PageViewsTest],
	['Panels', PanelsTest],
	['WizardPanels', WizardPanelsTest]
])('%s motion', (componentName, Component) => {
	let style;

	beforeEach(() => {
		jest.useFakeTimers();
		animations = [];
		style = document.createElement('style');
		document.head.appendChild(style);
		// The setup file of the CLI restores its own mock before each test
		global.Element.prototype.animate = function (keyframes, options) {
			const animation = new MockAnimation(this, keyframes, options);
			animations.push(animation);
			return animation;
		};
	});

	afterEach(() => {
		style.remove();
		jest.useRealTimers();
	});

	describe.each([
		['the default motion', ''],
		// jsdom does not inherit custom properties, so the motion is set on every node
		['the motion tokens', `* {
			--lime-view-enter-motion: transform 470ms 30ms linear, opacity 380ms 120ms linear;
			--lime-view-exit-motion: transform 500ms 0ms linear, opacity 250ms 0ms linear;
			--lime-view-motion-distance: 100rem;
		}`]
	])('interrupted with %s', (motionName, motion) => {
		beforeEach(() => {
			style.textContent = motion;
		});

		test.each([
			['moving forward', [3, 4, 5], 5],
			['moving backward', [1, 0], 0],
			['returning to the previous view', [3, 2], 2],
			['changing the direction repeatedly', [3, 2, 3, 4, 3], 3]
		])('should settle on the last view when %s before the motion ends', (name, path, last) => {
			const {goTo} = renderViews(Component, 2);

			path.forEach((index, step) => {
				goTo(index);
				// A reversed motion only has the time already played left
				elapse(step === 0 ? 100 : 40);
				expect(getRunning().length).toBeGreaterThan(0);
			});
			elapse(motionDuration * 2);

			expectSettledOn(last);
		});

		test.each([
			['moving forward', [3, 4, 5], 5],
			['returning to the previous view', [3, 2], 2],
			['changing the direction repeatedly', [3, 2, 3], 3]
		])('should settle on the last view when %s before the motion starts', (name, path, last) => {
			const {goTo} = renderViews(Component, 2);

			path.forEach(goTo);
			elapse(motionDuration * 2);

			expectSettledOn(last);
		});

		test('should return from the current position when the direction is reversed', () => {
			const {goTo} = renderViews(Component, 2);

			goTo(3);
			const before = elapse(150);
			// Both views are between their starting and ending positions
			expect(before.at(-1)).toHaveLength(2);
			expect(before.at(-1).every(({position}) => position !== 0 && Math.abs(position) < 100)).toBe(true);
			goTo(2);
			const after = elapse(motionDuration);

			const frames = [...before.slice(-1), ...after];
			// 100% in 250ms is 4% per frame
			expect(getLargestStep(frames, 'position')).toBeLessThan(5);
			expect(getLargestStep(frames, 'opacity')).toBeLessThan(0.05);
			expectSettledOn(2);
		});

		test('should fire `onTransition` once after the direction is reversed', () => {
			const {goTo, onTransition} = renderViews(Component, 2);

			goTo(3);
			elapse(100);
			goTo(2);
			expect(onTransition).not.toHaveBeenCalled();
			elapse(motionDuration * 2);

			expect(onTransition).toHaveBeenCalledTimes(1);
		});

		test('should cancel the motion when unmounted', () => {
			const {goTo, onTransition, unmount} = renderViews(Component, 2);

			goTo(3);
			elapse(100);
			const interrupted = getRunning();
			expect(interrupted.length).toBeGreaterThan(0);

			unmount();

			expect(getRunning()).toHaveLength(0);
			// The browser may still send a finish event that was queued before the unmount
			expect(() => interrupted.forEach(({onfinish}) => onfinish?.())).not.toThrow();
			expect(onTransition).not.toHaveBeenCalled();
		});
	});
});
