/*_____________dom elements_________*/

// the string of text that shows the words for the user to type
var promptElement 		= qs<HTMLElement>('.prompt'),
//
scoreText 		= qs<HTMLElement>('#scoreText'),
//
timeText 		= qs<HTMLElement>('#timeText'),
//
resetButton 	= qs<HTMLElement>('#resetButton'),
//
accuracyText 	= qs<HTMLElement>('#accuracyText'),
//
wpmText 		= qs<HTMLElement>('#wpmText'),
//
testResults 	= qs<HTMLElement>('#testResults'),
//
input 			= qs<HTMLInputElement>('#userInput'),
// the main typing area
inputKeyboard 	= qs<HTMLElement>('#inputKeyboard'),
// keyboard layout customization ui
inputShiftKeyboard = qs<HTMLElement>('#inputShiftKeyboard');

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


// general click listener
document.addEventListener('click', function (e) {
	let target = e.target as Element;

	// close preference menu if click is anywhere other than the preference menu
	let k = target.closest('.preferenceMenu');
	if(!k){
		k = target.closest('.preferenceButton');
	}
	if(!k) {
		closeMenu();
	}
}, false);

// updates all styling for the cheatsheet by first resetting all keys,
// then styling those in active levels. takes the current level (int) as a parameter
// resetButton listener
resetButton.addEventListener('click', ()=> {
	console.log('reset button called');
	reset();
});


// fixes a small bug in mozilla
document.addEventListener('keyup', (e)=> {
	e.preventDefault();
	//console.log('prevented');
});
