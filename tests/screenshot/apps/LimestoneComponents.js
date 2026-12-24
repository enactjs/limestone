import {generateTestData} from '@enact/ui-test-utils/utils';


import ActionGuide from './components/ActionGuide';
import Alert from './components/Alert';
import BodyText from './components/BodyText';
import Button from './components/Button';
import Card from './components/Card';
import CardSports from './components/CardSports';
import Checkbox from './components/Checkbox';
import CheckboxItem from './components/CheckboxItem';
import Chip from './components/Chip';
import Chips from './components/Chips';
import ContextualMenuDecorator from './components/ContextualMenuDecorator';
import ContextualPopupDecorator from './components/ContextualPopupDecorator';
import DatePicker from './components/DatePicker';
import DayPicker from './components/DayPicker';
import Dropdown from './components/Dropdown';
import FixedPopupPanels from './components/FixedPopupPanels';
import FlexiblePopupPanels from './components/FlexiblePopupPanels';
import FormCheckboxItem from './components/FormCheckboxItem';
import Header from './components/Header';
import Heading from './components/Heading';
import Icon from './components/Icon';
import IconItem from './components/IconItem';
import Image from './components/Image';
import ImageItem from './components/ImageItem';
import Input from './components/Input';
import InputField from './components/InputField';
import Item from './components/Item';
import KeyGuide from './components/KeyGuide';
import Layout from './components/Layout';
import Marquee from './components/Marquee';
import MediaOverlay from './components/MediaOverlay';
import PageViews from './components/PageViews';
import Panels from './components/Panels';
import Picker from './components/Picker';
import Popup from './components/Popup';
import PopupTabLayout from './components/PopupTabLayout';
import ProgressBar from './components/ProgressBar';
import ProgressButton from './components/ProgressButton';
import ProgressIndicator from './components/ProgressIndicator';
import QuickGuidePanels from './components/QuickGuidePanels';
import RadioItem from './components/RadioItem';
import RangePicker from './components/RangePicker';
import Region from './components/Region';
import Scroller from './components/Scroller';
import Slider from './components/Slider';
import Spinner from './components/Spinner';
import Sprite from './components/Sprite';
import StarRatings from './components/StarRatings';
import Steps from './components/Steps';
import Switch from './components/Switch';
import SwitchItem from './components/SwitchItem';
import TabLayout from './components/TabLayout';
import TimePicker from './components/TimePicker';
import Tooltip from './components/Tooltip';
import VideoPlayer from './components/VideoPlayer';
import VirtualList from './components/VirtualList';
import VirtualGridList from './components/VirtualGridList';
import WizardPanels from './components/WizardPanels';

const components = {
	ActionGuide,
	Alert,
	BodyText,
	Button,
	Card,
	CardSports,
	Checkbox,
	CheckboxItem,
	Chip,
	Chips,
	ContextualMenuDecorator,
	ContextualPopupDecorator,
	DatePicker,
	DayPicker,
	Dropdown,
	FixedPopupPanels,
	FlexiblePopupPanels,
	FormCheckboxItem,
	Header,
	Heading,
	Icon,
	IconItem,
	Image,
	ImageItem,
	Input,
	InputField,
	Item,
	KeyGuide,
	Layout,
	Marquee,
	MediaOverlay,
	PageViews,
	Panels,
	Picker,
	Popup,
	PopupTabLayout,
	ProgressBar,
	ProgressButton,
	ProgressIndicator,
	QuickGuidePanels,
	RadioItem,
	RangePicker,
	Region,
	Scroller,
	// Skinnable,
	Slider,
	Spinner,
	Sprite,
	StarRatings,
	Steps,
	Switch,
	SwitchItem,
	TabLayout,
	TimePicker,
	Tooltip,
	// TooltipDecorator,
	VideoPlayer,
	VirtualList,
	VirtualGridList,
	WizardPanels
};

const testMetadata = {};

Object.keys(components).forEach(component => {
	let metaData = generateTestData(component, components[component]);
	testMetadata[component] = metaData;
});

export default components;
export {components, testMetadata};
