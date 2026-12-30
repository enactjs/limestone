# Change Log

The following is a curated list of changes in the Enact limestone module, newest changes on the top.

## [unreleased]

### Fixed

- `limestone/Alert` to keep showing its content and buttons while hiding when they are cleared together with `open`
- `limestone/Card` to show the focused border fully opaque and a shadow when `captionOverlay` is set
- `limestone/Card` to keep the selected border when focused with `focusRing` and `captionOverlay` is set
- `limestone/ContextualPopupDecorator` to expose `positionContextualPopup` on its ref so an open popup can be repositioned
- `limestone/DatePicker` and `limestone/TimePicker` to forward `onKeyDown` and to ignore Enter when `disabled`
- `limestone/Scroller` and `limestone/VirtualList` to scroll to a newly focused item from the target of the ongoing scroll when the focus moves while scrolling

## [1.14.1] - 2026-12-16

### Changed

- `limestone/DatePicker`, `limestone/Picker`, `limestone/RangePicker`, and `limestone/TimePicker` value transition motion to slide without fading
- `limestone/Icon` `files` icon shape

### Fixed

- `limestone/MediaOverlay` to keep its size when `source` changes instead of shifting to a fallback size while the new media loads
- `limestone/Panels.Panel` to reset its scroll position when the panel itself is scrolled, such as when the browser scrolls a focused child into view
- `limestone/Scroller` and `limestone/VirtualList` to allow pointer focus on mouse down while scrolling by wheel or flick when `scrollMode` is `native`, and to prevent the default mouse down action when `spotlightDisabled` is set
- `limestone/Scroller` to remove its document keydown listener when unmounted while a page-key or wheel scroll is in progress
- `limestone/VirtualList` and `limestone/VirtualList.VirtualGridList` to not block key input after being unmounted while a page-key or wheel scroll is in progress

## [1.14.0] - 2026-12-01

### Added

- `limestone/CardSports` `secondaryScore` on `leftTeam` and `rightTeam`, shown under each team's score
- `limestone/StarRatings` to display a star rating or let the user select one

### Fixed

- `limestone/Alert` and `limestone/Popup` to not pause Spotlight when `open` changes between falsy values
- `limestone/Alert` and `limestone/Popup` to resume Spotlight when unmounted while opening
- `limestone/PopupTabLayout` to not show the vertical tab collapse animation when opening

## [1.13.0] - 2026-11-19

### Added

- `limestone/Icon` supported icon list, adding new icon `pinleft` and `pinright`
- `limestone/VerticalMarquee` to vertically scroll overflowing multi-line text via `ui/Marquee.MarqueeDecorator` configured with `orientation: 'vertical'`

### Changed

- `limestone/FixedPopupPanels`, `limestone/FlexiblePopupPanels`, `limestone/PageViews`, `limestone/Panels`, and `limestone/WizardPanels` transitions to follow the motion tokens of the `animationTier`
- `limestone/DatePicker`, `limestone/Picker`, `limestone/RangePicker`, and `limestone/TimePicker` transitions to follow the motion tokens of the `animationTier`
- `limestone/Scroller`, `limestone/VirtualList`, and `limestone/VirtualGridList` scroll animation to use motion tokens (`default` speed on the high tier, `fast` speed on the low tier)
- `limestone/Scroller` styling to match the latest GUI
- `limestone/VirtualList` styling to match the lasted GUI
- `limestone/WizardPanels` prop `noContentAnimation` to be removed

### Fixed

- `limestone/Alert` Button width for overlay type
- `limestone/CardSports` team image positioning to remain fixed regardless of score area size
- `limestone/DatePicker` and `limestone/TimePicker` to not animate on initial render when `value` is not set
- `limestone/DatePicker` and `limestone/TimePicker` to show the current date and time instead of fallback values when `disabled` and `value` is not set
- `limestone/Dropdown` scrollbar not to appear when unnecessary
- `limestone/FixedPopupPanels`, `limestone/FlexiblePopupPanels`, and `limestone/Panels` to keep focus inside the panels when 5-way keys are pressed right after a panel transition
- `limestone/Slider` to marquee only one label while focused: the tick closest to the knob, or the nearer end when only start and end labels are shown
- `limestone/Switch` handle bounce animation to replay on toggle but not on re-mount
- `limestone/VirtualList` scrollthumb not to cut off
- `limestone/VirtualList` and `limestone/VirtualList.VirtualGridList` prop `continue5WayHold` to work when `id` is not the same as `spotlightId`

## [1.12.0] - 2026-10-01

### Added

- `limestone/CardSports` to display a sports match layout with team colors, logos, and score
- `limestone/Chips.Chip` prop `multiline` to be able to show the text on multiple lines
- `limestone/Icon` supported icon list, adding new icon `iclinkaccount`
- `limestone/IconItem` prop `description`
- `limestone/ImageItem` prop `secondaryLabel`
- `limestone/Item` prop `secondaryLabel`
- `limestone/Slider` props `ticks` and `labels` to display equally spaced tick marks and labels
- `limestone/Slider` prop `alignStepsWithTicks` to snap the knob to tick marks
- `limestone/Slider` prop `automaticLabels` to label ticks from `min` and `max`
- `limestone/ThemeDecorator` prop `animationTier` to set the animation tier of the device
- `limestone/WizardPanels` prop `noContentAnimation` to disable the content transition animation

### Changed

- `limestone/Chips.Chip` styling to match the latest GUI
- `limestone/Chips.Chip` to not show the Delete Button when `disabled=true`
- `limestone/Tooltip` styling to match the latest GUI

### Fixed

- `limestone/Chips.Chip` `deleteButton` positioning when `multiline` is `true`
- `limestone/ContextualPopupDecorator` to update popup position properly when the wrapped component is updated, which regressed during the functional component conversion
- `limestone/ContextualPopupDecorator` hole punch scrim to reposition together with the popup when the wrapped component is updated
- `limestone/VirtualList` long press scroll between multiple VirtualLists

## [1.11.2] - 2026-09-16

### Fixed

- `limestone/ContextualPopupDecorator` hole punch scrim to reposition together with the popup when the wrapped component is updated
- `limestone/VirtualList` long press scroll between multiple VirtualLists

## [1.11.1] - 2026-09-09

### Fixed

- `limestone/ContextualPopupDecorator` to update popup position properly when the wrapped component is updated, which regressed during the functional component conversion

## [1.11.0] - 2026-09-02

### Added

- `limestone/Image` props `backgroundColor` and `backgroundSrc` to be able to change the background of a transparent image
- `limestone/ImageItem` props `backgroundColor` and `backgroundSrc` to be able to change the background of a transparent image

### Changed

- `limestone/Alert` text container to fit the width of its text and center-align
- `limestone/Alert` styling to match the latest GUI
- `limestone/Card` styling to match the latest GUI
- `limestone/Chips.Chip` styling to match the latest GUI
- `limestone/Input` to show the Submit button for separated number inputs by default

### Fixed

- `limestone/Card` styling when no caption element is present

## [1.10.2] - 2026-07-09

### Added

- `limestone/Alert` `size` prop for overlay type
- `limestone/Alert` styling to match the latest GUI
- `limestone/Input` `title` to use the `LGSmart UI 3.0 Title` font,
- `limestone/Icon` supported icon list, adding new icons `smartmode`, `databackup`, `deleteviewinginfo`, `lgmembers`, `manage`, `pay`, `paymentmethod`, `productregistration`, `purchased`, `rate`, `report`, `security`, `subscriptions`, `terminatemyaccount`, `update`, `usagecare`, `voucher`, `filter`, `ezsetting`, `fitness`, and `auracast2`
- `limestone/Panels.Header` `title` to use the `LGSmart UI 3.0 Title` font 
- `limestone/Scroller` prop `stickTo` to allow the scroller to stick to a specific element
- `limestone/VirtualGridList` prop `stickTo` to allow the scroller to stick to a specific element
- `limestone/VirtualList` prop `stickTo` to allow the scroller to stick to a specific element

### Changed

- `limestone/Alert` styling to match the latest GUI
- `limestone/Button` styling to match the latest GUI
- `limestone/Card` styling to match the latest GUI
- `limestone/IconItem` press/release motion to match the latest motion guide
- `limestone/ImageItem` styling to match the latest GUI
- `limestone/Item` styling to match the latest GUI
- `limestone/Picker` to use `Steps` instead of own indicator
- `limestone/Popup` styling to match the latest GUI
- `limestone/ProgressBar` styling to match the latest GUI
- `limestone/Slider` press/release motion to match the latest motion guide
- `limestone/Slider` styling to match the latest GUI
- `limestone/Steps` styling to match the latest GUI
- `limestone/TabLayout` styling to match the latest GUI
- `limestone/Tooltip` styling to match the latest GUI

### Fixed

- `limestone/Bodytext` to properly display marquee when `noWrap` is true
- `limestone/Card` styling when both `hasContainer` and `captionOverlayOnFocus` are true
- `limestone/ContextualPopupDecorator` to remove global key listeners on unmount when popup is open
- `limestone/TabLayout` isomorphic build
- `limestone/VirtualList` focus jump and scroll freeze when scrolled by long press
- `limestone/WizardPanels` header to maintain the same height when there is no title

## [1.10.1] - 2026-06-01

### Deprecated

- `limestone/FormCheckboxItem` to be removed in 2.0.0

### Added

- `limestone/CheckboxItem` `formCheckbox` prop to mirror the behaviour of `FormCheckboxItem`

### Changed

- `limestone/ActionGuide` styling to match the latest GUI
- `limestone/BodyText` styling to match the latest GUI
- `limestone/Button` styling to match the latest GUI
- `limestone/Card` styling to match the latest GUI
- `limestone/Checkbox` styling to match the latest GUI
- `limestone/Chips.Chip` styling to match the latest GUI
- `limestone/DatePicker` styling to match the latest GUI
- `limestone/Heading` styling to match the latest GUI
- `limestone/Icon` styling to match the latest GUI
- `limestone/IconItem` styling to match the latest GUI
- `limestone/ImageItem` styling to match the latest GUI
- `limestone/Input` styling to match the latest GUI
- `limestone/InputField` styling to match the latest GUI
- `limestone/Item` styling to match the latest GUI
- `limestone/KeyGuide` styling to match the latest GUI
- `limestone/MediaOverlay` styling to match the latest GUI
- `limestone/PageViews` styling to match the latest GUI
- `limestone/Panels.Header` styling to match the latest GUI
- `limestone/Picker` styling to match the latest GUI
- `limestone/PopupTabLayout` styling to match the latest GUI
- `limestone/RadioItem` styling to match the latest GUI
- `limestone/Scroller` focus area to be separated from the vertical and horizontal scrollbars when `focusableScrollbar` is `"byEnter"`
- `limestone/Slider` styling to match the latest GUI
- `limestone/Steps` styling to match the latest GUI
- `limestone/Switch` styling to match the latest GUI
- `limestone/TabLayout` styling to match the latest GUI
- `limestone/TimePicker` styling to match the latest GUI
- `limestone/TooltipDecorator` styling to match the latest GUI
- `limestone/VideoPlayer` styling to match the latest GUI

### Fixed

- `limestone/Scroller` to set initial focus on the scrollbar thumb when navigating between panels with `focusableScrollbar`

## [1.10.0] - 2026-05-08

### Added

- `limestone/Alert` `buttonDirection` prop to control button layout direction (`auto`, `horizontal`, `vertical`)
- `limestone/Icon` supported icon list, adding new icon `f1`
- `limestone/Input` props `marqueeInputField` to marquee inputField text on focus
- `limestone/Inputfield` prop `caretToEndOnFocus` to move caret to the end of the input field on input activation via 5-way
- `limestone/Inputfield` prop `marqueeContent` to marquee text on focus
- `limestone/PageViews` `showFooterButtons` prop to show optional Close/Next buttons
- `limestone/PageViews` `footerCloseLabel` prop to custom the Close button label
- `limestone/PageViews` `onFooterCloseClick` prop to custom the Close button behavior when it is clicked
- `limestone/Slider` `colorPicker` prop to change slider functionality
- `limestone/ThemeDecorator` config `focusEffectClass` to support customization for spottable components

### Changed

- `limestone/Slider` styling to match the latest GUI
- `@storybook/addon-docs` version to `^10.3.4`.
- `@storybook/react-webpack5` version to `^10.3.4`.
- `storybook` version to `^10.3.4`.

### Fixed

- `limestone/Card` `captionOverlayOnFocus` prop to work in `focusRing` mode
- `limestone/Card` press motion to work with key press
- `limestone/Dropdown` button to match `DropdownList` items size when `size` is `small`
- `limestone/IconItem` press motion to work with key press
- `limestone/MediaOverlay` press motion to work with key press
- `limestone/Popup` to not flicker on transition
- `limestone/Popup` to not delay when closed with pointer
- `limestone/Scroller.EditableWrapper` to not stop the `Marquee` when editing is complete
- `limestone/Slider` press motion to work with key press
- `limestone/useScroll` to not scroll on hover right after scroll by wheel

## [1.9.3] - 2026-04-20

### Fixed

- `limestone/Popup` to not delay when closed with pointer

## [1.9.2] - 2026-03-10

### Fixed

- `limestone/Card` `captionOverlayOnFocus` prop to work in `focusRing` mode

## [1.9.1] - 2026-02-26

### Changed

- `limestone/Slider` styling to match the latest GUI

### Fixed

- `limestone/Card` press motion to work with key press
- `limestone/IconItem` press motion to work with key press
- `limestone/MediaOverlay` press motion to work with key press
- `limestone/Popup` to avoid popup content blinking into existence after render
- `limestone/Slider` press motion to work with key press

## [1.9.0] - 2026-01-28

### Added

- `limestone/Button` `focusEffect` prop to set the visual effect applied to the button when focused.
- `limestone/Icon` supported icon list, adding new icons `btspeakermute`, `system`, `remotecontrolsetting`, `warning`, `filepdf`, `filedoc`, `filexls`, `subtitleru`, and `mypageru`

### Changed

- `limestone/Button` styling to match the latest GUI
- `limestone/Card` styling to match the latest GUI
- `limestone/Chip` styling to match the latest GUI
- `limestone/IconItem` styling to match the latest GUI
- `limestone/MediaOverlay` styling to match the latest GUI
- `limestone/Slider` styling to match the latest GUI
- `limestone/Spinner` to match the latest GUI

### Fixed

- `limestone/Card` to not overflow text when `withoutMarquee` is set
- `limestone/Input` `overlay` `Back` button to not overflow the `InputField` in case the `Title` or `Subtitle` is not set
- `limestone/PageViews` to properly navigate between multiple `PageViews`
- `limestone/PageViews` to resume spotlight on unmount

## [1.8.0] - 2025-12-30

### Added

- `limestone/MediaPlayer.MediaControls` `nextAriaLabel` prop to custom the aria-label of the next button
- `limestone/MediaPlayer.MediaControls` `nextButtonDisabled` prop to disable the next button
- `limestone/MediaPlayer.MediaControls` `nextIcon` prop to select the next button icon
- `limestone/MediaPlayer.MediaControls` `noNextButton` prop to remove the next button
- `limestone/MediaPlayer.MediaControls` `noPreviousButton` prop to remove the previous button
- `limestone/MediaPlayer.MediaControls` `onNextButtonClick` prop to custom the next button behavior when it is clicked
- `limestone/MediaPlayer.MediaControls` `onPreviousButtonClick` prop to custom the previous button behavior when it is clicked
- `limestone/MediaPlayer.MediaControls` `previousAriaLabel` prop to custom the aria-label of the previous button
- `limestone/MediaPlayer.MediaControls` `previousButtonDisabled` prop to disable the previous button
- `limestone/MediaPlayer.MediaControls` `previousIcon` prop to select the previous button icon
- `limestone/VideoPlayer` `onNext` prop to custom the next button behavior when it is clicked
- `limestone/VideoPlayer` `onPrevious` prop to custom the previous button behavior when it is clicked
- `limestone/VideoPlayer` `onWillNext` prop to custom the next button behavior before playing the next video when it is clicked
- `limestone/VideoPlayer` `onWillPrevious` prop to custom the previous button behavior before playing the previous video when it is clicked

### Changed

- `limestone/TabLayout` styling to match the latest GUI
- `limestone/VirtualList` warning condition so the message will be shown only when `itemSizes.minSize` and `cbScrollTo` are set

### Fixed

- `limestone/InputField` to not overflow the parent container.

## [1.6.3] - 2025-12-26

### Changed

- `limestone/VideoPlayer.FeedbackTooltip` to match the latest GUI

## [1.7.0] - 2025-12-08

### Added

- `limestone/Icon` supported icon list, adding new icons `link2` and `btspeakermute`
- `limestone/Card` `aria-label` prop to allow user to custom the aria-label
- `limestone/Card` `icon` prop to allow user to change the icon
- `limestone/Card` added option for progressBar
- `limestone/Card` `splitCaption` prop to allow user to split the content for the captions
- `limestone/Card` `withoutMarquee` prop to allow user to remove the text marquee effect
- `limestone/Chip` `checked` prop to allow user to mark `Chip` component as `checked`
- `limestone/Chip` `isImage` and `imageSize` props to allow user to use `Image` instead of `Icon`
- `limestone/PageViews` `bannerMode` prop to allow 5-way navigation between pages
- `limestone/ThemeDecorator/screenTypes` value `wuhd` to support WUHD displays

### Changed

- `limestone/Card` to match the latest GUI
- `limestone/Checkbox` to match the latest GUI
- `limestone/ImageItem` to match the latest GUI
- `limestone/RadioItem` to match the latest GUI
- `limestone/useScroll.HoverToScroll` scroll animation speed
- `limestone/VideoPlayer.FeedbackTooltip` to match the latest GUI

### Fixed

- `limetone/Card` voice control to select the Card
- `limestone/ContextualPopupDecorator` to be positioned appropriately on dynamic resolution changes
- `limestone/Panels.Header` to use correct positions for elements inside slotBefore and slotAfter
- `limestone/VideoPlayer.FeedbackTooltip` to use correct font family

## [1.6.2] - 2025-11-05

### Fixed

- `limestone/Panels.Header` to use same Header height with/without subtitle.

## [1.6.1] - 2025-10-29

### Added

- `limestone/Card` audio guidance for disabled
- `limestone/Icon` supported icon list, updating existing icons

### Fixed

- `limestone/ImageItem` to get custom `aria-label`
- `limestone/Input` `fullscreen` to prevent the title in portrait mode from rendering over the close button
- `limestone/Input` `overlay` to prevent the invalid tooltip from overflowing
- `limestone/Panels.Header` to stop layout shifting on render
- `limestone/Panels.Header` to stop layout shifting when `noCloseButton` is active
- `limestone/TabLayout` automatic expand/collapse behavior on screen orientation changes
- `limestone/VideoPlayer` feedback style

## [1.6.0] - 2025-10-14

### Added

- `limestone/Dropdown` aria props for audio guidance
- `limestone/Scroller` `scrollToContentContainerOnFocus` prop to scrolls to the content container when descendants get focused
- `limestone/TabLayout` `blockExpandOnLandscape` prop to prevent the tab list from automatically expand when the screen orientation changes to landscape mode

### Changed

- `limestone/Panels` to match the latest GUI
- `limestone/PopupTabLayout` to match the latest GUI
- `limestone/TabLayout` vertical to be expanded in landscape mode
- `limestone/VideoPlayer` to match the latest GUI

### Fixed

- `limestone/ContextualPopupDecorator` to focus content with timeout when popup opens
- `limestone/Dropdown` audio guidance for DropdownList
- `limestone/Panels.Header` to stop layout shifting when `slotAfter` or `slotBefore` are modified
- `limestone/Scroller` with `editable` prop to have proper `aria-label` when item is selected
- `limestone/TabLayout` to correctly scroll on tab change, when it is wrapped in `ContentContainerDecorator`

## [1.5.0] - 2025-09-24

### Added

- `limestone/Card` `fitImage` prop to allow image to fit the container by height and be centered

### Fixed

- `limestone/FlexiblePopupPanels` to match the latest GUI
- `limestone/Panels.Header` to match the latest GUI
- `limestone/VideoPlayer` position of feedback content
- `limestone/VirtualList.VirtualGridList` not to show overscroll effect when press down key

## [1.4.0] - 2025-09-15

### Added

- `limestone/CheckboxItem` `CheckboxItemGroup` to wrap multiple checkbox items as a list
- `limestone/Item` props `slotAfterAria` and `slotBeforeAria` for audio guidance of slotAfter and slotBefore
- `limestone/RadioItem` `RadioItemGroup` to wrap multiple radio items as a list
- `limestone/VirtualList` prop `continue5WayHold` to scroll continuously from in a VirtualList to the outer scroller.

### Changed

- `limestone/Chip` audio guidance for chip button and delete button
- `limestone/ImageItem` audio guidance for selected

### Fixed

- `limestone/Alert` buttons styles for overlay `type`.
- `limestone/Card` to block select on `keyDown` instead of `keyUp` when `disabled`
- `limestone/ContextualPopupDecorator` to focus content with timeout when popup opens
- `limestone/DatePicker` to match the latest GUI
- `limestone/Dropdown` by removing unnecessary aria props
- `limestone/Input` buttons styles for number `popupType`.
- `limestone/InputField` to not clip icons in webOS system.
- `limestone/MediaPlayer.MediaControls` enforced direction of buttons as `ltr` to prevent them from swapping in RTL locales
- `limestone/Panels.Header` to match the latest GUI
- `limestone/TimePicker` to match the latest GUI
- `limestone/VideoPlayer` to read out the timestamp properly

## [1.3.2] - 2025-09-02

### Fixed

- `limestone/Alert` to show the outline appropriately in high-contrast mode
- `limestone/Button` icon color to support style override
- `limestone/Card` audio guidance to translate
- `limestone/Card` `background` and `border` for `focusRing` mode
- `limestone/KeyGuide` to show the outline appropriately in high-contrast mode
- `limestone/Scroller` with `editable` prop to remain focused on the selected item when completing edit by down or enter key in pointer mode
- `limestone/PopupTabLayout` to show the background color appropriately in high-contrast mode

## [1.3.1] - 2025-08-14

### Changed

- Global variable from `ILIB_SANDSTONE_PATH` to `ILIB_LIMESTONE_PATH`

## [1.3.0] - 2025-08-08

### Added

- `limestone/Card` prop `imageSize` to set the size of card image
- `limestone/Icon` supported icon list, adding new icons
- `limestone/Input` prop `buttons`
- `limestone/MediaPlayer.Times` prop `includeHour` to conditionally show hour for current and total time
- `limestone/VideoPlayer` prop `includeTimeHour` to conditionally show hour for current and total time

### Changed

- All components in `light` skin and high-contrast mode styling to match the latest GUI
- `limestone/Card` to display `captions` on focus
- `limestone/CheckboxItem` styling to match the latest GUI
- `limestone/FlexiblePopupPanels` styling to match the latest GUI
- `limestone/FormCheckboxItem` styling to match the latest GUI
- `limestone/MediaOverlay` styling to match the latest GUI
- `limestone/RadioItem` styling to match the latest GUI
- `limestone/TabLayout` vertical to be collapsed in portrait mode
- `limestone/Tooltip` styling to match the latest GUI

### Fixed

- `limestone/Card` for `focusRing` mode
- `limestone/Card` `background` for captions
- `limestone/Icon` medium size
- `limestone/Popup` to restore focus properly when popup hides
- `limestone/QuickGuidePanels` navigation buttons position
- `limestone/Scroller` to prevent the native scrolling behavior caused by keydown events only when a popup is open
- `limestone/Scroller` to restore focus when focus is lost after scroll by voice control
- `limestone/Scroller` with `editable` prop to work properly with deployed apps
- `limestone/Scroller` with `editable` prop to recognize button if clickEvent is triggered for `Button` background 
- `limestone/TabLayout` to maintain the same scroller position when `Tabs` are collapsed or expanded
- `limestone/VideoPlayer` size of the icons from the control buttons

## [1.2.0] - 2025-07-11

### Added

- `limestone/Chip` prop `id` to manage focus properly

### Changed

- `limestone/ActionGuide` styling to match the latest GUI
- `limestone/IconItem` styling to match the latest GUI
- `limestone/ImageItem` styling to match the latest GUI
- `limestone/KeyGuide` styling to match the latest GUI
- `limestone/Slider` styling to match the latest GUI
- `limestone/Spinner` styling to match the latest GUI
- `limestone/TimePicker` styling to match the latest GUI
- `limestone/VideoPlayer` styling to match the latest GUI

### Fixed

- `limestone/Chips` to handle focus properly when `children` changes
- `limestone/FixedPopupPanels` to work with `noAnimation`
- `limestone/FlexiblePopupPanels` to work with `noAnimation`
- `limestone/InputPopup` prop `defaultValue` to be displayed when it's set
- `limestone/TooltipDecorator` to change position if wrapped component changes size
- `limestone/WizardPanels` title visibility when `prevButton` or `nextButton` are set to `false`

## [1.1.0] - 2025-06-25

### Added

- `limestone/ContextualPopup` `large` type `offset`
- `limestone/Icon` supported icon list, adding new icons
- `limestone/ImageItem` prop `wideImage` to support wide image

### Changed

- `limestone/Alert` styling to match the latest GUI
- `limestone/Button` styling to match the latest GUI
- `limestone/Button` font-size for non-latin locale
- `limestone/Dropdown` styling to match the latest GUI
- `limestone/ImageItem` styling to match the latest GUI
- `limestone/Input` styling to match the latest GUI
- `limestone/PageViews` indicator styling to match the latest GUI

### Fixed

- `limestone/Button` min-width for `iconOnly` button in large text mode
- `limestone/ImageItem` props `children` and `label` to accept node type
- `limestone/TimePicker` flickering on the hour picker when the meridiem value change

## [1.0.0] - 2025-06-13

### Added

- `limestone/Chips`, a new container component that groups and manages multiple `limestone/Chips.Chip` for improved layout and interaction

### Changed

- `limestone/Chips.Chip` styling to match the latest GUI
- `limestone/TabLayout` styling to match the latest GUI

## [1.0.0-rc.2] - 2025-06-04

### Changed

- `limestone/ContextualMenuDecorator` styling to match the latest GUI
- `limestone/FixedPopupPanels` styling to match the latest GUI

### Fixed

- `limestone/TabLayout` to focus to the last focused tab when focus enters to the tab group

## [1.0.0-rc.1] - 2025-05-29

### Added

- `limestone/Icon` supported icon list, adding new icons
- `limestone/TabLayout` prop `primaryIndex` to focus primary tab when pressing back key from other tabs or initial rendering

### Changed

- `limestone/BodyText` styling to match the latest GUI
- `limestone/DatePicker` styling to match the latest GUI
- `limestone/DayPicker` styling to match the latest GUI
- `limestone/Heading` prop `size` default value to `tiny` and styling to match the latest GUI
- `limestone/PageViews` styling to match the latest GUI
- `limestone/Panels` styling to match the latest GUI
- `limestone/Panels.Header` styling to match the latest GUI
- `limestone/PopupTabLayout` styling to match the latest GUI
- `limestone/ProgressButton` styling to match the latest GUI
- `limestone/Steps` styling to match the latest GUI
- `limestone/Switch` styling to match the latest GUI
- `limestone/SwitchItem` styling to match the latest GUI
- `limestone/WizardPanels` styling to match the latest GUI

### Fixed

- `limestone/ContextualPopupDecorator` to update popup position properly when Wrapped component updated
- `limestone/Input.InputField` to receive focus properly when navigating with directional keys
- `limestone/Input.InputField` to receive focus properly when not contained in the same SpotlightContainer

## [1.0.0-beta.1] - 2025-04-29

### Added

- `limestone/Card` prop `secondaryLabel`

### Changed

- `limestone/Button` styling to match the latest GUI
- `limestone/Checkbox` styling to match the latest GUI
- `limestone/Dropdown` styling to match the latest GUI
- `limestone/Input.InputField` styling to match the latest GUI
- `limestone/Item` styling to match the latest GUI
- `limestone/Picker` styling to match the latest GUI
- `limestone/ProgressBar` styling to match the latest GUI
- `limestone/RadioItem` styling to match the latest GUI
- `limestone/Scroller` styling to match the latest GUI
- `limestone/Tab` styling to match the latest GUI
- `limestone/VirtualList` styling to match the latest GUI
- `limestone/WizardPanels` to marquee subtitle

### Fixed

- `limestone/ContextualPopupDecorator` to focus content only after the state has been updated when popup opens
- `limestone/Scroller` with `editable` prop to not move hidden items

## [1.0.0-alpha.1] - 2025-04-04

Initial alpha release.
