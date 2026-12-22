import {IconItem, IconItemBase} from '@enact/limestone/IconItem';
import {mergeComponentMetadata} from '@enact/storybook-utils';
import {boolean, color, number, object, select, text} from '@enact/storybook-utils/addons/controls';
import {svgGenerator} from '@enact/ui/internal/svg';
import ri from '@enact/ui/resolution';

import iconNames from '../helper/icons';

const Config = mergeComponentMetadata('IconItem', IconItemBase, IconItem);
IconItem.displayName = 'IconItem';

const imageObj = {
	src: {
		hd: svgGenerator(200, 200, '7ed31d', 'ffffff', '200 X 200'),
		fhd: svgGenerator(300, 300, '7ed31d', 'ffffff', '300 X 300'),
		uhd: svgGenerator(600, 600, '7ed31d', 'ffffff', '600 X 600')
	},
	size: {
		height: ri.scaleToRem(178),
		width: ri.scaleToRem(178)
	}
};

export default {
	title: 'Limestone/IconItem',
	component: 'IconItem'
};

export const _IconItem = (args) => {
	const image = Object.assign({}, args['image'], args['label'] === '' &&
		{
			size: {
				height: ri.scaleToRem(230),
				width: ri.scaleToRem(230)
			}
		});

	const controls = {
		background: args['background'],
		bordered: args['bordered'],
		description: args['description'],
		disabled: args['disabled'],
		icon: args['icon'],
		label: args['label'],
		labelColor: args['labelColor'],
		labelOn: args['labelOn'],
		title: args['title'],
		titleOn: args['titleOn']
	};

	const style = {
		position: 'absolute',
		height: args['height'] && ri.scale(args['height']),
		width: args['width'] && ri.scale(args['width'])
	};

	return (
		<IconItem
			{...controls}
			image={image}
			style={style}
		/>
	);
};

color('background', _IconItem, Config, '#26282b');
boolean('bordered', _IconItem, Config, true);
text('description', _IconItem, Config);
boolean('disabled', _IconItem, Config);
select('icon', _IconItem, ['', ...iconNames], Config, 'usb');
object('image', _IconItem, Config, imageObj);
text('label', _IconItem, Config, 'USB');
select('labelColor', _IconItem, ['light', 'dark'], Config);
select('labelOn', _IconItem, ['focus', 'render'], Config);
number('width', _IconItem, Config, null);
number('height', _IconItem, Config, null);
text('title', _IconItem, Config);
select('titleOn', _IconItem, ['focus', 'render'], Config);

_IconItem.storyName = 'IconItem';
_IconItem.parameters = {
	info: {
		text: 'The basic IconItem'
	}
};
