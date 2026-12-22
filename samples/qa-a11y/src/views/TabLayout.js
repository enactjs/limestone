import Button from '@enact/limestone/Button';
import Icon from '@enact/limestone/Icon';
import ImageItem from '@enact/limestone/ImageItem';
import Item from '@enact/limestone/Item';
import {Panel, Header} from '@enact/limestone/Panels';
import Scroller from '@enact/limestone/Scroller';
import TabLayout, {Tab} from '@enact/limestone/TabLayout';
import Spotlight from '@enact/spotlight';
import {svgGenerator} from '@enact/ui/internal/svg';
import {scaleToRem} from '@enact/ui/resolution';
import {useCallback} from 'react';

const tabsWithIcons = [
	{title: 'Home', icon: 'home'},
	{title: 'Button', icon: 'gear'},
	{title: 'Item', icon: 'trash'}
];

const images = new Array(20).fill().map( (_, i) =>
	<ImageItem
		inline
		key={`image${i}`}
		caption="Image"
		src={svgGenerator(360, 240, 'd8d8d8', '6e6e6e', '360 X 240')}
		style={{width: scaleToRem(180), height: scaleToRem(120)}}
	>
		{`ImageItem ${i + 1}`}
	</ImageItem>
);

const containerSpotlightId = 'qa-a11y-tablayout-view-container';

const TabLayoutView = () => {
	const handleExpand = useCallback(() => {
		Spotlight.set(containerSpotlightId, {
			restrict: 'self-first'
		});
	}, []);
	const handleCollapse = useCallback(() => {
		Spotlight.set(containerSpotlightId, {
			restrict: 'self-only'
		});
	}, []);

	return (
		<Panel spotlightId={containerSpotlightId}>
			<Header title="Limestone TabLayout" subtitle="Basic TabLayout" />
			<TabLayout onCollapse={handleCollapse} onExpand={handleExpand}>
				<Tab
					icon={tabsWithIcons[0].icon}
					title={tabsWithIcons[0].title}
				>
					<Scroller>
						{images}
					</Scroller>
				</Tab>
				<Tab
					icon={tabsWithIcons[1].icon}
					title={tabsWithIcons[1].title}
				>
					<Button icon="demosync">Button 0</Button>
					<Button icon="demosync">Button 1</Button>
					<Button icon="demosync">Button 2</Button>
					<Button icon="demosync">Button 3</Button>
				</Tab>
				<Tab
					disabled
					title={tabsWithIcons[2].title}
					icon={tabsWithIcons[2].icon}
				>
					<Item slotBefore={<Icon>playcircle</Icon>}>Single Item</Item>
				</Tab>
			</TabLayout>
		</Panel>
	);
};

export default TabLayoutView;
