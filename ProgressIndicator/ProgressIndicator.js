/**
 * Provides Limestone styled component to indicate the position within a set of contents and the
 * progress of the current one.
 *
 * In the following example, 5 dots will be displayed with the 2nd dot being the current one,
 * filled halfway.
 *
 * @example
 * <ProgressIndicator total={5} index={1} progress={0.5} />
 *
 * @module limestone/ProgressIndicator
 * @exports ProgressIndicator
 * @exports ProgressIndicatorBase
 * @exports ProgressIndicatorDecorator
 */

import {forwardCustom, handle} from '@enact/core/handle';
import kind from '@enact/core/kind';
import PropTypes from 'prop-types';
import clamp from 'ramda/src/clamp';
import compose from 'ramda/src/compose';

import Skinnable from '../Skinnable';

import componentCss from './ProgressIndicator.module.less';

/**
 * Renders a limestone-styled progress indicator without any behavior.
 *
 * Each content is represented by a dot. The dot of the current content is wider than the others
 * and is filled from the start by `progress`.
 *
 * The component does not keep any state. It neither advances `progress` nor moves to the next
 * content by itself; both `index` and `progress` are expected to be updated by the app.
 *
 * @class ProgressIndicatorBase
 * @memberof limestone/ProgressIndicator
 * @ui
 * @public
 */
const ProgressIndicatorBase = kind({
	name: 'ProgressIndicator',

	propTypes: /** @lends limestone/ProgressIndicator.ProgressIndicatorBase.prototype */ {
		/**
		 * Customizes the component by mapping the supplied collection of CSS class names to the
		 * corresponding internal elements and states of this component.
		 *
		 * The following classes are supported:
		 *
		 * * `progressIndicator` - The root class name
		 * * `dot` - Applied to each individual dot
		 * * `current` - Applied to the dot of the current content
		 * * `fill` - Applied to the filled portion of the current dot
		 *
		 * @type {Object}
		 * @public
		 */
		css: PropTypes.object,

		/**
		 * The index of the current content.
		 *
		 * This is 0-based; as in the first content is `0`.
		 *
		 * @type {Number}
		 * @default 0
		 * @public
		 */
		index: PropTypes.number,

		/**
		 * Called when a dot is selected.
		 *
		 * The event payload includes the `index` of the selected dot. The current dot is not
		 * changed by the component; update `index` to move to the selected content.
		 *
		 * @type {Function}
		 * @public
		 */
		onSelect: PropTypes.func,

		/**
		 * A number between `0` and `1` indicating the proportion of the filled portion of the
		 * current dot.
		 *
		 * @type {Number}
		 * @default 0
		 * @public
		 */
		progress: PropTypes.number,

		/**
		 * The total number of contents.
		 *
		 * Nothing is rendered when there is only one content or none.
		 *
		 * @type {Number}
		 * @default 2
		 * @public
		 */
		total: PropTypes.number
	},

	defaultProps: {
		index: 0,
		progress: 0,
		total: 2
	},

	styles: {
		css: componentCss,
		className: 'progressIndicator',
		publicClassNames: ['progressIndicator', 'dot', 'current', 'fill']
	},

	handlers: {
		onDotClick: handle(
			forwardCustom('onSelect', ({currentTarget}) => ({index: Number(currentTarget.dataset.index)}))
		)
	},

	computed: {
		dots: ({index, styler, total}) => Array.from(Array(total)).map((el, dotIndex) => ({
			className: styler.join('dot', {current: dotIndex === index}),
			current: dotIndex === index,
			key: `dot${dotIndex}`
		})),
		style: ({progress, style}) => ({
			...style,
			'--lime-progressindicator-proportion': clamp(0, 1, progress)
		})
	},

	render: ({css, dots, onDotClick, total, ...rest}) => {
		delete rest.index;
		delete rest.onSelect;
		delete rest.progress;

		if (total <= 1) return null;

		return (
			<div {...rest}>
				{dots.map(({className, current, key}, dotIndex) => (
					<div className={className} data-index={dotIndex} key={key} onClick={onDotClick}>
						{current ? <div className={css.fill} /> : null}
					</div>
				))}
			</div>
		);
	}
});

/**
 * Limestone-specific behaviors to apply to
 * {@link limestone/ProgressIndicator.ProgressIndicatorBase|ProgressIndicatorBase}.
 *
 * @hoc
 * @memberof limestone/ProgressIndicator
 * @mixes limestone/Skinnable.Skinnable
 * @public
 */
const ProgressIndicatorDecorator = compose(
	Skinnable
);

/**
 * A full-featured Limestone-styled progress indicator component.
 *
 * Usage:
 * ```
 * <ProgressIndicator
 *   total={5}
 *   index={index}
 *   progress={progress}
 *   onSelect={({index}) => setIndex(index)}
 * />
 * ```
 *
 * @class ProgressIndicator
 * @memberof limestone/ProgressIndicator
 * @extends limestone/ProgressIndicator.ProgressIndicatorBase
 * @mixes limestone/ProgressIndicator.ProgressIndicatorDecorator
 * @ui
 * @public
 */
const ProgressIndicator = ProgressIndicatorDecorator(ProgressIndicatorBase);

export default ProgressIndicator;
export {
	ProgressIndicator,
	ProgressIndicatorBase,
	ProgressIndicatorDecorator
};
