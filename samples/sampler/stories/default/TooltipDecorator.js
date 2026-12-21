import Button from '@enact/limestone/Button';
import TooltipDecorator, {Tooltip, TooltipBase} from '@enact/limestone/TooltipDecorator';
import {svgGenerator} from '@enact/ui/internal/svg';
import {mergeComponentMetadata} from '@enact/storybook-utils';
import {boolean, number, object, select, text} from '@enact/storybook-utils/addons/controls';

import iconNames from '../helper/icons';

const src = {
	hd: svgGenerator(200, 200, '7ed31d', 'ffffff', '200 X 200'),
	fhd: svgGenerator(300, 300, '7ed31d', 'ffffff', '300 X 300'),
	uhd: svgGenerator(600, 600, '7ed31d', 'ffffff', '600 X 600')
};

const Config = mergeComponentMetadata('TooltipDecorator', TooltipBase, Tooltip, TooltipDecorator);
Config.defaultProps.tooltipType = 'balloon';
const TooltipButton = TooltipDecorator({tooltipDestinationProp: 'decoration'}, Button);

const prop = {
	icons: ['', ...iconNames],
	tooltipImagePosition: ['above', 'below'],
	tooltipPosition: [
		'above',
		'above center',
		'above left',
		'above right',
		'below',
		'below center',
		'below left',
		'below right',
		'left bottom',
		'left middle',
		'left top',
		'right bottom',
		'right middle',
		'right top'
	],
	tooltipType: ['balloon', 'transparent']
};
const size = {height: 540, width: 960};

export default {
	title: 'Limestone/TooltipDecorator',
	component: 'TooltipDecorator'
};

export const _TooltipDecorator = (args) => {
	const controls = {
		disabled: args['disabled'],
		icon: args['icon'],
		noArrow: args['noArrow'],
		tooltipDelay: args['tooltipDelay'],
		tooltipImage: args['hasImage'] && args['tooltipImage'],
		tooltipImagePosition: args['tooltipImagePosition'],
		tooltipImageSize: args['hasImage'] && args['tooltipImageSize'],
		tooltipMarquee: args['tooltipMarquee'],
		tooltipPosition: args['tooltipPosition'],
		tooltipRelative: args['tooltipRelative'],
		tooltipText: args['tooltipText'],
		tooltipType: args['tooltipType'],
		tooltipWidth: args['tooltipWidth']
	};

	return (
		<div style={{textAlign: 'center'}}>
			<TooltipButton
				{...controls}
			>
				{args['children']}
			</TooltipButton>
		</div>
	);
};

boolean('disabled', _TooltipDecorator, Config);
boolean('hasImage', _TooltipDecorator, Config);
select('icon', _TooltipDecorator, prop.icons, Config);
select('tooltipImagePosition', _TooltipDecorator, prop.tooltipImagePosition, Config, prop.tooltipImagePosition[0]);
boolean('noArrow', _TooltipDecorator, Config);
number('tooltipDelay', _TooltipDecorator, Config, 500);
boolean('tooltipMarquee', _TooltipDecorator, Config);
select('tooltipPosition', _TooltipDecorator, prop.tooltipPosition, Config, prop.tooltipPosition[0]);
boolean('tooltipRelative', _TooltipDecorator, Config);
text('tooltipText', _TooltipDecorator, Config, 'tooltip!');
select('tooltipType', _TooltipDecorator, prop.tooltipType, Config);
number('tooltipWidth', _TooltipDecorator, Config);
text('children', _TooltipDecorator, Config, 'click me');
object('tooltipImage', _TooltipDecorator, Config, src);
object('tooltipImageSize', _TooltipDecorator, Config, size);

_TooltipDecorator.storyName = 'TooltipDecorator';
_TooltipDecorator.parameters = {
	info: {
		text: 'The basic TooltipDecorator'
	}
};
