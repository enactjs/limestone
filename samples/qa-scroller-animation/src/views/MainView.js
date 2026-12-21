import {Card} from '@enact/limestone/Card';
import {InputField} from '@enact/limestone/Input';
import {svgGenerator} from '@enact/ui/internal/svg';
import {Panel} from '@enact/limestone/Panels';
import Scroller from '@enact/limestone/Scroller';
import {Cell, Row} from '@enact/ui/Layout';

import {useCallback, useState} from 'react';

import css from './MainView.module.less';

import ScrollerSwitch from '../components/ScrollerSwitch';

const cardElements = (numberOfElements, imageSrc) => {
	return Array.from({length: numberOfElements}, (_, i) => {
		return (
			<Cell key={i} shrink style={{paddingBlock: '1em'}}>
				<Card src={imageSrc}>
					Card Title: {i + 1}
				</Card>
			</Cell>
		);
	}
	);
};

const src = {
	hd: svgGenerator(200, 200, '7ed31d', 'ffffff', '200 X 200'),
	fhd: svgGenerator(300, 300, '7ed31d', 'ffffff', '300 X 300'),
	uhd: svgGenerator(600, 600, '7ed31d', 'ffffff', '600 X 600')
};

const MainView = () => {
	const [elements, setElements] = useState([cardElements(10, src)]);
	const [numberOfElements, setNumberOfElements] = useState(10);
	const [hoverToScroll, setHoverToScroll] = useState(false);

	const handleHoverToScroll = useCallback(({selected}) => setHoverToScroll(selected), []);
	const handleElements = useCallback(({value}) => {
		setNumberOfElements(value);
		setElements(() => cardElements(value, src));
	}, []);

	return (
		<Panel>
			<Row>
				<Cell shrink>
					<label>Elements: </label>
					<InputField css={css} size="small" onChange={handleElements} type="number" value={numberOfElements} style={{width: '4em'}} />
				</Cell>
				<Cell>
					<ScrollerSwitch defaultSelected={hoverToScroll} onToggle={handleHoverToScroll} title="Hover To Scroll" />
				</Cell>
			</Row>
			<Scroller
				direction="vertical"
				key="translate"
				scrollMode="translate"
			>
				<Scroller
					direction="horizontal"
					key="translate-1"
					hoverToScroll={hoverToScroll}
					scrollMode="translate"
				>
					<Row>
						{elements}
					</Row>
				</Scroller>
				<Scroller
					direction="horizontal"
					key="translate-2"
					hoverToScroll={hoverToScroll}
					scrollMode="translate"
				>
					<Row>
						{elements}
					</Row>
				</Scroller>
			</Scroller>
		</Panel>
	);
};

export default MainView;
