import Button from '@enact/limestone/Button';
import {ContextualPopupDecorator} from '@enact/limestone/ContextualPopupDecorator';
import Heading from '@enact/limestone/Heading';
import Slider from '@enact/limestone/Slider';
import {select} from '@enact/storybook-utils/addons/controls';
import {mergeComponentMetadata} from '@enact/storybook-utils';
import ri from '@enact/ui/resolution';
import {Component, createRef} from 'react';

const ContextualButton = ContextualPopupDecorator(Button);
const Config = mergeComponentMetadata('ContextualButton', ContextualButton);
ContextualButton.displayName = 'ContextualButton';

const buttonMargin = () => ({margin: ri.scaleToRem(24)});
const sliderMargin = () => ({margin: ri.scaleToRem(30)});

const renderPopup = () => (
	<div>
		<Button style={buttonMargin()}>First Button</Button>
		<Button style={buttonMargin()}>Second Button</Button>
	</div>
);

const renderWidePopup = () => (
	<div style={{width: ri.scaleToRem(1002)}}>This is a wide popup</div>
);

const renderTallPopup = () => (
	<div style={{height: ri.scaleToRem(402)}}>This is a tall popup</div>
);

const renderSuperTallPopup = () => (
	<div style={{height: ri.scaleToRem(1140)}}>
		This is a super tall popup. Note: this popup does not overflow in full screen mode.
	</div>
);

const renderPopupWithSlider = () => (
	<div style={{minWidth: ri.scaleToRem(600), height: ri.scaleToRem(120), padding: `${ri.scaleToRem(60)} ${ri.scaleToRem(30)} 0 ${ri.scaleToRem(30)}`}}>
		<Slider
			backgroundProgress={0}
			disabled={false}
			max={100}
			min={0}
			step={1}
			style={sliderMargin()}
			tooltip
		/>
	</div>
);

const renderButtonWithTooltip = () => (
	<div style={{textAlign: 'center'}}>
		<Button
			size="large"
			tooltipPosition="below center"
			tooltipText="Longer tooltip"
		>Tooltip button</Button>
	</div>
);

class ContextualPopupWithActivator extends Component {
	constructor (props) {
		super(props);

		this.state = {open: false};
	}

	handleOpenToggle = () => {
		this.setState(({open}) => ({open: !open}));
	};

	render () {
		return (
			<ContextualButton
				{...this.props}
				onClose={this.handleOpenToggle}
				onClick={this.handleOpenToggle}
				open={this.state.open}
			/>
		);
	}
}

export default {
	title: 'Limestone/ContextualPopupDecorator',
	component: 'ContextualPopupDecorator'
};

export const With5WaySelectableActivator = (args) => {
	const controls = {
		direction: args['direction'],
		spotlightRestrict: args['spotlightRestrict']
	};

	return (
		<div style={{textAlign: 'center', marginTop: ri.scaleToRem(260)}}>
			<ContextualPopupWithActivator
				{...controls}
				popupComponent={renderPopup}
			>
				Hello Contextual Popup Button Decorator
			</ContextualPopupWithActivator>
		</div>
	);
};

select(
	'direction',
	With5WaySelectableActivator,
	[
		'above',
		'above center',
		'above left',
		'above right',
		'below',
		'below center',
		'below left',
		'below right',
		'left middle',
		'left top',
		'left bottom',
		'right middle',
		'right top',
		'right bottom'
	],
	Config,
	'below'
);
select(
	'spotlightRestrict',
	With5WaySelectableActivator,
	['none', 'self-first', 'self-only'],
	Config,
	'self-only'
);

With5WaySelectableActivator.storyName = 'with 5-way selectable activator';

export const WithOverflows = () => (
	<div style={{position: 'relative', width: '100%', height: '100%'}}>
		<Heading showLine>direction Up</Heading>
		<div
			style={{display: 'flex', justifyContent: 'space-between', marginBottom: ri.scaleToRem(24)}}
		>
			<ContextualPopupWithActivator direction="above" popupComponent={renderWidePopup}>
				Overflows Left
			</ContextualPopupWithActivator>
			<ContextualPopupWithActivator direction="above" popupComponent={renderTallPopup}>
				Overflows Top
			</ContextualPopupWithActivator>
			<ContextualPopupWithActivator direction="above" popupComponent={renderWidePopup}>
				Overflows Right
			</ContextualPopupWithActivator>
		</div>
		<div style={{display: 'flex'}}>
			<Heading showLine style={{flexGrow: '1'}}>
				direction left{' '}
			</Heading>
			<Heading showLine style={{flexGrow: '1'}}>
				direction right
			</Heading>
		</div>
		<div style={{display: 'flex', marginBottom: ri.scaleToRem(48)}}>
			<div style={{flexGrow: '1', display: 'flex', justifyContent: 'space-between'}}>
				<ContextualPopupWithActivator direction="left middle" popupComponent={renderWidePopup}>
					Overflows Left
				</ContextualPopupWithActivator>
				<ContextualPopupWithActivator direction="left middle" popupComponent={renderSuperTallPopup}>
					Overflows Top
				</ContextualPopupWithActivator>
			</div>
			<div style={{flexGrow: '1', display: 'flex', justifyContent: 'space-between'}}>
				<ContextualPopupWithActivator
					direction="right middle"
					popupComponent={renderSuperTallPopup}
				>
					Overflows Top
				</ContextualPopupWithActivator>
				<ContextualPopupWithActivator direction="right middle" popupComponent={renderWidePopup}>
					Overflows Right
				</ContextualPopupWithActivator>
			</div>
		</div>
		<div style={{display: 'flex', justifyContent: 'center', marginBottom: ri.scaleToRem(48)}}>
			<ContextualPopupWithActivator direction="left middle" popupComponent={renderSuperTallPopup}>
				Overflows Bottom
			</ContextualPopupWithActivator>
			<ContextualPopupWithActivator direction="right middle" popupComponent={renderSuperTallPopup}>
				Overflows Bottom
			</ContextualPopupWithActivator>
		</div>
		<Heading showLine>direction down</Heading>
		<div style={{display: 'flex', justifyContent: 'space-between'}}>
			<ContextualPopupWithActivator direction="below" popupComponent={renderWidePopup}>
				Overflows Left
			</ContextualPopupWithActivator>
			<ContextualPopupWithActivator direction="below" popupComponent={renderTallPopup}>
				Overflows Bottom
			</ContextualPopupWithActivator>
			<ContextualPopupWithActivator direction="below" popupComponent={renderWidePopup}>
				Overflows Right
			</ContextualPopupWithActivator>
		</div>
	</div>
);

WithOverflows.storyName = 'with overflows';
WithOverflows.parameters = {
	controls: {
		hideNoControlsWarning: true
	}
};

export const WithButtonTooltip = () => (
	<div style={{textAlign: 'center', marginTop: ri.scaleToRem(260)}}>
		<ContextualPopupWithActivator
			direction="above"
			popupComponent={renderButtonWithTooltip}
			spotlightRestrict="self-only"
		>
			Hello Contextual Popup Button
		</ContextualPopupWithActivator>
	</div>
);

WithButtonTooltip.storyName = 'with button tooltip';
WithButtonTooltip.parameters = {
	controls: {
		hideNoControlsWarning: true
	}
};

export const WithSliderTooltip = (args) => {
	const controls = {
		direction: args['direction'],
		spotlightRestrict: args['spotlightRestrict']
	};

	return (
		<div style={{textAlign: 'center', marginTop: ri.scaleToRem(260)}}>
			<ContextualPopupWithActivator
				{...controls}
				popupComponent={renderPopupWithSlider}
			>
				Hello Contextual Slider
			</ContextualPopupWithActivator>
		</div>
	);
};

select(
	'direction',
	WithSliderTooltip,
	[
		'above',
		'above center',
		'above left',
		'above right',
		'below',
		'below center',
		'below left',
		'below right',
		'left middle',
		'left top',
		'left bottom',
		'right middle',
		'right top',
		'right bottom'
	],
	Config,
	'below center'
);
select(
	'spotlightRestrict',
	WithSliderTooltip,
	['none', 'self-first', 'self-only'],
	Config,
	'self-only'
);

WithSliderTooltip.storyName = 'with Slider Tooltip';

class ContextualPopupWithResizableContent extends Component {
	constructor (props) {
		super(props);

		this.state = {count: 1, open: false};
		this.contextualPopupRef = createRef();
	}

	handleOpenToggle = () => {
		this.setState(({open}) => ({open: !open}));
	};

	handleAddItem = () => {
		this.setState(({count}) => ({count: count + 1}), () => {
			this.contextualPopupRef.current.positionContextualPopup();
		});
	};

	renderPopup = () => (
		<div>
			{Array.from({length: this.state.count}, (_, index) => (
				<Button key={index} style={buttonMargin()}>{`Item ${index + 1}`}</Button>
			))}
			<Button onClick={this.handleAddItem} style={buttonMargin()}>Add Item</Button>
		</div>
	);

	render () {
		return (
			<ContextualButton
				direction="above center"
				onClose={this.handleOpenToggle}
				onClick={this.handleOpenToggle}
				open={this.state.open}
				popupComponent={this.renderPopup}
				ref={this.contextualPopupRef}
			>
				Open Popup
			</ContextualButton>
		);
	}
}

export const WithResizableContent = () => (
	<div style={{textAlign: 'center', marginTop: ri.scaleToRem(540)}}>
		<ContextualPopupWithResizableContent />
	</div>
);

WithResizableContent.storyName = 'with resizable content';
WithResizableContent.parameters = {
	controls: {
		hideNoControlsWarning: true
	}
};
