import BodyText from '@enact/limestone/BodyText';
import ProgressIndicator, {ProgressIndicatorBase} from '@enact/limestone/ProgressIndicator';
import {mergeComponentMetadata} from '@enact/storybook-utils';
import {action} from '@enact/storybook-utils/addons/actions';
import {boolean, range} from '@enact/storybook-utils/addons/controls';
import {useCallback, useEffect, useState} from 'react';

ProgressIndicator.displayName = 'ProgressIndicator';
const Config = mergeComponentMetadata('ProgressIndicator', ProgressIndicatorBase, ProgressIndicator);

// Drives `index` and `progress` from the app, the way a banner or a carousel would: the current
// dot fills over `duration` seconds, then the next content becomes the current one.
const AutoProgressIndicator = ({duration, paused, total}) => {
	const [{index, progress}, setPosition] = useState({index: 0, progress: 0});

	const handleSelect = useCallback((ev) => {
		action('onSelect')(ev);
		setPosition({index: ev.index, progress: 0});
	}, []);

	useEffect(() => {
		if (paused) return;

		let frame, last;
		const step = (now) => {
			const elapsed = last == null ? 0 : now - last;
			last = now;

			setPosition((prev) => {
				const next = prev.progress + elapsed / (duration * 1000);

				return next < 1 ? {index: prev.index, progress: next} : {index: (prev.index + 1) % total, progress: 0};
			});
			frame = window.requestAnimationFrame(step);
		};
		frame = window.requestAnimationFrame(step);

		return () => window.cancelAnimationFrame(frame);
	}, [duration, paused, total]);

	const current = index < total ? index : 0;

	return (
		<div>
			<BodyText>{`Content ${current + 1} of ${total}`}</BodyText>
			<ProgressIndicator
				index={current}
				onSelect={handleSelect}
				progress={progress}
				total={total}
			/>
		</div>
	);
};

export default {
	title: 'Limestone/ProgressIndicator',
	component: 'ProgressIndicator'
};

export const _ProgressIndicator = (args) => {
	const controls = {
		index: args['index'],
		progress: args['progress'],
		total: args['total']
	};

	return (
		<ProgressIndicator
			onSelect={action('onSelect')}
			{...controls}
		/>
	);
};

range('index', _ProgressIndicator, Config, {min: 0, max: 9}, 0);
range('progress', _ProgressIndicator, Config, {min: 0, max: 1, step: 0.01}, 0.5);
range('total', _ProgressIndicator, Config, {min: 2, max: 10}, 5);

_ProgressIndicator.storyName = 'ProgressIndicator';
_ProgressIndicator.parameters = {
	info: {
		text: 'Basic usage of ProgressIndicator'
	}
};

export const WithAutoProgress = (args) => (
	<AutoProgressIndicator
		duration={args['duration (sec)']}
		paused={args['paused']}
		total={args['total']}
	/>
);

range('duration (sec)', WithAutoProgress, Config, {min: 1, max: 10}, 3);
boolean('paused', WithAutoProgress, Config, false);
range('total', WithAutoProgress, Config, {min: 2, max: 10}, 5);

WithAutoProgress.storyName = 'with auto progress';
WithAutoProgress.parameters = {
	info: {
		text: 'ProgressIndicator driven by the app: each dot fills in turn, then the next one becomes current'
	}
};
