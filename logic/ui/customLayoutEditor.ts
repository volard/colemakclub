import { init } from "../app.js";
import {
	applyCustomLayoutDefinition,
	assignCustomKey,
	cloneLayoutMap,
	cloneLevelDictionary,
	createCustomLayoutDefinition,
	deleteCustomKey,
	loadCustomLayoutData,
	loadCustomLevelsData,
	parseCustomLayoutDefinition,
	saveCustomLayoutToStorage,
} from "../customLayout/customLayoutState.js";
import {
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
	exportLayoutButton,
	importLayoutButton,
	importLayoutInput,
	openUIButton,
	saveButton,
} from "../dom/elements.js";
import { isSpecialKey } from "../session/specialKeys.js";
import { state } from "../session/state.js";
import {
	clearSelectedInput,
	currentCustomLevelName,
	eventElementTarget,
	type InputKeyDirection,
	keyLabel,
	keyLetter,
	refreshCustomKeyActives,
	renderCustomKeyLetter,
	requireSelectedInputKey,
	selectInputKey,
	switchSelectedInputKey,
} from "./customEditorDom.js";
import { updateCheatsheetStyling } from "./keyboardDisplay.js";

const keyDirections: Record<string, InputKeyDirection> = {
	ArrowDown: "down",
	ArrowLeft: "left",
	ArrowRight: "right",
	ArrowUp: "up",
};

function keyMapCode(key: Element): string {
	return key.id.replace("custom", "").replace("shift", "");
}

function isDeleteInput(e: KeyboardEvent): boolean {
	return e.key === "Backspace" || e.key === "Delete";
}

function downloadJson(filename: string, data: unknown): void {
	const json = JSON.stringify(data, null, "\t");
	const blob = new Blob([`${json}\n`], { type: "application/json" });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	link.click();
	URL.revokeObjectURL(url);
}

function refreshCustomEditorFromState(): void {
	loadCustomLayout(layoutMaps.custom);
	refreshCustomKeyActives(
		levelDictionaries.custom[currentCustomLevelName()] ?? "",
	);
	updateCheatsheetStyling(state.currentLevel);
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

// listener for the custom layout ui 'done' button
saveButton.addEventListener("click", () => {
	customInput.style.transform = "scaleX(0)";
	// remove active class from current key
	clearSelectedInput();
	saveCustomLayoutToStorage();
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

exportLayoutButton.addEventListener("click", () => {
	downloadJson("custom-layout.json", createCustomLayoutDefinition());
	customUIKeyInput.focus();
});

importLayoutButton.addEventListener("click", () => {
	importLayoutInput.click();
});

importLayoutInput.addEventListener("change", () => {
	const file = importLayoutInput.files?.[0];
	if (!file) {
		return;
	}

	const reader = new FileReader();
	reader.addEventListener("load", () => {
		try {
			const definition = parseCustomLayoutDefinition(
				JSON.parse(String(reader.result)),
			);
			if (!definition) {
				throw new Error("Invalid custom layout JSON");
			}

			applyCustomLayoutDefinition(definition);
			saveCustomLayoutToStorage();
			refreshCustomEditorFromState();
			init();
		} catch (error) {
			alert(
				error instanceof Error ? error.message : "Invalid custom layout JSON",
			);
		} finally {
			importLayoutInput.value = "";
			customUIKeyInput.focus();
		}
	});
	reader.readAsText(file);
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
			refreshCustomKeyActives(levelDictionaries.custom[k.innerHTML] ?? "");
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
		deleteCustomKey(null, keyLetter(k));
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

		assignCustomKey(k.id ? keyMapCode(k) : null, e.key, currentUILev);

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
			deleteCustomKey(keyMapCode(k), keyLetter(k));
		}
	} else if (keyDirections[e.key]) {
		switchSelectedInputKey(keyDirections[e.key]);
	}

	// clear input field
	customUIKeyInput.value = "";
});

// sets the custom keyboard layout to be equal to the json parameter passed in
function loadCustomLayout(newCustomLayout: LayoutMap): void {
	loadCustomLayoutData(newCustomLayout);

	const customKeys = qsa(".cKey");
	// load letters onto the custom ui input keyboard
	customKeys.forEach((cKey) => {
		const currentKeyName = cKey.id.substring(6);
		// if the value of the new layout key is not undefined, set it to the corresponding dom element
		const currentKeyLetter = getKeyLetter(state.keyboardMap, currentKeyName);
		renderCustomKeyLetter(cKey, currentKeyLetter);
	});
}

// sets the custom levels to be equal to the json parameter passed in
function loadCustomLevels(newCustomLevels: LevelDictionary): void {
	loadCustomLevelsData(newCustomLevels);
}
