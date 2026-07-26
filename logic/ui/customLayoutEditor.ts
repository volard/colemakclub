import { init } from "../app.js";
import {
	getEditableShiftLayer,
	getKeyLetter,
	type LayoutMap,
	type LevelDictionary,
	layoutMaps,
	levelDictionaries,
} from "../data/layoutData.js";
import { qs, qsa } from "../dom/dom.js";
import {
	customInput,
	customUIKeyInput,
	discardButton,
	openUIButton,
	saveButton,
} from "../dom/elements.js";
import { isSpecialKey } from "../session/specialKeys.js";
import { state } from "../session/state.js";
import { updateCheatsheetStyling } from "./keyboardDisplay.js";

type InputKeyDirection = "left" | "right" | "up" | "down";

const keyDirections: Record<string, InputKeyDirection> = {
	ArrowDown: "down",
	ArrowLeft: "left",
	ArrowRight: "right",
	ArrowUp: "up",
};

function keyLabel(key: Element): HTMLElement {
	return key.children[0] as HTMLElement;
}

function selectedInputKey(): Element | null {
	return document.querySelector(".selectedInputKey");
}

function eventElementTarget(event: Event): Element | null {
	return event.target instanceof Element ? event.target : null;
}

function requireSelectedInputKey(): Element {
	return qs(".selectedInputKey");
}

function keyMapCode(key: Element): string {
	return key.id.replace("custom", "").replace("shift", "");
}

function keyLetter(key: Element): string {
	return keyLabel(key).innerHTML;
}

function currentCustomLevelName(): string {
	return qs(".currentCustomUILevel").innerHTML;
}

function renderCustomKeyLetter(key: Element, letter: string): void {
	const label = document.createElement("span");
	label.classList.add("letter");
	label.textContent = letter;
	key.replaceChildren(label);
	key.classList.toggle("active", letter !== " ");
}

function refreshCustomKeyActives(levelName: string): void {
	const levelLetters = levelDictionaries.custom[levelName] ?? "";
	for (const key of qsa(".cKey")) {
		const letter = keyLabel(key).innerHTML;
		key.classList.toggle(
			"active",
			letter !== "" && levelLetters.includes(letter),
		);
	}
}

function keyRow(key: Element): Element | null {
	return key.parentElement;
}

function keyPositionInRow(key: Element): number {
	const row = keyRow(key);
	if (!row) {
		return -1;
	}

	const keys = Array.from(row.children);
	return keys.indexOf(key);
}

function childElement(parent: Element | null, index: number): Element | null {
	return parent?.children.item(index) ?? null;
}

function verticalKey(
	currentKey: Element,
	direction: "up" | "down",
): Element | null {
	const row = keyRow(currentKey);
	const keyPosition = keyPositionInRow(currentKey);
	if (!row || keyPosition < 0) {
		return null;
	}

	const targetRow =
		direction === "up" ? row.previousElementSibling : row.nextElementSibling;
	return childElement(targetRow, keyPosition);
}

function normalizeNavigationTarget(
	targetKey: Element,
	currentKey: Element,
): Element {
	const row = keyRow(currentKey);
	if (targetKey.classList.contains("finalKey")) {
		return currentKey;
	}

	if (targetKey.classList.contains("rowEnd")) {
		return childElement(row?.nextElementSibling ?? null, 1) ?? currentKey;
	}

	if (targetKey.classList.contains("rowStart")) {
		return childElement(row?.previousElementSibling ?? null, 11) ?? currentKey;
	}

	return targetKey;
}

function cloneLayoutMap(layoutMap: LayoutMap): LayoutMap {
	return {
		...layoutMap,
		shiftLayer:
			layoutMap.shiftLayer === "default"
				? "default"
				: { ...layoutMap.shiftLayer },
	};
}

function cloneLevelDictionary(
	levelDictionary: LevelDictionary,
): LevelDictionary {
	return { ...levelDictionary };
}

function addLetterToLevels(levelName: string, letter: string): void {
	levelDictionaries.custom[levelName] += letter;
	levelDictionaries.custom.lvl7 += letter;
}

// given a key object, k, remove a value of the letter on k from all levels
function removeKeyFromLevels(k: Element): void {
	const letter = keyLetter(k);
	for (const lvl of Object.keys(levelDictionaries.custom)) {
		levelDictionaries.custom[lvl] = levelDictionaries.custom[lvl].replace(
			letter,
			"",
		);
	}
}

function clearCustomKeyMapping(k: Element): void {
	const keyCode = keyMapCode(k);
	layoutMaps.custom[keyCode] = " ";
	getEditableShiftLayer(layoutMaps.custom)[keyCode] = " ";
}

function assignCustomKey(k: Element, letter: string, levelName: string): void {
	if (k.id) {
		const keyCode = keyMapCode(k);
		if (!state.shiftDown) {
			layoutMaps.custom[keyCode] = letter;
		}

		getEditableShiftLayer(layoutMaps.custom)[keyCode] = letter.toUpperCase();
	}

	addLetterToLevels(levelName, letter);
}

function deleteCustomKey(k: Element): void {
	if (k.id) {
		clearCustomKeyMapping(k);
	}
	removeKeyFromLevels(k);
}

function isDeleteInput(e: KeyboardEvent): boolean {
	return e.key === "Backspace" || e.key === "Delete";
}

// listener for custom layout ui open button
openUIButton.addEventListener("click", () => {
	startCustomKeyboardEditing();
});

// called whenever a user opens the custom editor. Sets correct displays and saves an initial state
// of the keyboard to refer back to if the user wants to discard changes
export function startCustomKeyboardEditing(): void {
	state.initialCustomKeyboardState = cloneLayoutMap(layoutMaps.custom);
	state.initialCustomLevelsState = cloneLevelDictionary(
		levelDictionaries.custom,
	);
	// customInput.style.display = 'flex';
	customInput.style.transform = "scaleX(1)";
	const k = qs(".defaultSelectedKey");
	selectInputKey(k);
}

// selects an input key on the custom keyboard and applies the correct styling
function selectInputKey(k: Element): void {
	// clear previous styling
	clearSelectedInput();

	k.classList.add("selectedInputKey");
	if (keyLabel(k).innerHTML === "") {
		keyLabel(k).innerHTML = "_";
	}
	keyLabel(k).classList.add("pulse");
	customUIKeyInput.focus();
}

// listener for the custom layout ui 'done' button
saveButton.addEventListener("click", () => {
	customInput.style.transform = "scaleX(0)";
	// remove active class from current key
	clearSelectedInput();
	init();
});

// listener for the custom layout ui 'done' button
discardButton.addEventListener("click", () => {
	customInput.style.transform = "scaleX(0)";
	// remove active class from current key
	clearSelectedInput();

	// load the old layout to revert changes, aka discard changes
	loadCustomLayout(state.initialCustomKeyboardState);
	loadCustomLevels(state.initialCustomLevelsState);

	init();
});

document.addEventListener(
	"click",
	(e) => {
		const target = eventElementTarget(e);
		if (!target) {
			return;
		}

		let k = target.closest(".cKey");
		if (k) {
			selectInputKey(k);
		}

		k = target.closest(".customUILevelButton");

		// listener for customUILevelButtons
		if (k) {
			// remove styling from other buttons
			const currentSelectedLevel = qs(".currentCustomUILevel");
			currentSelectedLevel.classList.remove("currentCustomUILevel");

			// add styling to selected button
			customUIKeyInput.focus();
			k.classList.add("currentCustomUILevel");

			// remove styling from all keys that don't correspond with selected level button
			// add styling to keys that correspond with selected level button
			refreshCustomKeyActives(k.innerHTML);
		}
	},
	false,
);

// listener for custom input field. Updates on any input, clearing the current selected
// input key, and setting the new value
customUIKeyInput.addEventListener("keydown", (e) => {
	const k = requireSelectedInputKey();

	// if there was already a value for this key, remove it from all levels
	if (keyLetter(k) !== "_") {
		removeKeyFromLevels(k);
	}

	// if key entered is not shift, control, space, caps, enter, backspace, escape,
	// or delete, left or right arrows, update dom element and key mapping value
	if (!isSpecialKey(e) && e.key !== "Delete") {
		const currentUILev = currentCustomLevelName();
		keyLabel(k).innerHTML = e.key;

		// // if we are not already on shift layer, add to dom element shift layer
		// if(!state.shiftDown) {
		// 	// qs('#shift' + k.id).children[0].innerHTML = e.key.toUpperCase();
		// }
		k.classList.add("active");

		assignCustomKey(k, e.key, currentUILev);

		// this updates the main keyboard in real time. Could be ommited if performance needs a boost
		updateCheatsheetStyling(state.currentLevel);

		// switch to next input key
		switchSelectedInputKey("right");
	} else if (isDeleteInput(e)) {
		// switchSelectedInputKey('left');
		// if backspace, remove letter from the ui element and the keyboard map
		keyLabel(k).innerHTML = "_";
		k.classList.remove("active");

		// remove deleted letter from keymapping and levels
		if (k.id) {
			deleteCustomKey(k);
		}
	} else if (keyDirections[e.key]) {
		switchSelectedInputKey(keyDirections[e.key]);
	}

	// clear input field
	customUIKeyInput.value = "";
});

// sets the custom keyboard layout to be equal to the json parameter passed in
function loadCustomLayout(newCustomLayout: LayoutMap): void {
	layoutMaps.custom = cloneLayoutMap(newCustomLayout);
	state.keyboardMap = layoutMaps.custom;

	const customKeys = qsa(".cKey");
	// load letters onto the custom ui input keyboard
	customKeys.forEach((cKey) => {
		const currentKeyName = cKey.id.substring(6);
		// if the value of the new layout key is not undefined, set it to the corresponding dom element
		const currentKeyLetter = getKeyLetter(state.keyboardMap, currentKeyName);
		if (currentKeyLetter) {
			renderCustomKeyLetter(cKey, currentKeyLetter);
		}
	});
}

// sets the custom levels to be equal to the json parameter passed in
function loadCustomLevels(newCustomLevels: LevelDictionary): void {
	levelDictionaries.custom = cloneLevelDictionary(newCustomLevels);
	state.letterDictionary = levelDictionaries.custom;
}

// switches the focus to the next input key, determined by the direction parameter
// Parameter is either left, right, up, or down
function switchSelectedInputKey(direction: InputKeyDirection): void {
	const currentKey = requireSelectedInputKey();
	let nextKey: Element | null = null;
	if (direction === "right") {
		nextKey = currentKey.nextElementSibling;
	} else if (direction === "left") {
		nextKey = currentKey.previousElementSibling;
	} else if (direction === "up") {
		nextKey = verticalKey(currentKey, "up");
	} else if (direction === "down") {
		nextKey = verticalKey(currentKey, "down");
	}

	if (!nextKey) {
		return;
	}

	const k = normalizeNavigationTarget(nextKey, currentKey);
	selectInputKey(k);
}

// remove 'selectedInputKey' from any keys previously clicked
export function clearSelectedInput(): void {
	const k = selectedInputKey();
	if (k) {
		k.classList.remove("selectedInputKey");
		keyLabel(k).classList.remove("pulse");
		if (keyLabel(k).innerHTML === "_") {
			keyLabel(k).innerHTML = "";
		}
	}
}
