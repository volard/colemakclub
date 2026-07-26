import { promptElement } from "../dom/elements.js";
import { state } from "./state.js";
import { generateLine } from "./trainer.js";

export function removeLatestPromptWord(): void {
	promptElement.classList.remove("smoothScroll");
	// delete last line fromt promptElement and set the offset back to 0
	const firstPromptLine = promptElement.firstChild as HTMLElement;
	firstPromptLine.removeChild(firstPromptLine.firstChild as ChildNode);
	if (firstPromptLine.children.length == 0) {
		promptElement.removeChild(firstPromptLine);
	}
	state.promptOffset = 0;
	promptElement.style.left = "-" + state.promptOffset + "px";
	state.deleteLatestWord = false;
}

// generates a new line, adds it to promptElement, and to state.answerWordArray
export function addLineToPrompt(): void {
	const lineToAdd = generateLine(
		state.scoreMax - state.score - state.answerWordArray.length - 1,
	);
	state.answerString += lineToAdd;
	promptElement.innerHTML += convertLineToHTML(lineToAdd);
	state.answerWordArray = state.answerWordArray.concat(lineToAdd.split(" "));
}

// takes an array of letter and turns them into html elements representing lines
// and words. These will be used as the promptElement, which can then be styled accordingly
export function convertLineToHTML(letters: string): string {
	let promptString = "";

	promptString =
		"<span class='line'><span class='word' id='id" + state.idCount + "'>";
	// loop through all letters in promptElement
	for (let i = 0; i <= letters.length; i++) {
		//console.log(letters[i]);

		// if last word in the list, close out the final word span tag
		if (i == letters.length) {
			promptString += "</span> </span>";
			state.idCount++;
		} else if (letters[i] == " ") {
			// if letter is a space, that means we have a new word
			//console.log('new word');
			state.idCount++;
			promptString += " </span>";
			promptString += "<span class='word' id='id" + state.idCount + "'>";
		} else {
			promptString += `<span>` + letters[i] + `</span>`;
		}
	}
	return promptString;
}
