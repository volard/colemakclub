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


// updates all styling for the cheatsheet by first resetting all keys,
// then styling those in active levels. takes the current level (int) as a parameter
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
