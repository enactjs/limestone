/**
 * Exports the {@link limestone/Skinnable.Skinnable} higher-order component (HOC).
 *
 * @module limestone/Skinnable
 * @exports Skinnable
 * @public
 */

import hoc from '@enact/core/hoc';
import SkinnableBase from '@enact/ui/Skinnable';
import classnames from 'classnames';

const defaultConfig = {
	skins: {
		neutral: 'neutral',
		light: 'light',
		paper: 'paper',
		christmas: 'christmas',
		indiaGold: 'indiaGold',
		arcade: 'arcade',
		kids: 'kids',
		typewriter: 'typewriter',
		game: 'game'
	},
	allowedVariants: ['focusRing', 'highContrast', 'largeText', 'grayscale'],
	defaultVariants: null
};

/**
 * This higher-order component is based on {@link ui/Skinnable.Skinnable|ui/Skinnable}.
 *
 * `Skinnable` comes pre-configured for Limestone's supported skins: "neutral" (default) and "light".
 * It is used to apply the relevant skinning classes to each component and has been used to
 * pre-select specific skins for some components.
 *
 * It also adds the `skinnable` class, which Limestone styles use to target every skinnable
 * component regardless of the skin.
 *
 * Note: This HoC passes `className` to the wrapped component. It must be passed to the main DOM
 * node.
 *
 * @class Skinnable
 * @memberof limestone/Skinnable
 * @extends ui/Skinnable.Skinnable
 * @hoc
 * @public
 */
const Skinnable = hoc(defaultConfig, (config, Wrapped) => {
	const Skinned = SkinnableBase(config, Wrapped);

	// eslint-disable-next-line no-shadow
	const Skinnable = ({className, ...rest}) => (
		<Skinned {...rest} className={classnames('skinnable', className)} />
	);

	return Skinnable;
});

/**
 * Select a skin by name by specifying this property.
 *
 * Available Limestone skins are `"neutral"` (default) and `"light"`. This may be changed at runtime.
 * All components already use their defaults, but a skin may be changed via this prop or by using
 * `Skinnable` directly and a config object.
 *
 * Example:
 * ```
 * <Button skin="light">
 * ```
 *
 * @name skin
 * @type {String}
 * @default 'neutral'
 * @memberof limestone/Skinnable.Skinnable
 * @instance
 * @public
 */

export default Skinnable;
export {
	Skinnable
};
