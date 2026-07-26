start();
init();

// this is the true init, which is only called once. Init will have to be renamed
// Call to initialize
function start() {
	//qs('.cheatsheet').innerHTML = keyboardDivs;
	inputKeyboard.innerHTML = customLayout;
	// state.scoreMax = wordLimitModeInput.value;
	customInput.style.display = 'flex';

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
	if (localStorage.getItem('keyRemapping') === 'true') {
		mappingStatusButton.checked = true;
		mappingStatusText.innerText = 'on';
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

	if (localStorage.getItem('preferenceMenu')) {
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
function init() {
	createTestSets();
	reset();
	updateCheatsheetStyling(state.currentLevel);
}
