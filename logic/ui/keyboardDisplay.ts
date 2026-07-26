import {
	getKeyLetter,
	getShiftDisplayLetter,
	layoutMaps,
	levelDictionaries,
} from "../data/layoutData.js";
import { qs, qsa } from "../dom/dom.js";
import {
	customInput,
	customUIKeyInput,
	keyboardDisplayToggle,
	openUIButton,
	showCheatsheetButton,
} from "../dom/elements.js";
import { ansiDivs, isoDivs, orthoDivs } from "../dom/keyboardDivs.js";
import { state } from "../session/state.js";
import { startCustomKeyboardEditing } from "./customLayoutEditor.js";

export function updateCheatsheetVisibility(): void {
	const cheatsheet = qs(".cheatsheet");
	const cheatsheetContainer = qs(".cheatsheetContainer");

	if (state.showCheatsheet) {
		cheatsheet.classList.remove("noDisplay");
		cheatsheetContainer.classList.remove("noDisplay");
		keyboardDisplayToggle.setAttribute("aria-pressed", "true");
	} else {
		cheatsheet.classList.add("noDisplay");
		cheatsheetContainer.classList.add("noDisplay");
		keyboardDisplayToggle.setAttribute("aria-pressed", "false");
	}
	showCheatsheetButton.checked = state.showCheatsheet;
}

export function updateLayoutUI(): void {
	switch (state.currentKeyboard) {
		case "ansi":
			qs(".cheatsheet").innerHTML = ansiDivs;
			layoutMaps.colemakdh.KeyZ = "x";
			layoutMaps.colemakdh.KeyX = "c";
			layoutMaps.colemakdh.KeyC = "d";
			layoutMaps.colemakdh.KeyV = "v";
			layoutMaps.colemakdh.KeyB = "z";

			layoutMaps.tarmakdh.KeyZ = "x";
			layoutMaps.tarmakdh.KeyX = "c";
			layoutMaps.tarmakdh.KeyC = "d";
			layoutMaps.tarmakdh.KeyV = "v";
			layoutMaps.tarmakdh.KeyB = "z";
			levelDictionaries.tarmakdh.lvl1 = "qwagv";
			levelDictionaries.tarmakdh.lvl3 = "ftbzxc";

			layoutMaps.canary.KeyZ = "j";
			layoutMaps.canary.KeyX = "v";
			layoutMaps.canary.KeyC = "d";
			layoutMaps.canary.KeyV = "g";
			layoutMaps.canary.KeyB = "q";
			layoutMaps.canary.KeyN = "m";
			layoutMaps.canary.KeyG = "b";
			layoutMaps.canary.KeyH = "f";
			layoutMaps.canary.KeyT = "k";
			layoutMaps.canary.KeyU = "x";
			break;
		case "iso":
			qs(".cheatsheet").innerHTML = isoDivs;
			layoutMaps.colemakdh.IntlBackslash = "z";
			layoutMaps.colemakdh.KeyZ = "x";
			layoutMaps.colemakdh.KeyX = "c";
			layoutMaps.colemakdh.KeyC = "d";
			layoutMaps.colemakdh.KeyV = "v";
			delete layoutMaps.colemakdh.KeyB;

			layoutMaps.tarmakdh.IntlBackslash = "z";
			layoutMaps.tarmakdh.KeyZ = "x";
			layoutMaps.tarmakdh.KeyX = "c";
			layoutMaps.tarmakdh.KeyC = "d";
			layoutMaps.tarmakdh.KeyV = "v";
			delete layoutMaps.tarmakdh.KeyB;
			levelDictionaries.tarmakdh.lvl1 = "qwagv";
			levelDictionaries.tarmakdh.lvl3 = "ftbzxc";

			layoutMaps.canary.IntlBackslash = "q";
			layoutMaps.canary.KeyZ = "j";
			layoutMaps.canary.KeyX = "v";
			layoutMaps.canary.KeyC = "d";
			layoutMaps.canary.KeyV = "g";
			delete layoutMaps.canary.KeyB;
			layoutMaps.canary.KeyN = "m";
			layoutMaps.canary.KeyG = "b";
			layoutMaps.canary.KeyH = "f";
			layoutMaps.canary.KeyT = "k";
			layoutMaps.canary.KeyU = "x";
			break;
		case "ortho":
			qs(".cheatsheet").innerHTML = orthoDivs;
			layoutMaps.colemakdh.KeyZ = "z";
			layoutMaps.colemakdh.KeyX = "x";
			layoutMaps.colemakdh.KeyC = "c";
			layoutMaps.colemakdh.KeyV = "d";
			layoutMaps.colemakdh.KeyB = "v";

			layoutMaps.tarmakdh.KeyZ = "z";
			layoutMaps.tarmakdh.KeyX = "x";
			layoutMaps.tarmakdh.KeyC = "c";
			layoutMaps.tarmakdh.KeyV = "d";
			layoutMaps.tarmakdh.KeyB = "v";
			levelDictionaries.tarmakdh.lvl1 = "qwagzxc";
			levelDictionaries.tarmakdh.lvl3 = "ftbv";

			layoutMaps.canary.KeyZ = "q";
			layoutMaps.canary.KeyX = "j";
			layoutMaps.canary.KeyC = "v";
			layoutMaps.canary.KeyV = "d";
			layoutMaps.canary.KeyB = "k";
			layoutMaps.canary.KeyN = "x";
			layoutMaps.canary.KeyG = "g";
			layoutMaps.canary.KeyH = "m";
			layoutMaps.canary.KeyT = "b";
			layoutMaps.canary.KeyU = "f";
			break;
	}

	if (state.currentLayout === "custom") {
		openUIButton.style.display = "block";
		startCustomKeyboardEditing();
	} else {
		customInput.style.transform = "translate(-50%, -50%) scaleX(0)";
		openUIButton.style.display = "none";
	}

	for (let i = 1; i <= 6; i++) {
		if (
			state.currentLayout === "tarmak" ||
			state.currentLayout === "tarmakdh"
		) {
			qs(`.lvl${i}`).innerHTML = `Step ${i - 1}`;
		} else {
			qs(`.lvl${i}`).innerHTML = `Level ${i}`;
		}
	}

	state.keyboardMap = layoutMaps[state.currentLayout];
	console.log(state.currentLayout);
	console.log(state.currentKeyboard);
	state.letterDictionary = levelDictionaries[state.currentLayout];

	if (state.currentLayout === "custom") {
		customUIKeyInput.focus();
	}
}

export function updateCheatsheetStyling(level: number): void {
	const allKeys = qsa(".key");
	for (const n of allKeys) {
		n.classList.add("inactive");
		n.classList.remove("active");
		n.classList.remove("homeRow");
		n.classList.remove("currentLevelKeys");
		n.classList.remove("punctuation");
		n.innerHTML = `
			<span class='letter'></span>
		`;

		const objKeys = Object.keys(state.letterDictionary);
		const showOnlyCurrentLevelKeys =
			state.currentLayout === "armenian" && level < 7;

		for (let i = 0; i < level; i++) {
			const letter = getKeyLetter(state.keyboardMap, n.id);
			const shiftLetter = getShiftDisplayLetter(state.keyboardMap, n.id);

			const lettersToCheck =
				state.letterDictionary[objKeys[i]] + state.punctuation;
			const displayLetter = getDisplayLetter(
				letter,
				shiftLetter,
				lettersToCheck,
			);

			const matchesLetter = letter !== "" && lettersToCheck.includes(letter);
			const matchesShiftLetter =
				shiftLetter !== "" && lettersToCheck.includes(shiftLetter);

			if (matchesLetter || matchesShiftLetter) {
				if (showOnlyCurrentLevelKeys && i < level - 1) {
					continue;
				}
				n.innerHTML =
					`
					<span class='letter'>` +
					displayLetter +
					`</span>
				`;
				n.classList.remove("inactive");
				if (state.punctuation.includes(displayLetter)) {
					n.classList.remove("active");
					n.classList.add("punctuation");
				} else if (i === 0) {
					n.classList.add("homeRow");
				} else if (i === 6) {
					// all words selected
				} else if (i === level - 1) {
					n.classList.remove("active");
					n.classList.add("currentLevelKeys");
				} else {
					n.classList.add("active");
				}
			}
		}
	}
}

function getDisplayLetter(
	letter: string,
	shiftLetter: string,
	lettersToCheck: string,
): string {
	if (lettersToCheck.includes(letter)) {
		return letter;
	}
	if (shiftLetter && lettersToCheck.includes(shiftLetter)) {
		return shiftLetter;
	}
	return "";
}
