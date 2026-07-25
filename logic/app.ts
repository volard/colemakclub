/*_____________dom elements_________*/

function qs<T extends Element = HTMLElement>(selector: string): T {
	let element = document.querySelector<T>(selector);
	if(!element) {
		throw new Error(`Missing required element: ${selector}`);
	}
	return element;
}

function qsa<T extends Element = HTMLElement>(selector: string): T[] {
	return Array.from(document.querySelectorAll<T>(selector));
}

function inputNumber(element: HTMLInputElement): number {
	return Number(element.value);
}

function styleElement(element: Element): HTMLElement {
	return element as HTMLElement;
}

type KeyboardType = 'ansi' | 'iso' | 'ortho';
type CustomKeyboardState = Record<string, unknown>;
type CustomLevelsState = Record<string, string>;

interface AppState {
	promptOffset: number;
	score: number;
	scoreMax: number;
	seconds: number;
	minutes: number;
	gameOn: boolean;
	correct: number;
	errors: number;
	currentLevel: number;
	correctAnswer: string;
	letterIndex: number;
	onlyLower: boolean;
	answerString: string;
	currentLayout: string;
	currentKeyboard: KeyboardType;
	keyboardMap: LayoutMap;
	letterDictionary: LevelDictionary;
	shiftDown: boolean;
	fullSentenceMode: boolean;
	fullSentenceModeEnabled: boolean;
	requireBackspaceCorrection: boolean;
	timeLimitMode: boolean;
	wordScrollingMode: boolean;
	showCheatsheet: boolean;
	playSoundOnClick: boolean;
	playSoundOnError: boolean;
	deleteFirstLine: boolean;
	deleteLatestWord: boolean;
	sentenceStartIndex: number;
	sentenceEndIndex: number;
	lineLength: number;
	lineIndex: number;
	wordIndex: number;
	idCount: number;
	answerWordArray: string[];
	answerLetterArray: string[];
	punctuation: string;
	requiredLetters: string[];
	initialCustomKeyboardState: CustomKeyboardState;
	initialCustomLevelsState: CustomLevelsState;
}

function readBooleanSetting(key: string, defaultValue: boolean): boolean {
	let value = localStorage.getItem(key);
	return value === null ? defaultValue : value === 'true';
}

function writeBooleanSetting(key: string, value: boolean): void {
	localStorage.setItem(key, String(value));
}

function readNumberSetting(key: string, defaultValue: number): number {
	let value = Number(localStorage.getItem(key));
	return Number.isFinite(value) && value > 0 ? value : defaultValue;
}

function readLayoutSetting(): string {
	let value = localStorage.getItem('currentLayout') || 'colemak';
	return parseLayoutName(value);
}

function parseLayoutName(value: string): string {
	return layoutMaps[value] ? value : 'colemak';
}

function readKeyboardSetting(): KeyboardType {
	let value = localStorage.getItem('currentKeyboard');
	return parseKeyboardType(value);
}

function parseKeyboardType(value: string | null): KeyboardType {
	return value == 'iso' || value == 'ortho' || value == 'ansi' ? value : 'ansi';
}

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
inputShiftKeyboard = qs<HTMLElement>('#inputShiftKeyboard'),
// the dom element representing the shift keys in customization ui
customInput 	= qs<HTMLElement>('.customInput'),
//
buttons 		= qs<HTMLElement>('nav').children,
// layout select menu
select 			= qs<HTMLSelectElement>('select'),
layout 			= qs<HTMLSelectElement>('#layout'),
keyboard 		= qs<HTMLSelectElement>('#keyboard'),
//
mappingStatusButton = qs<HTMLInputElement>('#mappingToggle label input'),
//
mappingStatusText = qs<HTMLElement>('#mappingToggle h6 span'),
// save button on the custom layout ui
saveButton 		 = qs<HTMLElement>('.saveButton'),
// discard button on the custom layout ui
discardButton 		 = qs<HTMLElement>('.discardButton'),
// open button for the custom layout ui
openUIButton 		 = qs<HTMLElement>('.openUIButton'),
// hide/show button for the keyboard display
keyboardDisplayToggle = qs<HTMLElement>('.keyboardDisplayToggle'),
// custom ui input field for custom keys
customUIKeyInput = qs<HTMLInputElement>('#customUIKeyInput');

function createInitialState(): AppState {
	let currentLayout = readLayoutSetting();
	return {
		promptOffset: 0,
		score: 0,
		scoreMax: readNumberSetting('scoreMax', 50),
		seconds: 0,
		minutes: 0,
		gameOn: false,
		correct: 0,
		errors: 0,
		currentLevel: readNumberSetting('currentLevel', 1),
		correctAnswer: '',
		letterIndex: 0,
		onlyLower: readBooleanSetting('onlyLower', true),
		answerString: '',
		currentLayout,
		currentKeyboard: readKeyboardSetting(),
		keyboardMap: layoutMaps[currentLayout],
		letterDictionary: levelDictionaries[currentLayout],
		shiftDown: false,
		fullSentenceMode: false,
		fullSentenceModeEnabled: readBooleanSetting('fullSentenceModeEnabled', false),
		requireBackspaceCorrection: readBooleanSetting('requireBackspaceCorrection', true),
		timeLimitMode: readBooleanSetting('timeLimitMode', false),
		wordScrollingMode: readBooleanSetting('wordScrollingMode', true),
		showCheatsheet: readBooleanSetting('showCheatsheet', true),
		playSoundOnClick: readBooleanSetting('playSoundOnClick', false),
		playSoundOnError: readBooleanSetting('playSoundOnError', false),
		deleteFirstLine: false,
		deleteLatestWord: false,
		sentenceStartIndex: -1,
		sentenceEndIndex: 0,
		lineLength: 23,
		lineIndex: 0,
		wordIndex: 0,
		idCount: 0,
		answerWordArray: [],
		answerLetterArray: [],
		punctuation: localStorage.getItem('punctuation') || '',
		requiredLetters: [],
		initialCustomKeyboardState: {},
		initialCustomLevelsState: {},
	};
}

var state = createInitialState();
var specialKeyCodes: number[] = [8, 9, 13, 16, 17, 18, 19, 20, 27, 30, 32, 33, 34, 35, 36, 37, 38, 39, 40, 44, 45, 46, 91, 92, 93, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 144, 145, 224, 225]; // list of all keycodes for keys we typically want to ignore
var specialKeyNames: string[] = ['Break', 'CapsLock', 'Delete', 'End', 'GroupNext', 'Home', 'Insert', 'PageDown', 'PageUp', 'Pause', 'PauseBreak', 'PrintScreen', 'Process', 'ScrollLock'];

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
playSoundOnClickButton      = qs<HTMLInputElement>('.playSoundOnClick'),
playSoundOnErrorButton      = qs<HTMLInputElement>('.playSoundOnError');

function isSpecialKey(e) {
	return specialKeyCodes.includes(e.keyCode) || specialKeyNames.includes(e.key) || /^F\d+$/.test(e.key);
}

function updateCheatsheetVisibility() {
	if(state.showCheatsheet){
		qs('.cheatsheet').classList.remove('noDisplay');
		keyboardDisplayToggle.innerText = 'Hide Keyboard';
		keyboardDisplayToggle.setAttribute('aria-pressed', 'true');
	}else{
		qs('.cheatsheet').classList.add('noDisplay');
		keyboardDisplayToggle.innerText = 'Show Keyboard';
		keyboardDisplayToggle.setAttribute('aria-pressed', 'false');
	}
	showCheatsheetButton.checked = state.showCheatsheet;
}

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


/*________________Timers and Listeners___________________*/

// makes the clock tic
setInterval(()=> {
	if(state.gameOn) {
		if(!state.timeLimitMode){
			state.seconds++;
			if(state.seconds >= 60) {
				state.seconds = 0;
				state.minutes++;
			}
		} else {
			// clock counting down
			state.seconds--;
			if(state.seconds <= 0 && state.minutes <=0){
				endGame();
			}
			if(state.seconds < 0) {
				state.seconds = 59;
				state.minutes--;
			}
		}
		resetTimeText();
	}
}, 1000);

// starts the timer when there is any change to the input field
input.addEventListener('keydown', (e)=> {
	state.gameOn = true;
});


/*___________________________________________________________*/
/*____________________preference menu________________________*/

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

/*______________________preference menu______________________*/
/*___________________________________________________________*/

/*___________________________________________________________*/
/*___________________________sound___________________________*/

const errorSound = new Audio("sound/error.wav");

const clickSounds = [
    {
      sounds: [
        new Audio("sound/click1.wav"),
        new Audio("sound/click1.wav"),
      ],
      counter: 0,
    },
    {
      sounds: [
        new Audio("sound/click2.wav"),
		new Audio("sound/click2.wav"),
      ],
      counter: 0,
    },
    {
      sounds: [
        new Audio("sound/click3.wav"),
        new Audio("sound/click3.wav"),
      ],
      counter: 0,
    },
    {
      sounds: [
        new Audio("sound/click4.wav"),
		new Audio("sound/click4.wav"),
      ],
      counter: 0,
    },
    {
      sounds: [
        new Audio("sound/click5.wav"),
        new Audio("sound/click5.wav"),
      ],
      counter: 0,
    },
    {
      sounds: [
        new Audio("sound/click6.wav"),
		new Audio("sound/click6.wav"),
      ],
      counter: 0,
    },
];

function playClickSound() {
  if (!state.playSoundOnClick) return;

  const rand = Math.floor(Math.random() * 6);
  const randomSound = clickSounds[rand];

  // the duplicated sounds are used to prevent the sound from cutting off
  randomSound.counter++;
  if (randomSound.counter === 2) randomSound.counter = 0;

  randomSound.sounds[randomSound.counter].currentTime = 0;
  randomSound.sounds[randomSound.counter].play();
}

function playErrorSound() {
  if (!state.playSoundOnError) return;
  errorSound.currentTime = 0;
  errorSound.play();
}

/*___________________________sound___________________________*/
/*___________________________________________________________*/

/*___________________________________________________________*/
/*______________listeners for custom ui input________________*/

function updateLayoutUI() {
	switch (state.currentKeyboard) {
		case 'ansi':
			qs('.cheatsheet').innerHTML = ansiDivs;
			layoutMaps.colemakdh.KeyZ = 'x';
			layoutMaps.colemakdh.KeyX = 'c';
			layoutMaps.colemakdh.KeyC = 'd';
			layoutMaps.colemakdh.KeyV = 'v';
			layoutMaps.colemakdh.KeyB = 'z';

			layoutMaps.tarmakdh.KeyZ = 'x';
			layoutMaps.tarmakdh.KeyX = 'c';
			layoutMaps.tarmakdh.KeyC = 'd';
			layoutMaps.tarmakdh.KeyV = 'v';
			layoutMaps.tarmakdh.KeyB = 'z';
			levelDictionaries.tarmakdh.lvl1 = 'qwagv';
			levelDictionaries.tarmakdh.lvl3 = 'ftbzxc';

			layoutMaps.canary.KeyZ = 'j';
			layoutMaps.canary.KeyX = 'v';
			layoutMaps.canary.KeyC = 'd';
			layoutMaps.canary.KeyV = 'g';
			layoutMaps.canary.KeyB = 'q';
			layoutMaps.canary.KeyN = 'm';
			layoutMaps.canary.KeyG = 'b';
			layoutMaps.canary.KeyH = 'f';
			layoutMaps.canary.KeyT = 'k';
			layoutMaps.canary.KeyU = 'x';
			break;
		case 'iso':
			qs('.cheatsheet').innerHTML = isoDivs;
			layoutMaps.colemakdh.IntlBackslash = 'z';
			layoutMaps.colemakdh.KeyZ = 'x';
			layoutMaps.colemakdh.KeyX = 'c';
			layoutMaps.colemakdh.KeyC = 'd';
			layoutMaps.colemakdh.KeyV = 'v';
			delete layoutMaps.colemakdh.KeyB;

			layoutMaps.tarmakdh.IntlBackslash = 'z';
			layoutMaps.tarmakdh.KeyZ = 'x';
			layoutMaps.tarmakdh.KeyX = 'c';
			layoutMaps.tarmakdh.KeyC = 'd';
			layoutMaps.tarmakdh.KeyV = 'v';
			delete layoutMaps.tarmakdh.KeyB;
			levelDictionaries.tarmakdh.lvl1 = 'qwagv';
			levelDictionaries.tarmakdh.lvl3 = 'ftbzxc';

			layoutMaps.canary.IntlBackslash = 'q';
			layoutMaps.canary.KeyZ = 'j';
			layoutMaps.canary.KeyX = 'v';
			layoutMaps.canary.KeyC = 'd';
			layoutMaps.canary.KeyV = 'g';
			delete layoutMaps.canary.KeyB;
			layoutMaps.canary.KeyN = 'm';
			layoutMaps.canary.KeyG = 'b';
			layoutMaps.canary.KeyH = 'f';
			layoutMaps.canary.KeyT = 'k';
			layoutMaps.canary.KeyU = 'x';
			break;
		case 'ortho':
			qs('.cheatsheet').innerHTML = orthoDivs;
			layoutMaps.colemakdh.KeyZ = 'z';
			layoutMaps.colemakdh.KeyX = 'x';
			layoutMaps.colemakdh.KeyC = 'c';
			layoutMaps.colemakdh.KeyV = 'd';
			layoutMaps.colemakdh.KeyB = 'v';

			layoutMaps.tarmakdh.KeyZ = 'z';
			layoutMaps.tarmakdh.KeyX = 'x';
			layoutMaps.tarmakdh.KeyC = 'c';
			layoutMaps.tarmakdh.KeyV = 'd';
			layoutMaps.tarmakdh.KeyB = 'v';
			levelDictionaries.tarmakdh.lvl1 = 'qwagzxc';
			levelDictionaries.tarmakdh.lvl3 = 'ftbv';

			layoutMaps.canary.KeyZ = 'q';
			layoutMaps.canary.KeyX = 'j';
			layoutMaps.canary.KeyC = 'v';
			layoutMaps.canary.KeyV = 'd';
			layoutMaps.canary.KeyB = 'k';
			layoutMaps.canary.KeyN = 'x';
			layoutMaps.canary.KeyG = 'g';
			layoutMaps.canary.KeyH = 'm';
			layoutMaps.canary.KeyT = 'b';
			layoutMaps.canary.KeyU = 'f';
			break;
	}

	// if custom input is selected, show the ui for custom keyboards
	if(state.currentLayout == 'custom') {
		openUIButton.style.display = 'block';
		startCustomKeyboardEditing();
	}else {
		customInput.style.transform = 'scaleX(0)';
		openUIButton.style.display = 'none';
	}

	// level labels
	for (let i = 1; i <= 6; i++) {
		if(state.currentLayout == 'tarmak' || state.currentLayout == 'tarmakdh') {
			qs('.lvl'+i).innerHTML = 'Step '+(i-1);
		} else {
			qs('.lvl'+i).innerHTML = 'Level '+i;
		}
	}

	// change keyboard map and key dictionary
	state.keyboardMap = layoutMaps[state.currentLayout];
	console.log(state.currentLayout);
	console.log(state.currentKeyboard);
	state.letterDictionary = levelDictionaries[state.currentLayout];

	if(state.currentLayout == 'custom'){
		customUIKeyInput.focus();
	}

}

// listens for layout change
layout.addEventListener('change', (e)=> {
	state.currentLayout = parseLayoutName(layout.value);
	localStorage.setItem('currentLayout', state.currentLayout);
	updateLayoutUI();
	// reset everything
	init();
});

// listens for keyboard change
keyboard.addEventListener('change', (e)=> {
	state.currentKeyboard = parseKeyboardType(keyboard.value);
	localStorage.setItem('currentKeyboard', state.currentKeyboard);
	updateLayoutUI();
	// reset everything
	init();
});

// listener for custom layout ui open button
openUIButton.addEventListener('click', ()=> {
	startCustomKeyboardEditing();
});

// called whenever a user opens the custom editor. Sets correct displays and saves an initial state
// of the keyboard to refer back to if the user wants to discard changes
function startCustomKeyboardEditing() {
	state.initialCustomKeyboardState = Object.assign({}, layoutMaps['custom']);
	state.initialCustomLevelsState = Object.assign({}, levelDictionaries['custom']);
	// customInput.style.display = 'flex';
	customInput.style.transform = 'scaleX(1)';
	let k = qs('.defaultSelectedKey');
	selectInputKey(k);
}

// selects an input key on the custom keyboard and applies the correct styling
function selectInputKey(k){
	// clear previous styling
	clearSelectedInput();

	k.classList.add('selectedInputKey');
	if(k.children[0].innerHTML == '') {
		k.children[0].innerHTML = '_';
	}
	k.children[0].classList.add('pulse');
	customUIKeyInput.focus();
}

// listener for the custom layout ui 'done' button
saveButton.addEventListener('click', ()=> {
	customInput.style.transform = 'scaleX(0)';
	// remove active class from current key
	clearSelectedInput();
	init();
});

// listener for the custom layout ui 'done' button
discardButton.addEventListener('click', ()=> {
	customInput.style.transform = 'scaleX(0)';
	// remove active class from current key
	clearSelectedInput();


	// load the old layout to revert changes, aka discard changes
	loadCustomLayout(state.initialCustomKeyboardState);
	loadCustomLevels(state.initialCustomLevelsState);

	console.log(levelDictionaries.custom);

	init();
});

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


	// add key listeners for each of the keys the custom input ui
	// When clicked, a key becomes 'selectedInputKey' and all others lose
	// this class.
	k = target.closest('.cKey');
	if (k) {
		// change focus to the customUIKeyInput field
		customUIKeyInput.focus();

		// remove 'selectedInputKey' from any keys previously clicked
		clearSelectedInput();

		k.classList.add('selectedInputKey');
		if(k.children[0].innerHTML == '') {
			k.children[0].innerHTML = '_';
		}
		k.children[0].classList.add('pulse');
	}

	k = target.closest('.customUILevelButton');



	// listener for customUILevelButtons
	if (k) {
		// remove styling from other buttons
		let currentSelectedLevel = qs('.currentCustomUILevel');
		if(currentSelectedLevel){
			currentSelectedLevel.classList.remove('currentCustomUILevel');;
		}

		// add styling to selected button
		customUIKeyInput.focus();
		k.classList.add('currentCustomUILevel');
		// set new dom element
		currentSelectedLevel = qs('.currentCustomUILevel');

			// remove styling from all keys that don't correspond with selected level button
			// add styling to keys that correspond with selected level button
			let allCKeys = qsa('.cKey');
			for(let n of allCKeys) {
				if(n.children[0].innerHTML != '' &&
				levelDictionaries['custom'][currentSelectedLevel.innerHTML].includes(n.children[0].innerHTML)) {
					n.classList.add('active');
			} else {
				n.classList.remove('active');
			}
		}

	}

}, false);


// listener for custom input field. Updates on any input, clearing the current selected
// input key, and setting the new value
customUIKeyInput.addEventListener('keydown', (e)=> {
	let k = qs('.selectedInputKey');

	// if there was already a value for this key, remove it from all levels
	if(k.children[0].innerHTML != '_') {
		removeKeyFromLevels(k);
	}


	// if key entered is not shift, control, space, caps, enter, backspace, escape,
	// or delete, left or right arrows, update dom element and key mapping value
	if(!isSpecialKey(e) && e.keyCode != 46) {
		let currentUILev = qs('.currentCustomUILevel').innerHTML;
		k.children[0].innerHTML = e.key;

		// // if we are not already on shift layer, add to dom element shift layer
		// if(!state.shiftDown) {
		// 	// qs('#shift' + k.id).children[0].innerHTML = e.key.toUpperCase();
		// }
		k.classList.add('active');


		// new keyMapping Data
		if(k.id){
			let keyCode = k.id.toString().replace('custom','');
			keyCode = keyCode.toString().replace('shift','');
			if(!state.shiftDown) {
				layoutMaps.custom[keyCode] = e.key;
			}

			layoutMaps.custom.shiftLayer[keyCode] = e.key.toUpperCase();
		}

		//new levels data
		levelDictionaries['custom'][currentUILev]+= e.key;
		levelDictionaries['custom']['lvl7']+= e.key;
		//console.log('new key ' + currentUILev + e.key);

		// associate the key element with the current selected level

		// this updates the main keyboard in real time. Could be ommited if performance needs a boost
		updateCheatsheetStyling(state.currentLevel);

		// switch to next input key
		switchSelectedInputKey('right');
	}else if(e.keyCode == 8 || e.keyCode == 46 ) {
		// switchSelectedInputKey('left');
		// if backspace, remove letter from the ui element and the keyboard map
		k.children[0].innerHTML = '_';
		k.classList.remove('active');
		layoutMaps.custom.shiftLayer[k.id] = " ";

		// remove deleted letter from keymapping and levels
		if(k.id){
			//console.log('key added to mapping ' + e.key);
			layoutMaps.custom[k.id] = ' ';
			removeKeyFromLevels(k);
		}
	}else if(e.keyCode == 37) {
		switchSelectedInputKey('left');
	}else if(e.keyCode == 39) {
		console.log('right');
		switchSelectedInputKey('right');
	}else if(e.keyCode == 38) {
		console.log('up');
		switchSelectedInputKey('up');
	}else if(e.keyCode == 40) {
		console.log('down');
		switchSelectedInputKey('down');
	}

	// clear input field
	customUIKeyInput.value = '';
});

// given a key object, k, remove a value of the letter on k from all levels
function removeKeyFromLevels(k) {
	let lvls = Object.keys(levelDictionaries['custom']);
	for(let lvl of lvls) {
		let keyCode = k.id.toString().replace('custom','');
		//console.log(levelDictionaries.custom.lvl[keyCode]);
		// replace any instances of letter previously found on key
		levelDictionaries['custom'][lvl] = levelDictionaries['custom'][lvl].replace(k.children[0].innerHTML, '');
		// replace mapping for letter previously found on key
		layoutMaps['custom'][keyCode] = " ";
	}
}

// sets the custom keyboard layout to be equal to the json parameter passed in
function loadCustomLayout(newCustomLayout) {
	console.log('new layout');
	layoutMaps.custom = Object.assign({},newCustomLayout);
	state.keyboardMap = layoutMaps.custom;

	let customKeys = qsa('.cKey');
	// load letters onto the custom ui input keyboard
	customKeys.forEach((cKey)=> {
		let currentKeyName = cKey.id.substring(6);
		// console.log(currentKeyName);

		// if the value of the new layout key is not undefined, set it to the corresponding dom element
		if(state.keyboardMap[currentKeyName]){
			// if key is blank, remove active styling
			if(state.keyboardMap[currentKeyName] == " "){
				cKey.classList.remove('active');
			}
			cKey.innerHTML = `
				<span class='letter'>` + state.keyboardMap[currentKeyName] + `</span>
			`;
		}
	});
}

// sets the custom levels to be equal to the json parameter passed in
function loadCustomLevels(newCustomLevels) {
	levelDictionaries.custom = Object.assign({},newCustomLevels);
	state.letterDictionary = levelDictionaries['custom'];
}

// switches the focus to the next input key, determined by the direction parameter
// Parameter is either left, right, up, or down
function switchSelectedInputKey(direction) {
	let k; // the key to jump to
	if(direction == 'right'){
		k = qs('.selectedInputKey').nextElementSibling;
	}else if(direction == 'left'){
		k = qs('.selectedInputKey').previousElementSibling;
	}else if(direction == 'up'){
		let keyPosition;
		let currentKey = qs('.selectedInputKey');
		for(let i = 0; i < currentKey.parentElement.children.length; i++) {
  			if (currentKey.parentElement.children[i] == currentKey) {
  				console.log('found! ' + i);
  				keyPosition = i;
  				break;
  			}
  		}
		k = qs('.selectedInputKey').parentElement.previousElementSibling.children[keyPosition];
	}else if(direction == 'down'){
		let keyPosition;
		let currentKey = qs('.selectedInputKey');
		for(let i = 0; i < currentKey.parentElement.children.length; i++) {
  			if (currentKey.parentElement.children[i] == currentKey) {
  				console.log('found! ' + i);
  				keyPosition = i;
  				break;
  			}
  		}
		k = qs('.selectedInputKey').parentElement.nextElementSibling.children[keyPosition];
	}

	if (k.classList.contains('finalKey')){
		//if last valid key on keyboard, don't change keysz
		k = qs('.selectedInputKey');
	}else if(k.classList.contains('rowEnd')) {
		// if last valid key on row, move down a row
		k = qs('.selectedInputKey').parentElement.nextElementSibling.children[1];
	}else if(k.classList.contains('rowStart')) {
		// if first valid key on row, move up a row
		k = qs('.selectedInputKey').parentElement.previousElementSibling.children[11];
	}

		clearSelectedInput();
		k.classList.add('selectedInputKey');
		if(k.children[0].innerHTML == "") {
			k.children[0].innerHTML = "_";
		}
		k.children[0].classList.add('pulse');
}

// remove 'selectedInputKey' from any keys previously clicked
function clearSelectedInput() {
	let k = qs('.selectedInputKey');
	if(k){
		k.classList.remove('selectedInputKey');
		k.children[0].classList.remove('pulse');
		console.log(k.children[0].innerHTML);
		if(k.children[0].innerHTML == "_"){
			k.children[0].innerHTML = "";
		}
	}
}

/*______________listeners for custom ui input________________*/
/*___________________________________________________________*/





// input key listener
input.addEventListener('keydown', (e)=> {

	// removes first line on the first letter of the first word of a new line
		if(state.deleteLatestWord) {
			promptElement.classList.remove('smoothScroll');
			// delete last line fromt promptElement and set the offset back to 0
			let firstPromptLine = promptElement.firstChild as HTMLElement;
			firstPromptLine.removeChild(firstPromptLine.firstChild as ChildNode);
			if(firstPromptLine.children.length == 0){
				promptElement.removeChild(firstPromptLine);
			}
		state.promptOffset = 0;
		promptElement.style.left = '-' + state.promptOffset+ 'px';
		state.deleteLatestWord = false;
	}


	/*___________________________________________________*/
	/*____________________key mapping____________________*/

	// get rid of default key press. We'll handle it ourselves
	e.preventDefault();


	// this is the actual character typed by the user
	let char = e.code;

	// prevent default char from being typed and replace new char from keyboard map
	if (localStorage.getItem('keyRemapping') === 'true') {
		if(char in state.keyboardMap && state.gameOn) {
			if(!e.shiftKey) {
				input.value += state.keyboardMap[char];
			}else {
			// if shift key is pressed, get final input from
			// keymap shift layer. If shiftlayer doesn't exist
			// use a simple toUpperCase
				if(state.keyboardMap.shiftLayer == 'default'){
					input.value += state.keyboardMap[char].toUpperCase();
				}else {
					// get char from shiftLayer
					input.value += state.keyboardMap.shiftLayer[char];
				}
			}
		}
	}else {
		//console.log(e.keyCode);
		//console.log(specialKeyCodes.includes(e.keyCode));
		// there is a bug on firefox that occassionally reads e.key as process, hence the boolean expression below
		if(!isSpecialKey(e)) {
			//console.log('Key: ' +e.key);
			//console.log('Code: ' +e.code);
			input.value += e.key;
		}else {
			//console.log('special Key');
		}
		if(e.keyCode == 32){
			//console.log('space bar');
			//input.value += " ";
		}
	}

	/*____________________key mapping____________________*/
	/*___________________________________________________*/


	/*________________________________________________________________________________________*/
	/*____________________listener for space and enter keys and reset keys____________________*/
	// listens for the enter  and space key. Checks to see if input contains the
	// correct word. If yes, generate new word. If no, give user
	// negative feedback

	if(e.keyCode === 13 || e.keyCode === 32) {
		if(checkAnswer() && state.gameOn) {

			// stops a ' ' character from being put in the input bar
			// it wouldn't appear until after this function, and would
			// still be there when the user goes to type the next word
			e.preventDefault();

			handleCorrectWord();

			// update scoreText
			updateScoreText();

			// end game if score == scoreMax
			if(state.score >= state.scoreMax){
				endGame();
			}

			// clear input field
			input.value = '';

			// set letter index (where in the word the user currently is)
			// to the beginning of the word
			state.letterIndex = 0;

		}else {
			console.log('error space');
			input.value += " ";
			state.letterIndex++;
		}
	}// end keyEvent if statement

	if(e.keyCode === 9 || e.keyCode === 27) {
		// 9 = Tab, 27 = Esc
		reset();
	} else if (e.keyCode === 116) {
		// F5 does not reload page because of the input area without this if-else
		window.location.reload();
	}// end of reset key check

	/*____________________listener for space and enter keys and reset keys____________________*/
	/*________________________________________________________________________________________*/



	/*_________________________________________________________*/
	/*____________________accuracy checking____________________*/

	// if we have a backspace, decrement letter index and role back the input value
	if(e.keyCode == 8) {
		//console.log('backspace');
		if(!e.ctrlKey) {
			input.value = input.value.substr(0,input.value.length-1);
			state.letterIndex--;
		}
		// letter index cannot be < 0
		if(state.letterIndex < 0) {
			state.letterIndex = 0;
		}
	}

	// if key produces a character, (ie not shift, backspace, or another
	// utility key) increment letter index
	if(!isSpecialKey(e)) {
		state.letterIndex++;
	}

	// check if answer is correct and apply the correct styling.
	// Also increment 'errors' or 'correct'
	if(checkAnswerToIndex()) {
		input.style.color = 'black';
		// no points awarded for backspace
		if(e.keyCode == 8) {
			playClickSound();
			// if backspace, color it grey again
			if(e.ctrlKey) {
				for (let i = 0; i < state.letterIndex; i++) {
					if(promptElement.children[0].children[state.wordIndex].children[i]) {
							styleElement(promptElement.children[0].children[state.wordIndex].children[i]).style.color = 'gray';
					}
				}
				input.value = "";
				state.letterIndex = 0;
			} else {
				if(promptElement.children[0].children[state.wordIndex].children[state.letterIndex]) {
					styleElement(promptElement.children[0].children[state.wordIndex].children[state.letterIndex]).style.color = 'gray';
				}
			}
		} else if(!isSpecialKey(e) || e.keyCode == 32) {
			playClickSound();
			state.correct++;
			// if letter (in the promp) exists, color it green
			if(promptElement.children[0].children[state.wordIndex].children[state.letterIndex-1]) {
				styleElement(promptElement.children[0].children[state.wordIndex].children[state.letterIndex-1]).style.color = 'green';
			}
		}
	}else {
		console.log('error');
		input.style.color = 'red';
		// no points awarded for backspace
		if(e.keyCode == 8) {
			playClickSound();
			// if backspace, color it grey again
			if(e.ctrlKey) {
				for (let i = 0; i < state.letterIndex; i++) {
					if(promptElement.children[0].children[state.wordIndex].children[i]) {
							styleElement(promptElement.children[0].children[state.wordIndex].children[i]).style.color = 'gray';
					}
				}
				input.value = "";
				state.letterIndex = 0;
			} else {
				if(promptElement.children[0].children[state.wordIndex].children[state.letterIndex]) {
					styleElement(promptElement.children[0].children[state.wordIndex].children[state.letterIndex]).style.color = 'gray';
				}
			}
		} else if(!isSpecialKey(e) || e.keyCode == 32) {
			playErrorSound();
			state.errors++;
			if(promptElement.children[0].children[state.wordIndex].children[state.letterIndex-1]) {
				styleElement(promptElement.children[0].children[state.wordIndex].children[state.letterIndex-1]).style.color = 'red';
			}
		}

		if(!state.requireBackspaceCorrection && !checkAnswerToIndex()){
			//ignore input if the wrong char was typed (negate need to backspace errors - akin to KeyBr.com's behaviour)
			state.letterIndex--;
			input.value = input.value.substr(0,input.value.length-1);

			// letter index cannot be < 0
			if(state.letterIndex < 0) {
				state.letterIndex = 0;
			}
		}
	}

	// if on the last word, check every letter so we don't need a space to end the game
	if(!state.timeLimitMode && state.score == state.scoreMax-1 && checkAnswer() && state.gameOn) {
		console.log('game over');
		endGame();
	}

	//console.log('errors: ' + state.errors + ' \n correct: ' + state.correct);
	//console.log("accuracy: " + state.correct/(state.errors+state.correct));

	/*____________________accuracy checking____________________*/
	/*_________________________________________________________*/



}); // end input key listner


// returns true if the letters typed SO FAR are correct
function checkAnswerToIndex() {
	// user input
	let inputVal = input.value;

	// console.log('checking input ' +inputVal.slice(0,state.letterIndex) + "!");
	// console.log(state.correctAnswer.slice(0,state.letterIndex)+ "!");
	return inputVal.slice(0,state.letterIndex) == state.correctAnswer.slice(0,state.letterIndex);
}


// add event listeners to level buttons
for(let button of buttons) {
	let b = button;
	b.addEventListener('click', ()=> {
		let levelText = b.innerHTML.replace(/ /,'').toLowerCase();
		// int representation of level we are choosing
		let lev = Number(levelText[levelText.length-1]);
		if(state.currentLayout == 'tarmak' || state.currentLayout == 'tarmakdh') {
			lev++;
		}
		if(b.innerHTML == 'All Words') {
			lev = 7;
		}else if(b.innerHTML == 'Full Sentences'){
			lev = 8;
		}
		switchLevel(lev);
	});
}

// switches to level
function switchLevel(lev: number) {
	localStorage.setItem('currentLevel', String(lev));
	console.log(lev);
		// stop timer
		state.gameOn = false;

		// clear input field
		input.value = '';

		// clear highlighted buttons
		clearCurrentLevelStyle();
		// console.log('.lvl'+lev);
		qs('.lvl'+lev).classList.add('currentLevel');

		// set full sentence mode to true
		if(lev == 8) {
			state.fullSentenceMode = true;
		} else {
			state.fullSentenceMode = false;
		}

		if(lev == 8) {
			lev = 7;
		}

		// window[] here allows us to select the variable levelN, instead of
		// setting currentLevelList to a string
		state.currentLevel = lev;

		// reset everything
		reset();

		// take care of styling for the cheatsheet
		updateCheatsheetStyling(lev);
}

// updates all styling for the cheatsheet by first resetting all keys,
// then styling those in active levels. takes the current level (int) as a parameter
function updateCheatsheetStyling(level) {

	// loop through all buttons
	let allKeys = qsa('.key');
	for(let n of allKeys) {
		//reset all keys to default
		n.classList.add('inactive');
		n.classList.remove('active');
		n.classList.remove('homeRow');
		n.classList.remove('currentLevelKeys');
		n.classList.remove('punctuation');
		n.innerHTML=`
			<span class='letter'></span>
		`

		// set of keys to loop through the letter dictionary, which
		// contains info about which levels each key appears at
		let objKeys = Object.keys(state.letterDictionary);
		let showOnlyCurrentLevelKeys = state.currentLayout == 'armenian' && level < 7;

		// check active levels and apply styling
		for(let i = 0; i < level; i++) {

			// the letter that will appear on the key
			let letter = state.keyboardMap[n.id];
			let shiftLetter = "";
			if(state.keyboardMap.shiftLayer != 'default' && state.keyboardMap.shiftLayer[n.id]) {
				shiftLetter = state.keyboardMap.shiftLayer[n.id];
			}

			let lettersToCheck = state.letterDictionary[objKeys[i]]+state.punctuation;
			let displayLetter = getDisplayLetter(letter, shiftLetter, lettersToCheck);

			if(lettersToCheck.includes(letter) || lettersToCheck.includes(shiftLetter)){
				if(showOnlyCurrentLevelKeys && i < level-1) {
					continue;
				}
				n.innerHTML=`
					<span class='letter'>`+ displayLetter + `</span>
				`
				n.classList.remove('inactive');
				if(state.punctuation.includes(displayLetter)){
					n.classList.remove('active');
					n.classList.add('punctuation');
				}else if(i==0){
					n.classList.add('homeRow');
				}else if(i==6){
					// all words selected
				}else if(i == level-1){
					n.classList.remove('active');
					n.classList.add('currentLevelKeys');
				}else {
					n.classList.add('active');
				}
			}
		}

	}
}

function getDisplayLetter(letter: string, shiftLetter: string, lettersToCheck: string): string {
	if(lettersToCheck.includes(letter)) {
		return letter;
	}
	if(shiftLetter && lettersToCheck.includes(shiftLetter)) {
		return shiftLetter;
	}
	return '';
}

// listener for keyboard mapping toggle switch
mappingStatusButton.addEventListener('click', ()=> {
	if (localStorage.getItem('keyRemapping') === 'true') {
		// change the status text
		mappingStatusText.innerText = 'off';
		writeBooleanSetting('keyRemapping', false);

	} else {
		// change the status text
		mappingStatusText.innerText = 'on';
		writeBooleanSetting('keyRemapping', true);
	}

	// change focus back to input
	input.focus();
});

// resetButton listener
resetButton.addEventListener('click', ()=> {
	console.log('reset button called');
	reset();
});


/*________________OTHER FUNCTIONS___________________*/

// resets everything to the beginning of game state. Run when the reset
// button is called or when a level is changed
// Set a new promptElement word and change variable text
function reset(){

	state.deleteFirstLine		= false; // make this true every time we finish typing a line
	state.deleteLatestWord    = false;

	promptElement.innerHTML = '';
 	state.answerString = '';
 	input.value = '';
 	state.answerWordArray = [];


	state.idCount = 0;

	state.sentenceStartIndex = -1;


	// stop the timer
	state.gameOn = false;


	console.log('reset called');
	// set current letter index back to 0
	state.letterIndex = 0;
	state.wordIndex = 0;
	state.lineIndex = 0;

	// promptElement offset back to 0
	state.promptOffset = 0;
	promptElement.style.left = '0';

	// set correct and errors counts to 0
	state.correct = 0;
	state.errors = 0;

	// set to -1 before each game because score is incremented every time we call
	// updateScoreText(), including on first load
	state.score = -1;

	state.requiredLetters = (levelDictionaries[state.currentLayout]['lvl'+state.currentLevel]+state.punctuation).split("");

	// reset clock
	if(!state.timeLimitMode) {
		state.minutes = 0;
		state.seconds = 0;
	} else {
		let timeLimitSeconds = inputNumber(timeLimitModeInput);
		state.seconds = timeLimitSeconds%60;
		state.minutes = Math.floor(timeLimitSeconds/60);
	}

	// reset timeText
	resetTimeText();

	// set mapping to off

	// set accuracyText to be transparent
	testResults.classList.add('transparent');

	// no display for reset button during game
	resetButton.classList.add('noDisplay');

	//set promptElement to visible
	promptElement.classList.remove('noDisplay');


	for(let i = 1; i <=3 ; i++){
		addLineToPrompt();
		if(i == 1) {
			state.correctAnswer = state.answerWordArray[0];
		}
	}

	state.answerLetterArray = state.answerString.split('');
	//reset promptElement

	// change the 0/50 text
	updateScoreText();

	// change focus to the input field
	input.focus();
}

// generates a new line, adds it to promptElement, and to state.answerWordArray
function addLineToPrompt(){
	let lineToAdd = generateLine(state.scoreMax-state.score-state.answerWordArray.length-1);
	state.answerString += lineToAdd;
	promptElement.innerHTML += convertLineToHTML(lineToAdd);
	state.answerWordArray = state.answerWordArray.concat(lineToAdd.split(' '));
}

// takes an array of letter and turns them into html elements representing lines
// and words. These will be used as the promptElement, which can then be styled accordingly
function convertLineToHTML(letters) {
	let promptString = "";

	promptString = "<span class='line'><span class='word' id='id"+state.idCount+"'>";
	// loop through all letters in promptElement
	for(let i = 0; i <= letters.length; i++) {
		//console.log(letters[i]);

		 // if last word in the list, close out the final word span tag
		if(i == letters.length){
			promptString += "</span> </span>";
			state.idCount++;
		}else if(letters[i] == " "){
		// if letter is a space, that means we have a new word
			//console.log('new word');
			state.idCount++;
			promptString += " </span>"
			promptString += "<span class='word' id='id"+state.idCount+"'>";
		}else {
			promptString += `<span>`+letters[i]+`</span>`;
		}

	}
	return promptString;
}

function checkAnswer() {
	// console.log('correct answer: ' + state.correctAnswer);
	// user input
	let inputVal = input.value;

	return inputVal == state.correctAnswer;
}



function endGame() {
	// erase promptElement
	promptElement.classList.toggle('noDisplay');

	// make resetButton visible
	resetButton.classList.remove('noDisplay');

	// pause timer
	state.gameOn = false;

	// calculate wpm
	let wpm;
	if(!state.timeLimitMode) {
		wpm = (((state.correct+state.errors)/5)/(state.minutes+(state.seconds/60))).toFixed(2);
	} else {
		wpm = (((state.correct+state.errors)/5)/(inputNumber(timeLimitModeInput)/60)).toFixed(2);
	}
	// set accuracyText
	accuracyText.innerHTML="Accuracy: " + ((100*state.correct)/(state.correct+state.errors)).toFixed(2) + '%';
	wpmText.innerHTML = 'WPM: ' + wpm;
	// make accuracy visible
	testResults.classList.toggle('transparent');

	// set correct and errors counts to 0
	state.correct = 0;
	state.errors = 0;

	// change focus to resetButton
	resetButton.focus();


	// update scoreText
	updateScoreText();
	// clear input field
	input.value = '';
	// set letter index (where in the word the user currently is)
	// to the beginning of the word
	state.letterIndex = 0;
}

// fixes a small bug in mozilla
document.addEventListener('keyup', (e)=> {
	e.preventDefault();
	//console.log('prevented');
});
