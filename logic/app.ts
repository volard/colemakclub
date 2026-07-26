import { loadCustomLayoutFromStorage } from "./customLayout/customLayoutState.js";
import { loadCustomWordsFromStorage } from "./customLayout/customWordState.js";
import {
	capitalLettersAllowed,
	customInput,
	fullSentenceModeToggle,
	inputKeyboard,
	keyboard,
	layout,
	mappingStatusButton,
	mappingStatusText,
	playSoundOnClickButton,
	playSoundOnErrorButton,
	punctuationModeButton,
	requireBackspaceCorrectionToggle,
	showCheatsheetButton,
	timeLimitModeButton,
	wordLimitModeButton,
	wordLimitModeInput,
	wordScrollingModeButton,
} from "./dom/elements.js";
import { customLayout } from "./dom/keyboardDivs.js";
import { startGameClock } from "./session/gameClock.js";
import { reset } from "./session/gameSession.js";
import { state } from "./session/state.js";
import { createTestSets } from "./session/trainer.js";
import { startTypingInput } from "./session/typingInput.js";
import { startGlobalEvents } from "./ui/globalEvents.js";
import {
	updateCheatsheetStyling,
	updateCheatsheetVisibility,
	updateLayoutUI,
} from "./ui/keyboardDisplay.js";
import { switchLevel } from "./ui/layoutSelection.js";
import {
	openMenu,
	toggleFullSentenceModeUI,
	toggleTimeLimitModeUI,
	toggleWordScrollingModeUI,
} from "./ui/preferences.js";

start();
init();

// this is the true init, which is only called once. Init will have to be renamed
// Call to initialize
function start() {
	//qs('.cheatsheet').innerHTML = keyboardDivs;
	inputKeyboard.innerHTML = customLayout;
	loadCustomLayoutFromStorage();
	loadCustomWordsFromStorage();
	// state.scoreMax = wordLimitModeInput.value;
	customInput.style.display = "flex";

	if (!state.wordScrollingMode) {
		toggleWordScrollingModeUI();
	}

	if (state.fullSentenceModeEnabled) {
		toggleFullSentenceModeUI();
	}

	if (state.timeLimitMode) {
		toggleTimeLimitModeUI();
	}

	// if true, user keyboard input will be mapped to the chosen layout. No mapping otherwise
	if (localStorage.getItem("keyRemapping") === "true") {
		mappingStatusButton.checked = true;
		mappingStatusText.innerText = "on";
	}

	layout.value = state.currentLayout;
	keyboard.value = state.currentKeyboard;
	capitalLettersAllowed.checked = !state.onlyLower;
	punctuationModeButton.checked = Boolean(state.punctuation);
	requireBackspaceCorrectionToggle.checked = state.requireBackspaceCorrection;
	fullSentenceModeToggle.checked = state.fullSentenceModeEnabled;
	wordScrollingModeButton.checked = state.wordScrollingMode;
	timeLimitModeButton.checked = state.timeLimitMode;
	wordLimitModeButton.checked = !state.timeLimitMode;
	wordLimitModeInput.value = String(state.scoreMax);
	showCheatsheetButton.checked = state.showCheatsheet;
	playSoundOnClickButton.checked = state.playSoundOnClick;
	playSoundOnErrorButton.checked = state.playSoundOnError;

	if (localStorage.getItem("preferenceMenu")) {
		openMenu();
	}

	updateCheatsheetVisibility();

	startGlobalEvents();
	startGameClock();
	startTypingInput();

	switchLevel(state.currentLevel);

	updateLayoutUI();
}

// some of the stuff in this function should probably be put into reset and we should examine when reset is called
// the rest should be in start(), which works like an actual init function should
// RENAME AND REFACTOR THIS PLEASE
export function init() {
	createTestSets();
	reset();
	updateCheatsheetStyling(state.currentLevel);
}
