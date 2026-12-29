import Card from '@enact/limestone/Card';
import {svgGenerator} from '@enact/ui/internal/svg';

import Section from '../components/Section';

const src = svgGenerator(200, 200, '7ed31d', 'ffffff', '200 X 200');

const CardView = () => (
	<>
		<Section title="Default">
			<Card
				alt="With Children, Label, and Secondary Label"
				label="Label"
				orientation="horizontal"
				secondaryLabel="Secondary Label"
				src={src}
			>
				Text 0
			</Card>

			<Card
				alt="Disabled with Children, Label, and Secondary Label"
				disabled
				label="Label"
				orientation="horizontal"
				secondaryLabel="Secondary Label"
				src={src}
			>
				Text 1
			</Card>

			<Card
				alt="Selected with Children, Label, and Secondary Label"
				label="Label"
				orientation="horizontal"
				secondaryLabel="Secondary Label"
				selected
				src={src}
			>
				Text 2
			</Card>

			<Card
				alt="Disabled and Selected with Children, Label, and Secondary Label"
				disabled
				label="Label"
				orientation="horizontal"
				secondaryLabel="Secondary Label"
				selected
				src={src}
			>
				Text 3
			</Card>
		</Section>
	</>
);

export default CardView;
