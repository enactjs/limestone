import {ImageItem, ImageItemBase} from '@enact/limestone/ImageItem';
import {mergeComponentMetadata} from '@enact/storybook-utils';
import {boolean, object, select, text} from '@enact/storybook-utils/addons/controls';
import {ImageItem as UiImageItem} from '@enact/ui/ImageItem';
import {svgGenerator} from '@enact/ui/internal/svg';
import ri from '@enact/ui/resolution';

const Config = mergeComponentMetadata('ImageItem', ImageItemBase, UiImageItem, ImageItem);
ImageItem.displayName = 'ImageItem';

const src = {
	hd: svgGenerator(200, 200, '7ed31d', 'ffffff', '200 X 200'),
	fhd: svgGenerator(300, 300, '7ed31d', 'ffffff', '300 X 300'),
	uhd: svgGenerator(600, 600, '7ed31d', 'ffffff', '600 X 600')
};

const prop = {
	orientation: ['horizontal', 'vertical']
};
const dataIndexProp = {
	'data-index': 0
};

export default {
	title: 'Limestone/ImageItem',
	component: 'ImageItem'
};

export const WithDataIndex = (args) => {
	const dataIndex = args['data-index'];

	const controls = {
		label: args['label'],
		orientation: args['orientation'],
		selected: args['selected'],
		showSelection: args['showSelection'],
		src: args['src']
	};

	const style = {
		width: ri.scale(
			args['orientation'] === 'vertical' ? 768 : 1020
		),
		height: ri.scale(
			args['orientation'] === 'vertical' ? 588 : 240
		)
	};

	return (
		<ImageItem
			{...controls}
			{...(dataIndex ? {...dataIndexProp} : null)}
			key={!!dataIndex + ''}
			style={style}
		>
			{args['children']}
		</ImageItem>
	);
};

boolean('data-index', WithDataIndex, Config);
text('label', WithDataIndex, Config, 'ImageItem label');
select('orientation', WithDataIndex, prop.orientation, Config);
boolean('selected', WithDataIndex, Config);
boolean('showSelection', WithDataIndex, Config);
object('src', WithDataIndex, Config, src);
text('children', WithDataIndex, Config, 'ImageItem Caption');

WithDataIndex.storyName = 'with data-index';
