import {checkPropTypes} from '@enact/core/util';
import ImageItem from '@enact/limestone/ImageItem';
import {svgGenerator} from '@enact/ui/internal/svg';
import {VirtualGridList} from '@enact/limestone/VirtualList';
import ri from '@enact/ui/resolution';
import PropTypes from 'prop-types';
import {useCallback} from 'react';

import css from './SampleVirtualGridList.module.less';

const SampleVirtualGridList = (props) => {
	checkPropTypes(SampleVirtualGridList, props);
	const {index, onClick, ...rest} = props;
	const renderItem = useCallback(({index, ...rest}) => { // eslint-disable-line no-shadow
		const
			color = Math.floor((Math.random() * (0x1000000 - 0x101010)) + 0x101010).toString(16),
			source = {
				'hd': svgGenerator(200, 200, color, 'ffffff', `Image ${index}`),
				'fhd': svgGenerator(300, 300, color, 'ffffff', `Image ${index}`),
				'uhd': svgGenerator(600, 600, color, 'ffffff', `Image ${index}`)
			};

		return (
			<ImageItem {...rest} onClick={onClick} src={source} />
		);
	}, [onClick]);

	const id = `vgl_${index}`;

	return (
		<VirtualGridList
			{...rest}
			className={css.verticalPadding}
			dataSize={1000}
			id={id}
			itemRenderer={renderItem}
			itemSize={{
				minWidth: ri.scale(678), // 606px(size of expanded ImageItem) + 36px(for shadow) * 2
				minHeight: ri.scale(678) // 606px(size of expanded ImageItem) + 36px(for shadow) * 2
			}}
			spacing={ri.scale(-96)} // -(ImageItem padding(48px(for expanding) + 36px(for shadow)) * 2)
			spotlightId={id} // Set a unique ID to preserve last focus
		/>
	);
};

SampleVirtualGridList.propTypes = {
	index: PropTypes.number,
	onClick: PropTypes.func
};

export default SampleVirtualGridList;
