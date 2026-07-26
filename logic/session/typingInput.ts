import { styleElement } from "../dom/dom.js";
import { input, promptElement } from "../dom/elements.js";
import { playClickSound, playErrorSound } from "../ui/sound.js";
import { state } from "./state.js";
import {
	endGame,
	checkAnswer,
	checkAnswerToIndex,
	reset,
} from "./gameSession.js";
import { removeLatestPromptWord } from "./promptRenderer.js";
import { isSpecialKey } from "./specialKeys.js";
import { handleCorrectWord, updateScoreText } from "./trainer.js";

export function startTypingInput(): void {
	// input key listener
	input.addEventListener("keydown", (e) => {
		// removes first line on the first letter of the first word of a new line
		if (state.deleteLatestWord) {
			removeLatestPromptWord();
		}

		/*___________________________________________________*/
		/*____________________key mapping____________________*/

		// get rid of default key press. We'll handle it ourselves
		e.preventDefault();

		// this is the actual character typed by the user
		const char = e.code;

		// prevent default char from being typed and replace new char from keyboard map
		if (localStorage.getItem("keyRemapping") === "true") {
			if (char in state.keyboardMap && state.gameOn) {
				if (!e.shiftKey) {
					input.value += state.keyboardMap[char];
				} else {
					// if shift key is pressed, get final input from
					// keymap shift layer. If shiftlayer doesn't exist
					// use a simple toUpperCase
					if (state.keyboardMap.shiftLayer === "default") {
						input.value += state.keyboardMap[char].toUpperCase();
					} else {
						// get char from shiftLayer
						input.value += state.keyboardMap.shiftLayer[char];
					}
				}
			}
		} else {
			//console.log(e.keyCode);
			//console.log(specialKeyCodes.includes(e.keyCode));
			// there is a bug on firefox that occassionally reads e.key as process, hence the boolean expression below
			if (!isSpecialKey(e)) {
				//console.log('Key: ' +e.key);
				//console.log('Code: ' +e.code);
				input.value += e.key;
			} else {
				//console.log('special Key');
			}
			if (e.keyCode === 32) {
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

		if (e.keyCode === 13 || e.keyCode === 32) {
			if (checkAnswer() && state.gameOn) {
				// stops a ' ' character from being put in the input bar
				// it wouldn't appear until after this function, and would
				// still be there when the user goes to type the next word
				e.preventDefault();

				handleCorrectWord();

				// update scoreText
				updateScoreText();

				// end game if score == scoreMax
				if (state.score >= state.scoreMax) {
					endGame();
				}

				// clear input field
				input.value = "";

				// set letter index (where in the word the user currently is)
				// to the beginning of the word
				state.letterIndex = 0;
			} else {
				console.log("error space");
				input.value += " ";
				state.letterIndex++;
			}
		} // end keyEvent if statement

		if (e.keyCode === 9 || e.keyCode === 27) {
			// 9 = Tab, 27 = Esc
			reset();
		} else if (e.keyCode === 116) {
			// F5 does not reload page because of the input area without this if-else
			window.location.reload();
		} // end of reset key check

		/*____________________listener for space and enter keys and reset keys____________________*/
		/*________________________________________________________________________________________*/

		/*_________________________________________________________*/
		/*____________________accuracy checking____________________*/

		// if we have a backspace, decrement letter index and role back the input value
		if (e.keyCode === 8) {
			//console.log('backspace');
			if (!e.ctrlKey) {
				input.value = input.value.substr(0, input.value.length - 1);
				state.letterIndex--;
			}
			// letter index cannot be < 0
			if (state.letterIndex < 0) {
				state.letterIndex = 0;
			}
		}

		// if key produces a character, (ie not shift, backspace, or another
		// utility key) increment letter index
		if (!isSpecialKey(e)) {
			state.letterIndex++;
		}

		// check if answer is correct and apply the correct styling.
		// Also increment 'errors' or 'correct'
		if (checkAnswerToIndex()) {
			input.style.color = "black";
			// no points awarded for backspace
			if (e.keyCode === 8) {
				playClickSound();
				// if backspace, color it grey again
				if (e.ctrlKey) {
					for (let i = 0; i < state.letterIndex; i++) {
						if (
							promptElement.children[0].children[state.wordIndex].children[i]
						) {
							styleElement(
								promptElement.children[0].children[state.wordIndex].children[i],
							).style.color = "gray";
						}
					}
					input.value = "";
					state.letterIndex = 0;
				} else {
					if (
						promptElement.children[0].children[state.wordIndex].children[
							state.letterIndex
						]
					) {
						styleElement(
							promptElement.children[0].children[state.wordIndex].children[
								state.letterIndex
							],
						).style.color = "gray";
					}
				}
			} else if (!isSpecialKey(e) || e.keyCode === 32) {
				playClickSound();
				state.correct++;
				// if letter (in the promp) exists, color it green
				if (
					promptElement.children[0].children[state.wordIndex].children[
						state.letterIndex - 1
					]
				) {
					styleElement(
						promptElement.children[0].children[state.wordIndex].children[
							state.letterIndex - 1
						],
					).style.color = "green";
				}
			}
		} else {
			console.log("error");
			input.style.color = "red";
			// no points awarded for backspace
			if (e.keyCode === 8) {
				playClickSound();
				// if backspace, color it grey again
				if (e.ctrlKey) {
					for (let i = 0; i < state.letterIndex; i++) {
						if (
							promptElement.children[0].children[state.wordIndex].children[i]
						) {
							styleElement(
								promptElement.children[0].children[state.wordIndex].children[i],
							).style.color = "gray";
						}
					}
					input.value = "";
					state.letterIndex = 0;
				} else {
					if (
						promptElement.children[0].children[state.wordIndex].children[
							state.letterIndex
						]
					) {
						styleElement(
							promptElement.children[0].children[state.wordIndex].children[
								state.letterIndex
							],
						).style.color = "gray";
					}
				}
			} else if (!isSpecialKey(e) || e.keyCode === 32) {
				playErrorSound();
				state.errors++;
				if (
					promptElement.children[0].children[state.wordIndex].children[
						state.letterIndex - 1
					]
				) {
					styleElement(
						promptElement.children[0].children[state.wordIndex].children[
							state.letterIndex - 1
						],
					).style.color = "red";
				}
			}

			if (!state.requireBackspaceCorrection && !checkAnswerToIndex()) {
				//ignore input if the wrong char was typed (negate need to backspace errors - akin to KeyBr.com's behaviour)
				state.letterIndex--;
				input.value = input.value.substr(0, input.value.length - 1);

				// letter index cannot be < 0
				if (state.letterIndex < 0) {
					state.letterIndex = 0;
				}
			}
		}

		// if on the last word, check every letter so we don't need a space to end the game
		if (
			!state.timeLimitMode &&
			state.score === state.scoreMax - 1 &&
			checkAnswer() &&
			state.gameOn
		) {
			console.log("game over");
			endGame();
		}

		//console.log('errors: ' + state.errors + ' \n correct: ' + state.correct);
		//console.log("accuracy: " + state.correct/(state.errors+state.correct));

		/*____________________accuracy checking____________________*/
		/*_________________________________________________________*/
	}); // end input key listner
}
