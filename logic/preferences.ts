// preference menu dom elements
var preferenceButton 		= qs<HTMLElement>('.preferenceButton'),
preferenceMenu 				= qs<HTMLElement>('.preferenceMenu'),
closePreferenceButton 		= qs<HTMLElement>('.closePreferenceButton'),
capitalLettersAllowed 		= qs<HTMLInputElement>('.capitalLettersAllowed'),
fullSentenceModeToggle		= qs<HTMLInputElement>('.fullSentenceMode'),
fullSentenceModeLevelButton	= qs<HTMLElement>('.lvl8'),
requireBackspaceCorrectionToggle = qs<HTMLInputElement>('.requireBackspaceCorrectionToggle'),
wordLimitModeButton			= qs<HTMLInputElement>('.wordLimitModeButton'),
wordLimitModeInput			= qs<HTMLInputElement>('.wordLimitModeInput'),
timeLimitModeButton			= qs<HTMLInputElement>('.timeLimitModeButton'),
timeLimitModeInput			= qs<HTMLInputElement>('.timeLimitModeInput'),
wordScrollingModeButton		= qs<HTMLInputElement>('.wordScrollingModeButton'),
punctuationModeButton       = qs<HTMLInputElement>('.punctuationModeButton'),
showCheatsheetButton		= qs<HTMLInputElement>('.showCheatsheetButton'),
keyboardDisplayToggle		= qs<HTMLElement>('.keyboardDisplayToggle'),
playSoundOnClickButton      = qs<HTMLInputElement>('.playSoundOnClick'),
playSoundOnErrorButton      = qs<HTMLInputElement>('.playSoundOnError');

function openMenu() {
	preferenceMenu.style.right = '0';
	localStorage.setItem('preferenceMenu', 'open');
}

function closeMenu() {
	preferenceMenu.style.right = '-37vh';
	localStorage.removeItem('preferenceMenu');
}

// close preference menu on escape key. While we're at it, also close custom
// ui menu
document.addEventListener('keydown', (e)=> {
	if(e.keyCode == 27) {
		closeMenu();

		// close custom ui menu
		if(customInput.style.transform != 'scaleX(0)'){
			customInput.style.transform = 'scaleX(0)';
			// remove active class from current key
			clearSelectedInput();
			init();
		}
	}
});

// listener for preference menu button
preferenceButton.addEventListener('click', ()=> {
	openMenu();
});

// listener for preference menu close button
closePreferenceButton.addEventListener('click', ()=> {
	closeMenu();
});

// capital letters allowed
capitalLettersAllowed.addEventListener('click', ()=> {
	state.onlyLower = !state.onlyLower;
	writeBooleanSetting("onlyLower", state.onlyLower);
	reset();
});

requireBackspaceCorrectionToggle.addEventListener('click', ()=> {
	state.requireBackspaceCorrection = !state.requireBackspaceCorrection;
	writeBooleanSetting("requireBackspaceCorrection", state.requireBackspaceCorrection);
	reset();
});

// full sentence mode
function toggleFullSentenceModeUI() {
	fullSentenceModeLevelButton.classList.toggle('visible');
}

fullSentenceModeToggle.addEventListener('click', ()=> {
	state.fullSentenceModeEnabled = !state.fullSentenceModeEnabled;
	writeBooleanSetting('fullSentenceModeEnabled', state.fullSentenceModeEnabled);
	toggleFullSentenceModeUI();
	if (state.fullSentenceModeEnabled) {
		switchLevel(8);
	} else {
		switchLevel(1);
	}
	reset();
});

// Toggle display of time limit mode input field
function toggleTimeLimitModeUI() {
	let timeLimitSeconds = inputNumber(timeLimitModeInput);
	state.seconds = timeLimitSeconds%60;
	state.minutes = Math.floor(timeLimitSeconds/60);
	scoreText.style.display = 'none';

	// make the word list long enough so that no human typer can reach the end
	state.scoreMax = timeLimitSeconds*4;

	// toggle value of word limit mode button
	wordLimitModeButton.checked = !wordLimitModeButton.checked;

	// toggle display of input fields
	timeLimitModeInput.classList.toggle('noDisplay');
	wordLimitModeInput.classList.toggle('noDisplay');
}

// time limit mode button; if this is checked, uncheck button for word limit and vice versa
timeLimitModeButton.addEventListener('click', ()=> {
	if(state.timeLimitMode == true) {
		timeLimitModeButton.checked = true;
	} else {
			// change mode logic here
			state.timeLimitMode = true;
			toggleTimeLimitModeUI();
			writeBooleanSetting('timeLimitMode', state.timeLimitMode);
		reset();
	}
});

// time limit mode field
timeLimitModeInput.addEventListener('change', ()=> {
	let wholeSecond = Math.floor(inputNumber(timeLimitModeInput));

	state.scoreMax = wholeSecond*10;

	if(wholeSecond < 1  || wholeSecond > 10000) {
		wholeSecond = 60
	}

	// set the dom element to a whole number (in case the user puts in a decimal)
	timeLimitModeInput.value = String(wholeSecond);

	state.seconds = wholeSecond%60;
	state.minutes = Math.floor(wholeSecond/60);


	state.gameOn = false;
	resetTimeText();
});

// word Limit mode butto; if this is checked, uncheck button for time limit and vice versa
// Toggle display of word limit mode input field
wordLimitModeButton.addEventListener('click', ()=> {
	if(state.timeLimitMode == false) {
		wordLimitModeButton.checked = true;
	} else {
		// change mode logic here
		state.timeLimitMode = false;
		state.seconds = 0;
		state.minutes = 0;
		scoreText.style.display = 'flex';

			// set score max back to the chosen value
			state.scoreMax = inputNumber(wordLimitModeInput);

		// toggle value of time limit mode button
		timeLimitModeButton.checked = !timeLimitModeButton.checked;

		// toggle display of input fields
		timeLimitModeInput.classList.toggle('noDisplay');
		wordLimitModeInput.classList.toggle('noDisplay');

			writeBooleanSetting('timeLimitMode', state.timeLimitMode);

		reset();
	}
});

// word Limit input field
wordLimitModeInput.addEventListener('change', ()=> {
	let wordLimit = inputNumber(wordLimitModeInput);
	if(wordLimit > 10 && wordLimit <= 500){
		wordLimit = Math.ceil(wordLimit / 10) * 10;
		wordLimitModeInput.value = String(wordLimit);
		state.scoreMax = wordLimit;
	}else if (wordLimit > 500){
		state.scoreMax = 500;
		wordLimitModeInput.value = '500';
	}else {
		state.scoreMax = 10;
		wordLimitModeInput.value = '10';
	}

	localStorage.setItem('scoreMax', String(state.scoreMax));

	reset();
});

// word scrolling mode
function toggleWordScrollingModeUI() {
	promptElement.classList.toggle('paragraph');
	// remove fade from parent
	qs('#fadeElement').classList.toggle('fade');
}

wordScrollingModeButton.addEventListener('click', ()=> {
	state.wordScrollingMode = !state.wordScrollingMode;
	writeBooleanSetting('wordScrollingMode', state.wordScrollingMode);
	toggleWordScrollingModeUI();
	reset();
});

// punctuation mode
punctuationModeButton.addEventListener('click', ()=> {
	console.log('punctuation mode toggled');
	// if turning punctuation mode on
	if(state.punctuation == "") {
		state.punctuation = "'.-";
	}else { // if turning punctuation mode off
		state.punctuation = "";
	}

	localStorage.setItem('punctuation', state.punctuation);

	createTestSets();
	updateCheatsheetStyling(state.currentLevel);
	reset();
});

// show cheatsheet toggle
showCheatsheetButton.addEventListener('click', ()=> {
	state.showCheatsheet = !state.showCheatsheet;
	writeBooleanSetting('showCheatsheet', state.showCheatsheet);
	updateCheatsheetVisibility();
});

keyboardDisplayToggle.addEventListener('click', ()=> {
	state.showCheatsheet = !state.showCheatsheet;
	writeBooleanSetting('showCheatsheet', state.showCheatsheet);
	updateCheatsheetVisibility();
	input.focus();
});

// play sound on click toggle
playSoundOnClickButton.addEventListener('click', ()=> {
	state.playSoundOnClick = !state.playSoundOnClick;
	writeBooleanSetting('playSoundOnClick', state.playSoundOnClick);
});

// play sound on error toggle
playSoundOnErrorButton.addEventListener('click', ()=> {
	state.playSoundOnError = !state.playSoundOnError;
	writeBooleanSetting('playSoundOnError', state.playSoundOnError);
});
