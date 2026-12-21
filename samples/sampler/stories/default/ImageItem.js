import {ImageItem, ImageItemBase} from '@enact/limestone/ImageItem';
import {svgGenerator} from '@enact/ui/internal/svg';
import {mergeComponentMetadata} from '@enact/storybook-utils';
import {boolean, color, object, select, text} from '@enact/storybook-utils/addons/controls';
import {ImageItem as UiImageItem} from '@enact/ui/ImageItem';
import ri from '@enact/ui/resolution';

import transparentImage from '../../images/sprite-gear-4k.png';

const Config = mergeComponentMetadata('ImageItem', UiImageItem, ImageItemBase, ImageItem);
ImageItem.displayName = 'ImageItem';

const src = {
	hd: svgGenerator(200, 200, '7ed31d', 'ffffff', '200 X 200'),
	fhd: svgGenerator(300, 300, '7ed31d', 'ffffff', '300 X 300'),
	uhd: svgGenerator(600, 600, '7ed31d', 'ffffff', '600 X 600')
};

const prop = {
	orientation: ['horizontal', 'vertical']
};

export default {
	title: 'Limestone/ImageItem',
	component: 'ImageItem'
};

export const _ImageItem = (args) => {
	let style;
	const backgroundSrc = args['hasBackgroundSrc'] ? args['backgroundSrc'] : null;
	const componentSrc = args['transparentImage'] ? transparentImage : args['src'];
	const isVertical = args['orientation'] === 'vertical';
	const hasSecondaryLabel = Boolean(args['secondaryLabel']);
	const wideHeight = args['wideImage'] ? ri.scaleToRem(336) : ri.scaleToRem(240);
	const verticalHeight = ri.scaleToRem(hasSecondaryLabel ? 656 : 592);

	if (isVertical) {
		style = {width: ri.scaleToRem(768), height: verticalHeight, position: 'absolute'};
	} else {
		style = {width: ri.scaleToRem(1464), height: wideHeight, position: 'absolute'};
	}

	const controls = {
		backgroundColor: args['backgroundColor'],
		backgroundSrc: backgroundSrc,
		centered: args['centered'],
		disabled: args['disabled'],
		label: args['label'],
		orientation: args['orientation'],
		// eslint-disable-next-line no-undefined
		secondaryLabel: args['secondaryLabel'] ? args['secondaryLabel'] : undefined,
		selected: args['selected'],
		showSelection: args['showSelection'],
		src: componentSrc,
		wideImage: args['wideImage']
	};

	return (
		<ImageItem
			{...controls}
			style={style}
		>
			{args['children']}
		</ImageItem>
	);
};

boolean('centered', _ImageItem, Config);
boolean('disabled', _ImageItem, Config);
text('label', _ImageItem, Config, 'ImageItem label');
text('secondaryLabel', _ImageItem, Config, '');
select('orientation', _ImageItem, prop.orientation, Config);
boolean('selected', _ImageItem, Config);
boolean('showSelection', _ImageItem, Config);
boolean('wideImage', _ImageItem, Config);
object('src', _ImageItem, Config, src);
text('children', _ImageItem, Config, 'ImageItem Caption');
color('backgroundColor', _ImageItem, Config, '#4c5059');
object('backgroundSrc', _ImageItem, Config, src);
boolean('hasBackgroundSrc', _ImageItem, Config);
boolean('transparentImage', _ImageItem, Config);

_ImageItem.storyName = 'ImageItem';
_ImageItem.parameters = {
	info: {
		text: 'The basic ImageItem'
	}
};
