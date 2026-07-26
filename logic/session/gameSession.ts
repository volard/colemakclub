import { levelDictionaries } from "../data/layoutData.js";
import { inputNumber } from "../dom/dom.js";
import {
	accuracyText,
	input,
	promptElement,
	resetButton,
	testResults,
	timeLimitModeInput,
	wpmText,
} from "../dom/elements.js";
import {
	celebratePerfectLevelCompletion,
	hideLevelCompletionAction,
} from "../ui/levelCompletion.js";
import { addLineToPrompt } from "./promptRenderer.js";
import { state } from "./state.js";
import { resetTimeText, updateScoreText } from "./trainer.js";

// resets everything to the beginning of game state. Run when the reset
// button is called or when a level is changed
// Set a new promptElement word and change variable text
export function reset(): void {
	state.deleteFirstLine = false; // make this true every time we finish typing a line
	state.deleteLatestWord = false;

	promptElement.innerHTML = "";
	state.answerString = "";
	input.value = "";
	state.answerWordArray = [];

	state.idCount = 0;

	state.sentenceStartIndex = -1;

	// stop the timer
	state.gameOn = false;

	console.log("reset called");
	// set current letter index back to 0
	state.letterIndex = 0;
	state.wordIndex = 0;
	state.lineIndex = 0;

	// promptElement offset back to 0
	state.promptOffset = 0;
	promptElement.style.left = "0";

	// set correct and errors counts to 0
	state.correct = 0;
	state.errors = 0;

	// set to -1 before each game because score is incremented every time we call
	// updateScoreText(), including on first load
	state.score = -1;

	state.requiredLetters = (
		levelDictionaries[state.currentLayout][`lvl${state.currentLevel}`] +
		state.punctuation
	).split("");

	// reset clock
	if (!state.timeLimitMode) {
		state.minutes = 0;
		state.seconds = 0;
	} else {
		const timeLimitSeconds = inputNumber(timeLimitModeInput);
		state.seconds = timeLimitSeconds % 60;
		state.minutes = Math.floor(timeLimitSeconds / 60);
	}

	// reset timeText
	resetTimeText();

	// set mapping to off

	// set accuracyText to be transparent
	testResults.classList.add("transparent");

	// no display for reset button during game
	resetButton.classList.add("noDisplay");
	hideLevelCompletionAction();

	//set promptElement to visible
	promptElement.classList.remove("noDisplay");

	for (let i = 1; i <= 3; i++) {
		addLineToPrompt();
		if (i === 1) {
			state.correctAnswer = state.answerWordArray[0];
		}
	}

	state.answerLetterArray = state.answerString.split("");
	//reset promptElement

	// change the 0/50 text
	updateScoreText();

	// change focus to the input field
	input.focus();
}

// returns true if the letters typed SO FAR are correct
export function checkAnswerToIndex(): boolean {
	// user input
	const inputVal = input.value;

	// console.log('checking input ' +inputVal.slice(0,state.letterIndex) + "!");
	// console.log(state.correctAnswer.slice(0,state.letterIndex)+ "!");
	return (
		inputVal.slice(0, state.letterIndex) ===
		state.correctAnswer.slice(0, state.letterIndex)
	);
}

export function checkAnswer(): boolean {
	// console.log('correct answer: ' + state.correctAnswer);
	// user input
	const inputVal = input.value;

	return inputVal === state.correctAnswer;
}

export function endGame(): void {
	const completedWithPerfectAccuracy = state.errors === 0;

	// erase promptElement
	promptElement.classList.toggle("noDisplay");

	// make resetButton visible
	resetButton.classList.remove("noDisplay");

	// pause timer
	state.gameOn = false;

	// calculate wpm
	let wpm: string;
	if (!state.timeLimitMode) {
		wpm = (
			(state.correct + state.errors) /
			5 /
			(state.minutes + state.seconds / 60)
		).toFixed(2);
	} else {
		wpm = (
			(state.correct + state.errors) /
			5 /
			(inputNumber(timeLimitModeInput) / 60)
		).toFixed(2);
	}
	// set accuracyText
	accuracyText.innerHTML =
		"Accuracy: " +
		((100 * state.correct) / (state.correct + state.errors)).toFixed(2) +
		"%";
	wpmText.innerHTML = `WPM: ${wpm}`;
	// make accuracy visible
	testResults.classList.toggle("transparent");

	// set correct and errors counts to 0
	state.correct = 0;
	state.errors = 0;

	// change focus to resetButton
	resetButton.focus();

	// update scoreText
	updateScoreText();
	if (completedWithPerfectAccuracy) {
		celebratePerfectLevelCompletion();
	}
	// clear input field
	input.value = "";
	// set letter index (where in the word the user currently is)
	// to the beginning of the word
	state.letterIndex = 0;
}
