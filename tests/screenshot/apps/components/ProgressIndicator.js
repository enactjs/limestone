import ProgressIndicator from '../../../../ProgressIndicator';

import {withConfig} from './utils';

const progressIndicatorSmokeTests = [
	<ProgressIndicator />,
	<ProgressIndicator total={5} />,
	<ProgressIndicator index={2} total={5} />,
	<ProgressIndicator index={4} total={5} />,
	<ProgressIndicator index={2} progress={0.25} total={5} />,
	<ProgressIndicator index={2} progress={0.5} total={5} />,
	<ProgressIndicator index={2} progress={1} total={5} />,
	<ProgressIndicator index={9} progress={0.5} total={10} />
];

const progressIndicatorExtendedTests = [
	// Nothing is rendered for a single content
	<ProgressIndicator total={0} />,
	<ProgressIndicator total={1} />,
	// `progress` is clamped between 0 and 1
	<ProgressIndicator index={1} progress={-1} total={3} />,
	<ProgressIndicator index={1} progress={2} total={3} />
];

// The dots are laid out and filled from the right
const progressIndicatorRtlTests = [
	<ProgressIndicator total={5} />,
	<ProgressIndicator index={1} progress={0.5} total={5} />
];

const ProgressIndicatorTests = [
	...progressIndicatorSmokeTests,
	...progressIndicatorExtendedTests,
	...withConfig({locale: 'ar-SA'}, progressIndicatorRtlTests)
];

export default ProgressIndicatorTests;
