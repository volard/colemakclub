import { levelDictionaries } from "../data/layoutData.js";
import { sentence } from "../data/wordData.js";
import {
	input,
	promptElement,
	scoreText,
	timeText,
	buttons,
} from "../dom/elements.js";
import { state } from "./state.js";
import { addLineToPrompt } from "./promptRenderer.js";
import { contains, generateList, getPosition, wordLists } from "./wordList.js";

// generates a single line to be appended to the answer array
// if a line with a maximum number of words is desired, pass it in as a parameter
function getPromptElement(): HTMLElement {
	return promptElement as unknown as HTMLElement;
}

export function generateLine(maxWords: number): string {
	let str = "";

	if (state.fullSentenceMode) {
		// let rand = Math.floor(Math.random()*35);
		const rand = 0;
		if (state.sentenceStartIndex == -1) {
			state.sentenceStartIndex = getPosition(sentence, ".", rand) + 1;
			state.sentenceEndIndex =
				sentence
					.substring(state.sentenceStartIndex + state.lineLength + 2)
					.indexOf(" ") +
				state.sentenceStartIndex +
				state.lineLength +
				1;
			str = sentence.substring(
				state.sentenceStartIndex,
				state.sentenceEndIndex + 1,
			);
		} else {
			state.sentenceStartIndex = state.sentenceEndIndex + 1;
			state.sentenceEndIndex =
				sentence
					.substring(state.sentenceStartIndex + state.lineLength + 2)
					.indexOf(" ") +
				state.sentenceStartIndex +
				state.lineLength +
				1;
			str = sentence.substring(
				state.sentenceStartIndex,
				state.sentenceEndIndex + 1,
			);
			console.log(state.sentenceStartIndex);
			console.log(state.sentenceEndIndex);
		}
		str = str.substring(1);
		return str;
	}

	if (wordLists["lvl" + state.currentLevel].length > 0) {
		const startingLetters =
			levelDictionaries[state.currentLayout]["lvl" + state.currentLevel] +
			state.punctuation;

		//requiredLetters = startingLetters.split('');

		// if this counter hits a high enough number, there are likely no words matching the search
		// criteria. If that happens, reset required letters
		let circuitBreaker = 0;

		let wordsCreated = 0;

		for (let i = 0; i < state.lineLength; ) {
			if (wordsCreated >= maxWords) {
				break;
			}

			const rand = Math.floor(
				Math.random() * wordLists["lvl" + state.currentLevel].length,
			);
			let wordToAdd = wordLists["lvl" + state.currentLevel][rand];

			//console.log('in circuit ' + circuitBreaker);
			if (circuitBreaker > 12000) {
				if (circuitBreaker > 30000) {
					str +=
						levelDictionaries[state.currentLayout]["lvl" + state.currentLevel] +
						" ";
					i += wordToAdd.length;
					wordsCreated++;
					circuitBreaker = 0;
					state.requiredLetters = startingLetters.split("");
					console.log("taking too long to find proper word");
				} else {
					state.requiredLetters = startingLetters.split("");
				}
			}

			// if the word does not contain any required letters, throw it out and choose again
			if (!contains(wordToAdd, state.requiredLetters)) {
				// console.log(wordToAdd + ' doesnt have any required letters from ' + requiredLetters);
			} else if (state.onlyLower && containsUpperCase(wordToAdd)) {
				// if only lower case is allowed and the word to add contains an uppercase,
				// throw out the word and try again
			} else {
				// if last word of the line, don't add a space
				str += wordToAdd + " ";
				i += wordToAdd.length;
				wordsCreated++;

				// remove any new key letters from our required list
				removeIncludedLetters(state.requiredLetters, wordToAdd);
				// if we have used all required letters, reset it
				if (state.requiredLetters.length == 0) {
					state.requiredLetters = startingLetters.split("");
				}
			}

			circuitBreaker++;
			// if we're having trouble finding a word with a require letter, reset 'required letters'
			if (circuitBreaker > 7000) {
				// console.log('couldnt find word with ' + requiredLetters);
				wordToAdd = randomLetterJumble();
				str += wordToAdd + " ";
				i += wordToAdd.length;
				wordsCreated++;
				state.requiredLetters = startingLetters.split("");
			}
		}
	} else {
		// if there are no words with the required letters, all words should be set to the
		// current list of required letters
		let wordsCreated = 0;
		if (
			levelDictionaries[state.currentLayout]["lvl" + state.currentLevel]
				.length == 0
		) {
			str = "";
		} else {
			for (let i = 0; i < state.lineLength; ) {
				const wordToAdd = randomLetterJumble();
				str += wordToAdd + " ";
				i += wordToAdd.length;
				console.log("i: " + i);
				wordsCreated++;
				if (wordsCreated >= maxWords) {
					break;
				}
			}
		}
	}

	// line should not end in a space. Remove the final space char
	str = str.substring(0, str.length - 1);
	return str;
}

// creates a random jumble of letters to be used when no words are found for a target letter
function randomLetterJumble(): string {
	const randWordLength = Math.floor(Math.random() * 5) + 1;
	let jumble = "";
	for (let i = 0; i < randWordLength; i++) {
		const rand = Math.floor(
			Math.random() *
				levelDictionaries[state.currentLayout]["lvl" + state.currentLevel]
					.length,
		);
		jumble +=
			levelDictionaries[state.currentLayout]["lvl" + state.currentLevel][rand];
	}

	return jumble;
}

// takes an array and removes any required letters that are found in 'word'
// for example, if required letters == ['a', 'b', 'c', 'd'] and word=='cat', this
// function will turn requiredLetters into ['b', 'd']
function removeIncludedLetters(requiredLetters: string[], word: string): void {
	word.split("").forEach((l) => {
		if (requiredLetters.includes(l)) {
			requiredLetters.splice(requiredLetters.indexOf(l), 1);
			// console.log('removal: '+ word+ ' ' + l + ' '+ requiredLetters);
		}
	});
}

// if 'word' contains an uppercase letter, return true. Else return false
function containsUpperCase(word: string): boolean {
	let result = false;
	word.split("").forEach((letter) => {
		if (
			letter.toLowerCase() != letter.toUpperCase() &&
			letter == letter.toUpperCase()
		) {
			result = true;
		}
	});
	return result;
}

// set the word list for each level
export function createTestSets(): void {
	const objKeys = Object.keys(wordLists); // the level keys of each of the wordLists
	let includedLetters = state.punctuation; // the list of letters to be included in each level

	// for each level, add new letters to the test set and create a new list
	for (let i = 0; i < objKeys.length; i++) {
		let requiredLetters: string;

		// if 'all words' on a custom layout, don't add letters from the dictionary, because
		// level 7 contains the whole alphabet, and the user might not have asigned every letter to
		// a key. Instead, this level should be the same as the previous, just with every letter required
		if (state.currentLayout != "custom" || i != 6) {
			requiredLetters =
				levelDictionaries[state.currentLayout]["lvl" + (i + 1)] +
				state.punctuation;
			includedLetters += state.letterDictionary[objKeys[i]];
		} else {
			requiredLetters = includedLetters;
		}

		wordLists[objKeys[i]] = [];
		//console.log('level ' +(i+1) + ": " + wordLists[objKeys[i]]);
		wordLists[objKeys[i]] = generateList(includedLetters, requiredLetters);
		// if(i == 6) console.log('level ' +(i+1) + ": " + wordLists[objKeys[i]]);
	}
}

// updates the correct answer and manipulates the dom
// called every time a correct word is typed
export function handleCorrectWord(): void {
	const promptElement = getPromptElement();

	// make sure no 'incorrect' styling still exists
	(input as HTMLElement).style.color = "black";

	//remove the first word from the answer string
	state.answerWordArray.shift();

	if (
		promptElement.children[0].children.length - 1 == 0 ||
		state.wordIndex >= promptElement.children[0].children.length - 1
	) {
		console.log("new line " + promptElement);
		state.lineIndex++;

		// when we reach the end of a line, generate a new one IF
		// we are more than  2 lines from from the end. This ensures that
		// no extra words are generated when we near the end of the test

		addLineToPrompt();

		//make the first line of the promptElement transparent
		if (!state.wordScrollingMode) {
			promptElement.removeChild(promptElement.children[0]);
			state.wordIndex = -1;
		}
	}

	if (state.wordScrollingMode) {
		state.deleteLatestWord = true;
		// update display
		promptElement.classList.add("smoothScroll");
		// set the offset value of the next word
		state.promptOffset += (
			promptElement.children[0].children[0] as HTMLElement
		).offsetWidth;
		// move promptElement left
		promptElement.style.left = "-" + state.promptOffset + "px";
		// make already typed words transparent
		(promptElement.children[0].firstChild as HTMLElement).style.opacity = "0";
	} else {
		// if in paragraph mode, increase word index
		state.wordIndex++;
	}

	// save the correct answer to a variable before removing it
	// from the answer string
	state.correctAnswer = state.answerWordArray[0];
}

// updates the numerator and denominator of the scoretext on
// the document
export function updateScoreText(): void {
	scoreText.innerHTML = ++state.score + "/" + state.scoreMax;
}

export function resetTimeText(): void {
	timeText.innerHTML = state.minutes + "m :" + state.seconds + " s";
}

// removes currentLevel styles from all buttons. Use every time the
// level is changed
export function clearCurrentLevelStyle(): void {
	for (const button of buttons) {
		button.classList.remove("currentLevel");
	}
}
