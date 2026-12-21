/* eslint-disable enact/jsx-no-bind */

import CheckboxItem, {CheckboxItemGroup} from '@enact/limestone/CheckboxItem';
import ImageItem from '@enact/limestone/ImageItem';
import {svgGenerator} from '@enact/ui/internal/svg';
import {VirtualGridList} from '@enact/limestone/VirtualList';
import Layout, {Cell} from '@enact/ui/Layout';
import ri from '@enact/ui/resolution';
import {useState} from 'react';

import css from './VirtualGridList.module.less';

const items = [];

const renderItem = ({index, ...rest}) => {
	const {caption, label, src} = items[index];

	return (
		<ImageItem
			{...rest}
			src={src}
			label={label}
		>
			{caption}
		</ImageItem>
	);
};

const renderItemWithRole = ({index, ...rest}) => {
	const {caption, label, src} = items[index];
	return (
		<ImageItem
			aria-posinset={index + 1}
			aria-setsize={items.length}
			label={label}
			role="listitem"
			src={src}
			{...rest}
		>
			{caption}
		</ImageItem>
	);
};

for (let i = 0; i < 100; i++) {
	const
		count = ('00' + i).slice(-3),
		caption = `Item ${count}`,
		color = Math.floor((Math.random() * (0x1000000 - 0x101010)) + 0x101010).toString(16),
		label = `SubItem ${count}`,
		src = {
			'hd': svgGenerator(200, 200, color, 'ffffff', `Image ${i}`),
			'fhd': svgGenerator(300, 300, color, 'ffffff', `Image ${i}`),
			'uhd': svgGenerator(600, 600, color, 'ffffff', `Image ${i}`)
		};

	items.push({caption, label, src});
}

const VirtualGridListView = () => {
	const [native, setNative] = useState(true);
	const [horizontal, setHorizontal] = useState(false);
	const [role, setRole] = useState(false);
	const scrollMode = native ? 'native' : 'translate';

	const handleToggleScrollMode = () => setNative(!native);
	const handleToggleOrientation = () => setHorizontal(!horizontal);
	const handleToggleRole = () => setRole(!role);

	return (
		<Layout orientation="vertical">
			<Cell shrink>
				<CheckboxItemGroup>
					<CheckboxItem
						onToggle={handleToggleOrientation}
						selected={horizontal}
					>
						Horizontal
					</CheckboxItem>
					<CheckboxItem
						onToggle={handleToggleScrollMode}
						selected={native}
					>
						Native
					</CheckboxItem>
					<CheckboxItem
						onToggle={handleToggleRole}
						selected={role}
					>
						Read X of Y
					</CheckboxItem>
				</CheckboxItemGroup>
			</Cell>
			<VirtualGridList
				className={horizontal ? css.horizontalPadding : css.verticalPadding}
				dataSize={items.length}
				direction={horizontal ? 'horizontal' : 'vertical'}
				itemRenderer={role ? renderItemWithRole : renderItem}
				itemSize={{
					minWidth: ri.scale(678), // 606px(size of expanded ImageItem) + 36px(for shadow) * 2
					minHeight: ri.scale(678) // 606px(size of expanded ImageItem) + 36px(for shadow) * 2
				}}
				scrollMode={scrollMode}
			/>
		</Layout>
	);
};

export default VirtualGridListView;
