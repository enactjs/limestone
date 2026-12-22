import Alert, {AlertBase, AlertImage} from '@enact/limestone/Alert';
import BodyText from '@enact/limestone/BodyText';
import Button from '@enact/limestone/Button';
import CheckboxItem from '@enact/limestone/CheckboxItem';
import ProgressBar from '@enact/limestone/ProgressBar';
import Scroller from '@enact/limestone/Scroller';
import {mergeComponentMetadata} from '@enact/storybook-utils';
import {action} from '@enact/storybook-utils/addons/actions';
import {boolean, select, text} from '@enact/storybook-utils/addons/controls';
import {svgGenerator} from '@enact/ui/internal/svg';
import {Row} from '@enact/ui/Layout';
import ri from '@enact/ui/resolution';
import {useCallback, useEffect, useRef, useState} from 'react';

import css from './Alert.module.less';

Alert.displayName = 'Alert';
AlertImage.displayName = 'AlertImage';
const Config = mergeComponentMetadata('Alert', AlertBase, Alert);
const ImageConfig = mergeComponentMetadata('AlertImage', AlertImage);

const inputData = {
	longTitle:
	'Core, The building blocks of an Enact application. Limestone, our touch-centric UI library.',
	longChildren:
	'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean ac tellus in velit ornare commodo. Nam dignissim fringilla nulla, sit amet hendrerit sapien laoreet quis. Praesent quis tellus non diam viverra feugiat. In quis mattis purus, quis tristique mi. Mauris vitae tellus tempus, convallis ligula id, laoreet eros. Nullam eu tempus odio, non mollis tellus. Phasellus vitae iaculis nisl. Sed ipsum felis, suscipit vel est quis, interdum pretium dolor.'
};

export default {
	title: 'Limestone/Alert',
	component: 'Alert'
};

const prop = {
	twoButtons:
	<buttons>
		<Button>Button Label</Button>
		<Button>Button Label</Button>
	</buttons>,
	twoSmallButtons:
	<buttons>
		<Button size="small">Button Label</Button>
		<Button size="small">Button Label</Button>
	</buttons>,
	threeButtons:
	<buttons>
		<Button>Button Label</Button>
		<Button>Button Label</Button>
		<Button>Button Label</Button>
	</buttons>,
	threeSmallButtons:
	<buttons>
		<Button size="small">Button Label</Button>
		<Button size="small">Button Label</Button>
		<Button size="small">Button Label</Button>
	</buttons>
};

export const WithLongTitle = (args) => {
	const controls = {
		buttonDirection: args['buttonDirection'],
		open: args['open'],
		size: args['size'],
		title: args['title'],
		type: args['type']
	};

	return (
		<Alert
			{...controls}
			onClose={action('onClose')}
		>
			{args['image'] ? (
				<image>
					<AlertImage src={args['src']} type={args['type (image)']} />
				</image>
			) : null}
			{args['type'] === 'fullscreen' ? prop.twoButtons : prop.twoSmallButtons}
			{args['children']}
		</Alert>
	);
};

boolean('open', WithLongTitle, Config);
text('title', WithLongTitle, Config, inputData.longTitle);
select('type', WithLongTitle, ['fullscreen', 'overlay'], Config);
select('size', WithLongTitle, ['small', 'medium', 'large'], Config);
select('buttonDirection', WithLongTitle, ['auto', 'horizontal', 'vertical'], Config, 'auto');
text('children', WithLongTitle, Config, 'Additional text content for Alert');
boolean('image', WithLongTitle, ImageConfig);
select('type (image)', WithLongTitle, ['icon', 'thumbnail'], ImageConfig, 'icon');
text('src', WithLongTitle, ImageConfig, svgGenerator(240, 240, 'd8d8d8', '6e6e6e', 'image'));

WithLongTitle.storyName = 'with long title';

export const WithLongChildren = (args) => {
	const controls = {
		buttonDirection: args['buttonDirection'],
		open: args['open'],
		size: args['size'],
		title: args['title'],
		type: args['type']
	};

	return (
		<Alert
			{...controls}
			onClose={action('onClose')}
		>
			{args['image'] ? (
				<image>
					<AlertImage src={args['src']} type={args['type (image)']} />
				</image>
			) : null}
			{args['type'] === 'fullscreen' ? prop.twoButtons : prop.twoSmallButtons}
			{args['children']}
		</Alert>
	);
};

boolean('open', WithLongChildren, Config);
text('title', WithLongChildren, Config, 'Fullscreen Alert Title');
select('type', WithLongChildren, ['fullscreen', 'overlay'], Config);
select('size', WithLongChildren, ['small', 'medium', 'large'], Config);
select('buttonDirection', WithLongChildren, ['auto', 'horizontal', 'vertical'], Config, 'auto');
text('children', WithLongChildren, Config, inputData.longChildren);
boolean('image', WithLongChildren, ImageConfig);
select('type (image)', WithLongChildren, ['icon', 'thumbnail'], ImageConfig, 'icon');
text('src', WithLongChildren, ImageConfig, svgGenerator(240, 240, 'd8d8d8', '6e6e6e', 'image'));

WithLongChildren.storyName = 'with long children';

export const WithLongTitleAndLongChildren = (args) => {
	const controls = {
		buttonDirection: args['buttonDirection'],
		open: args['open'],
		size: args['size'],
		title: args['title'],
		type: args['type']
	};

	return (
		<Alert
			{...controls}
			onClose={action('onClose')}
		>
			{args['image'] ? (
				<image>
					<AlertImage src={args['src']} type={args['type (image)']} />
				</image>
			) : null}
			{args['type'] === 'fullscreen' ? prop.twoButtons : prop.twoSmallButtons}
			{args['children']}
		</Alert>
	);
};

boolean('open', WithLongTitleAndLongChildren, Config);
text('title', WithLongTitleAndLongChildren, Config, inputData.longTitle);
select('type', WithLongTitleAndLongChildren, ['fullscreen', 'overlay'], Config);
select('size', WithLongTitleAndLongChildren, ['small', 'medium', 'large'], Config);
select('buttonDirection', WithLongTitleAndLongChildren, ['auto', 'horizontal', 'vertical'], Config, 'auto');
text('children', WithLongTitleAndLongChildren, Config, inputData.longChildren);
boolean('image', WithLongTitleAndLongChildren, ImageConfig);
select('type (image)', WithLongTitleAndLongChildren, ['icon', 'thumbnail'], ImageConfig, 'icon');
text('src', WithLongTitleAndLongChildren, ImageConfig, svgGenerator(240, 240, 'd8d8d8', '6e6e6e', 'image'));

WithLongTitleAndLongChildren.storyName = 'with long title and long children';

export const WithDifferentTypesOfComponentsAndLongChildren = (args) => {
	const controls = {
		buttonDirection: args['buttonDirection'],
		open: args['open'],
		size: args['size'],
		title: args['title'],
		type: args['type']
	};

	return (
		<Alert
			{...controls}
			css={css}
			onClose={action('onClose')}
		>
			{args['image'] ?
				<image>
					<AlertImage src={args['src']} type={args['type (image)']} />
				</image> : null
			}
			{args['type'] === 'fullscreen' ? prop.twoButtons : prop.twoSmallButtons}
			<div>
				<div>This is progressbar</div>
				<ProgressBar progress={0.5} />
			</div>
			<div>
				<CheckboxItem>This is CheckboxItem</CheckboxItem>
			</div>
			<Scroller className={css.scroller}>
				<div style={{height: ri.scaleToRem(1600)}}>
					{args['children']}
				</div>
			</Scroller>
		</Alert>
	);
};

boolean('open', WithDifferentTypesOfComponentsAndLongChildren, Config, true);
text('title', WithDifferentTypesOfComponentsAndLongChildren, Config, 'Overlay Alert Title');
select('type', WithDifferentTypesOfComponentsAndLongChildren, ['fullscreen', 'overlay'], Config, 'overlay');
select('size', WithDifferentTypesOfComponentsAndLongChildren, ['small', 'medium', 'large'], Config);
select('buttonDirection', WithDifferentTypesOfComponentsAndLongChildren, ['auto', 'horizontal', 'vertical'], Config, 'auto');
text('children', WithDifferentTypesOfComponentsAndLongChildren, Config, inputData.longChildren);
boolean('image', WithDifferentTypesOfComponentsAndLongChildren, ImageConfig);
select('type (image)', WithDifferentTypesOfComponentsAndLongChildren, ['icon', 'thumbnail'], ImageConfig, 'icon');
text('src', WithDifferentTypesOfComponentsAndLongChildren, ImageConfig, svgGenerator(240, 240, 'd8d8d8', '6e6e6e', 'image'));

WithDifferentTypesOfComponentsAndLongChildren.storyName = 'with different types of components and long children';

export const WithThumbnailAndScroller = (args) => {
	const controls = {
		buttonDirection: args['buttonDirection'],
		open: args['open'],
		size: args['size'],
		title: args['title'],
		type: args['type']
	};

	return (
		<Alert
			{...controls}
			css={css}
			onClose={action('onClose')}
		>
			<image>
				<AlertImage src={args['src']} type={args['type (image)']} />
			</image>
			{args['type'] === 'fullscreen' ? prop.threeButtons : prop.threeSmallButtons}
			<Row style={{flex: 1, height: 'auto'}}>
				<AlertImage iconSize="small" src={args['src']} type="icon" />
				<Scroller className={css.scroller}>
					<div style={{height: ri.scaleToRem(1600)}}>
						{args['children']}
					</div>
				</Scroller>
			</Row>
		</Alert>
	);
};

boolean('open', WithThumbnailAndScroller, Config, true);
text('title', WithThumbnailAndScroller, Config, 'Overlay Alert Title');
select('type', WithThumbnailAndScroller, ['fullscreen', 'overlay'], Config, 'overlay');
select('buttonDirection', WithThumbnailAndScroller, ['auto', 'horizontal', 'vertical'], Config, 'auto');
select('size', WithThumbnailAndScroller, ['small', 'medium', 'large'], Config);
text('children', WithThumbnailAndScroller, Config, inputData.longChildren);
select('type (image)', WithThumbnailAndScroller, ['icon', 'thumbnail'], ImageConfig, 'thumbnail');
text('src', WithThumbnailAndScroller, ImageConfig, svgGenerator(240, 240, 'd8d8d8', '6e6e6e', 'image'));

WithThumbnailAndScroller.storyName = 'with thumbnail and scroller';

export const WithCustomSizeImage = (args) => {
	const controls = {
		buttonDirection: args['buttonDirection'],
		open: args['open'],
		size: args['size'],
		type: args['type']
	};

	return (
		<Alert
			{...controls}
			onClose={action('onClose')}
			title="Fullscreen Alert Title"
		>
			<image>
				<AlertImage src={args['src']} type="thumbnail" css={css} />
			</image>
			{args['type'] === 'fullscreen' ? prop.twoButtons : prop.twoSmallButtons}
			Additional text content for Alert
		</Alert>
	);
};

boolean('open', WithCustomSizeImage, Config);
select('buttonDirection', WithCustomSizeImage, ['auto', 'horizontal', 'vertical'], Config, 'auto');
select('size', WithCustomSizeImage, ['small', 'medium', 'large'], Config);
text('src', WithCustomSizeImage, ImageConfig, svgGenerator(240, 240, 'd8d8d8', '6e6e6e', 'image'));
select('type', WithCustomSizeImage, ['fullscreen', 'overlay'], Config, 'overlay');

WithCustomSizeImage.storyName = 'with custom size image';

export const WithOpenChangingFromNullToFalse = (args) => {
	const [open, setOpen] = useState(null);
	const timerRef = useRef(null);
	const size = args['type'] === 'fullscreen' ? 'large' : 'small';

	// Changes `open` to `false` without opening the Alert, like an app passing a value from a store
	// whose initial state is `null`
	const startTimer = useCallback(() => {
		clearTimeout(timerRef.current);
		timerRef.current = setTimeout(() => setOpen(false), 100);
	}, []);

	useEffect(() => {
		startTimer();

		return () => clearTimeout(timerRef.current);
	}, [startTimer]);

	const handleOpen = useCallback(() => {
		clearTimeout(timerRef.current);
		setOpen(true);
	}, []);

	const handleClose = useCallback((ev) => {
		setOpen(false);
		action('onClose')(ev);
	}, []);

	const handleChange = useCallback(() => {
		setOpen(null);
		startTimer();
	}, [startTimer]);

	// 5-way navigation between the two buttons below should work after `open` changes from `null`
	// to `false`
	return (
		<>
			<BodyText>{`open: ${String(open)}`}</BodyText>
			<Button onClick={handleOpen}>Open Alert</Button>
			<Button onClick={handleChange}>Change open from null to false</Button>
			<Alert
				open={open}
				onClose={handleClose}
				title="Fullscreen Alert Title"
				type={args['type']}
			>
				<buttons>
					<Button size={size}>Button 1</Button>
					<Button size={size}>Button 2</Button>
					<Button size={size} onClick={handleClose}>Close</Button>
				</buttons>
				Additional text content for Alert
			</Alert>
		</>
	);
};

select('type', WithOpenChangingFromNullToFalse, ['fullscreen', 'overlay'], Config, 'overlay');

WithOpenChangingFromNullToFalse.storyName = 'with open changing from null to false';

export const UnmountedWhileOpening = () => {
	const [mounted, setMounted] = useState(true);
	const [open, setOpen] = useState(false);
	const timerRef = useRef(null);

	useEffect(() => {
		return () => clearTimeout(timerRef.current);
	}, []);

	// Opens the Alert and unmounts it before its open transition ends, like a Panel containing the
	// Alert being unmounted by the back key while the Alert is opening
	const handleOpenAndUnmount = useCallback(() => {
		setOpen(true);
		timerRef.current = setTimeout(() => {
			setMounted(false);
			setOpen(false);
		}, 100);
	}, []);

	const handleMount = useCallback(() => setMounted(true), []);

	const handleClose = useCallback(() => setOpen(false), []);

	// 5-way navigation between the two buttons below should work after the Alert is unmounted
	return (
		<>
			<BodyText>{`Alert mounted: ${mounted} / open: ${open}`}</BodyText>
			<Button disabled={!mounted} onClick={handleOpenAndUnmount}>Open Alert and unmount it while opening</Button>
			<Button disabled={mounted} onClick={handleMount}>Mount Alert</Button>
			{mounted ? (
				<Alert open={open} onClose={handleClose} type="overlay">
					This Alert is unmounted while it is opening.
					<buttons>
						<Button size="small" onClick={handleClose}>OK</Button>
					</buttons>
				</Alert>
			) : null}
		</>
	);
};

UnmountedWhileOpening.storyName = 'unmounted while opening';

const ClearedWhileHidingMessage = 'Channel tuning is not supported during recording.';

export const ContentClearedTogetherWithOpen = () => {
	const [open, setOpen] = useState(false);
	const [message, setMessage] = useState('');

	const handleOpen = useCallback(() => {
		setOpen(true);
		setMessage(ClearedWhileHidingMessage);
	}, []);

	// Clears the message and buttons in the same update that closes the Alert. The Alert should
	// fade out with the content it had while open instead of becoming empty and shrinking.
	const handleClose = useCallback(() => {
		setOpen(false);
		setMessage('');
	}, []);

	return (
		<>
			<Button onClick={handleOpen}>Open Alert</Button>
			<Alert open={open} onClose={handleClose} onHide={action('onHide')} type="overlay">
				{message}
				{open ? (
					<buttons>
						<Button size="small" onClick={handleClose}>No</Button>
						<Button size="small" onClick={handleClose}>Yes</Button>
					</buttons>
				) : null}
			</Alert>
		</>
	);
};

ContentClearedTogetherWithOpen.storyName = 'with content cleared together with open';
