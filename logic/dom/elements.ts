import { qs } from "./dom.js";

// the string of text that shows the words for the user to type
export var promptElement = qs<HTMLElement>(".prompt"),
	//
	scoreText = qs<HTMLElement>("#scoreText"),
	//
	timeText = qs<HTMLElement>("#timeText"),
	//
	resetButton = qs<HTMLElement>("#resetButton"),
	//
	accuracyText = qs<HTMLElement>("#accuracyText"),
	//
	wpmText = qs<HTMLElement>("#wpmText"),
	//
	testResults = qs<HTMLElement>("#testResults"),
	//
	input = qs<HTMLInputElement>("#userInput"),
	// the main typing area
	inputKeyboard = qs<HTMLElement>("#inputKeyboard"),
	// keyboard layout customization ui
	inputShiftKeyboard = qs<HTMLElement>("#inputShiftKeyboard");

// custom layout editor
export var customInput = qs<HTMLElement>(".customInput"),
	saveButton = qs<HTMLElement>(".saveButton"),
	discardButton = qs<HTMLElement>(".discardButton"),
	importLayoutButton = qs<HTMLElement>(".importLayoutButton"),
	exportLayoutButton = qs<HTMLElement>(".exportLayoutButton"),
	importLayoutInput = qs<HTMLInputElement>(".importLayoutInput"),
	importWordsButton = qs<HTMLElement>(".importWordsButton"),
	exportWordsButton = qs<HTMLElement>(".exportWordsButton"),
	importWordsInput = qs<HTMLInputElement>(".importWordsInput"),
	openUIButton = qs<HTMLElement>(".openUIButton"),
	customUIKeyInput = qs<HTMLInputElement>("#customUIKeyInput");

// layout controls
export var buttons = qs<HTMLElement>("nav").children,
	select = qs<HTMLSelectElement>("select"),
	layout = qs<HTMLSelectElement>("#layout"),
	keyboard = qs<HTMLSelectElement>("#keyboard"),
	mappingStatusButton = qs<HTMLInputElement>("#mappingToggle label input"),
	mappingStatusText = qs<HTMLElement>("#mappingToggle h6 span");

// preference menu
export var preferenceButton = qs<HTMLElement>(".preferenceButton"),
	preferenceMenu = qs<HTMLElement>(".preferenceMenu"),
	closePreferenceButton = qs<HTMLElement>(".closePreferenceButton"),
	capitalLettersAllowed = qs<HTMLInputElement>(".capitalLettersAllowed"),
	fullSentenceModeToggle = qs<HTMLInputElement>(".fullSentenceMode"),
	fullSentenceModeLevelButton = qs<HTMLElement>(".lvl8"),
	requireBackspaceCorrectionToggle = qs<HTMLInputElement>(
		".requireBackspaceCorrectionToggle",
	),
	wordLimitModeButton = qs<HTMLInputElement>(".wordLimitModeButton"),
	wordLimitModeInput = qs<HTMLInputElement>(".wordLimitModeInput"),
	timeLimitModeButton = qs<HTMLInputElement>(".timeLimitModeButton"),
	timeLimitModeInput = qs<HTMLInputElement>(".timeLimitModeInput"),
	wordScrollingModeButton = qs<HTMLInputElement>(".wordScrollingModeButton"),
	punctuationModeButton = qs<HTMLInputElement>(".punctuationModeButton"),
	showCheatsheetButton = qs<HTMLInputElement>(".showCheatsheetButton"),
	keyboardDisplayToggle = qs<HTMLElement>(".keyboardDisplayToggle"),
	playSoundOnClickButton = qs<HTMLInputElement>(".playSoundOnClick"),
	playSoundOnErrorButton = qs<HTMLInputElement>(".playSoundOnError");
