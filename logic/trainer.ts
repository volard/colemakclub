// generates a single line to be appended to the answer array
// if a line with a maximum number of words is desired, pass it in as a parameter
function getPromptElement(): HTMLElement {
	return prompt as unknown as HTMLElement;
}

function generateLine(maxWords: number): string {
	let str = '';

	if(fullSentenceMode) {
		// let rand = Math.floor(Math.random()*35);
		let rand = 0;
		if(sentenceStartIndex == -1) {
			sentenceStartIndex = getPosition(sentence, '.', rand)+1;
			sentenceEndIndex = sentence.substring(sentenceStartIndex + lineLength+2).indexOf(" ") + 
								sentenceStartIndex +lineLength+1;
			str = sentence.substring(sentenceStartIndex, sentenceEndIndex+1);
		}else{

			sentenceStartIndex = sentenceEndIndex+1;
			sentenceEndIndex = sentence.substring(sentenceStartIndex + lineLength+2).indexOf(" ") + 
								sentenceStartIndex +lineLength+1;
			str = sentence.substring(sentenceStartIndex, sentenceEndIndex+1);
			console.log(sentenceStartIndex);
			console.log(sentenceEndIndex);
		}
		str = str.substring(1);
		return str;
	}


	if(wordLists['lvl'+currentLevel].length > 0){
		let startingLetters = levelDictionaries[currentLayout]['lvl'+currentLevel]+punctuation;

		//requiredLetters = startingLetters.split(''); 
	
		// if this counter hits a high enough number, there are likely no words matching the search
		// criteria. If that happens, reset required letters
		let circuitBreaker = 0;

		let wordsCreated = 0;

		for(let i = 0; i < lineLength; i = i) {
			if(wordsCreated >= maxWords){
				break;
			}

			let rand = Math.floor(Math.random()*wordLists['lvl'+currentLevel].length);
			let wordToAdd = wordLists['lvl'+currentLevel][rand];


			//console.log('in circuit ' + circuitBreaker);
			if(circuitBreaker > 12000) {
				if(circuitBreaker > 30000){
					str+= levelDictionaries[currentLayout]['lvl'+currentLevel] + ' ';
					i+= wordToAdd.length;
					wordsCreated++;	
					circuitBreaker = 0;
					requiredLetters = startingLetters.split(''); 
					console.log('taking too long to find proper word');
				}else {
					requiredLetters = startingLetters.split(''); 
				}
			}

			// if the word does not contain any required letters, throw it out and choose again
			if(!contains(wordToAdd, requiredLetters)) {

				// console.log(wordToAdd + ' doesnt have any required letters from ' + requiredLetters);
			}else if(onlyLower && containsUpperCase(wordToAdd)) {
				// if only lower case is allowed and the word to add contains an uppercase,
				// throw out the word and try again
				
			}else {
				// if last word of the line, don't add a space
				str += wordToAdd + ' ';
				i+= wordToAdd.length;
				wordsCreated++;
			

				// remove any new key letters from our required list
				removeIncludedLetters(requiredLetters, wordToAdd);
								// if we have used all required letters, reset it
				if(requiredLetters.length == 0 ) {
					requiredLetters = startingLetters.split(''); 
				}
			}

			circuitBreaker++;
			// if we're having trouble finding a word with a require letter, reset 'required letters'
			if(circuitBreaker > 7000) {
				// console.log('couldnt find word with ' + requiredLetters);
				wordToAdd = randomLetterJumble();
				str += wordToAdd + ' ';
				i+= wordToAdd.length;
				wordsCreated++;
				requiredLetters = startingLetters.split('');
			}
		}
	}else {
		let startingLetters = levelDictionaries[currentLayout]['lvl'+currentLevel]+punctuation;
		// if there are no words with the required letters, all words should be set to the
		// current list of required letters
		let wordsCreated = 0;
		if(levelDictionaries[currentLayout]['lvl'+currentLevel].length == 0){
			str = "";
		}else {
			for(let i = 0; i < lineLength; i = i) {
				let wordToAdd = randomLetterJumble();
				str+= wordToAdd+ ' ';
				i+= wordToAdd.length;
				console.log("i: " + i);
				wordsCreated++;
				if(wordsCreated >= maxWords){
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
	let randWordLength = Math.floor(Math.random()*5)+1;
	let jumble = "";
	for(let i = 0; i < randWordLength; i++){
		let rand = Math.floor(Math.random()*levelDictionaries[currentLayout]['lvl'+currentLevel].length);
		jumble+= levelDictionaries[currentLayout]['lvl'+currentLevel][rand];
	}

	return jumble;
}


// takes an array and removes any required letters that are found in 'word'
// for example, if required letters == ['a', 'b', 'c', 'd'] and word=='cat', this
// function will turn requiredLetters into ['b', 'd'] 
function removeIncludedLetters(requiredLetters: string[], word: string): void {
	word.split('').forEach((l)=> {
		if(requiredLetters.includes(l)){
			requiredLetters.splice(requiredLetters.indexOf(l),1);
			// console.log('removal: '+ word+ ' ' + l + ' '+ requiredLetters);
		}
	});
}

// if 'word' contains an uppercase letter, return true. Else return false
function containsUpperCase(word: string): boolean {
	let result = false;
	word.split('').forEach((letter)=> {
		if(letter.toLowerCase() != letter.toUpperCase() && letter == letter.toUpperCase()) {
			result = true;
		}
	});
	return result;
}

// set the word list for each level
function createTestSets(): void {
	let objKeys = Object.keys(wordLists); // the level keys of each of the wordLists
	let includedLetters = punctuation; // the list of letters to be included in each level

	// for each level, add new letters to the test set and create a new list
	for(let i = 0; i < objKeys.length; i++) {
		let requiredLetters: string;
		
		
		// if 'all words' on a custom layout, don't add letters from the dictionary, because 
		// level 7 contains the whole alphabet, and the user might not have asigned every letter to
		// a key. Instead, this level should be the same as the previous, just with every letter required
		if(currentLayout != "custom" || i != 6){
			requiredLetters = levelDictionaries[currentLayout]['lvl'+(i+1)]+punctuation;
			includedLetters += letterDictionary[objKeys[i]];
		}else {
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
function handleCorrectWord(): void {
	let promptElement = getPromptElement();

	// make sure no 'incorrect' styling still exists
	(input as HTMLElement).style.color = 'black';

	//remove the first word from the answer string
	answerWordArray.shift();

	if(promptElement.children[0].children.length-1 == 0 || wordIndex >= promptElement.children[0].children.length-1){
		console.log('new line ' + promptElement);
		lineIndex++;
		
		// when we reach the end of a line, generate a new one IF 
		// we are more than  2 lines from from the end. This ensures that
		// no extra words are generated when we near the end of the test

		addLineToPrompt();

		//make the first line of the prompt transparent
		if(!wordScrollingMode){
			promptElement.removeChild(promptElement.children[0]);
			wordIndex = -1;
		}
	}

	let cur = document.querySelector('#id' + (score+1));

	if(wordScrollingMode) {
		deleteLatestWord = true;
		// update display
		promptElement.classList.add('smoothScroll');
		// set the offset value of the next word
		promptOffset += (promptElement.children[0].children[0] as HTMLElement).offsetWidth;
		// move prompt left
		promptElement.style.left = '-' + promptOffset+ 'px';		
		// make already typed words transparent
		(promptElement.children[0].firstChild as HTMLElement).style.opacity = '0';
	}else {
		// if in paragraph mode, increase word index
		wordIndex++;
	}


	// save the correct answer to a variable before removing it 
	// from the answer string
	correctAnswer = answerWordArray[0];

}

// updates the numerator and denominator of the scoretext on 
// the document
function updateScoreText(): void {
	scoreText.innerHTML = ++score + "/" + scoreMax;
}

function resetTimeText(): void {
	timeText.innerHTML = minutes + 'm :' + seconds + ' s';
}

// removes currentLevel styles from all buttons. Use every time the 
// level is changed
function clearCurrentLevelStyle(): void {
	for(let button of buttons) {
		button.classList.remove('currentLevel');
	}
}
