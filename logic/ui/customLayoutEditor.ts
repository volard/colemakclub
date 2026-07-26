import { init } from "../app.js";
import {
	getEditableShiftLayer,
	getKeyLetter,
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

// listener for custom layout ui open button
openUIButton.addEventListener("click", () => {
	startCustomKeyboardEditing();
});

// called whenever a user opens the custom editor. Sets correct displays and saves an initial state
// of the keyboard to refer back to if the user wants to discard changes
export function startCustomKeyboardEditing() {
	state.initialCustomKeyboardState = Object.assign({}, layoutMaps["custom"]);
	state.initialCustomLevelsState = Object.assign(
		{},
		levelDictionaries["custom"],
	);
	// customInput.style.display = 'flex';
	customInput.style.transform = "scaleX(1)";
	const k = qs(".defaultSelectedKey");
	selectInputKey(k);
}

// selects an input key on the custom keyboard and applies the correct styling
function selectInputKey(k) {
	// clear previous styling
	clearSelectedInput();

	k.classList.add("selectedInputKey");
	if (k.children[0].innerHTML === "") {
		k.children[0].innerHTML = "_";
	}
	k.children[0].classList.add("pulse");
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

	console.log(levelDictionaries.custom);

	init();
});

document.addEventListener(
	"click",
	(e) => {
		const target = e.target as Element;
		let k = target.closest(".cKey");
		if (k) {
			// change focus to the customUIKeyInput field
			customUIKeyInput.focus();

			// remove 'selectedInputKey' from any keys previously clicked
			clearSelectedInput();

			k.classList.add("selectedInputKey");
			if (k.children[0].innerHTML === "") {
				k.children[0].innerHTML = "_";
			}
			k.children[0].classList.add("pulse");
		}

		k = target.closest(".customUILevelButton");

		// listener for customUILevelButtons
		if (k) {
			// remove styling from other buttons
			let currentSelectedLevel = qs(".currentCustomUILevel");
			if (currentSelectedLevel) {
				currentSelectedLevel.classList.remove("currentCustomUILevel");
			}

			// add styling to selected button
			customUIKeyInput.focus();
			k.classList.add("currentCustomUILevel");
			// set new dom element
			currentSelectedLevel = qs(".currentCustomUILevel");

			// remove styling from all keys that don't correspond with selected level button
			// add styling to keys that correspond with selected level button
			const allCKeys = qsa(".cKey");
			for (const n of allCKeys) {
				if (
					n.children[0].innerHTML !== "" &&
					levelDictionaries["custom"][currentSelectedLevel.innerHTML].includes(
						n.children[0].innerHTML,
					)
				) {
					n.classList.add("active");
				} else {
					n.classList.remove("active");
				}
			}
		}
	},
	false,
);

// listener for custom input field. Updates on any input, clearing the current selected
// input key, and setting the new value
customUIKeyInput.addEventListener("keydown", (e) => {
	const k = qs(".selectedInputKey");

	// if there was already a value for this key, remove it from all levels
	if (k.children[0].innerHTML !== "_") {
		removeKeyFromLevels(k);
	}

	// if key entered is not shift, control, space, caps, enter, backspace, escape,
	// or delete, left or right arrows, update dom element and key mapping value
	if (!isSpecialKey(e) && e.keyCode !== 46) {
		const currentUILev = qs(".currentCustomUILevel").innerHTML;
		k.children[0].innerHTML = e.key;

		// // if we are not already on shift layer, add to dom element shift layer
		// if(!state.shiftDown) {
		// 	// qs('#shift' + k.id).children[0].innerHTML = e.key.toUpperCase();
		// }
		k.classList.add("active");

		// new keyMapping Data
		if (k.id) {
			let keyCode = k.id.toString().replace("custom", "");
			keyCode = keyCode.toString().replace("shift", "");
			if (!state.shiftDown) {
				layoutMaps.custom[keyCode] = e.key;
			}

			getEditableShiftLayer(layoutMaps.custom)[keyCode] = e.key.toUpperCase();
		}

		//new levels data
		levelDictionaries["custom"][currentUILev] += e.key;
		levelDictionaries["custom"]["lvl7"] += e.key;
		//console.log('new key ' + currentUILev + e.key);

		// associate the key element with the current selected level

		// this updates the main keyboard in real time. Could be ommited if performance needs a boost
		updateCheatsheetStyling(state.currentLevel);

		// switch to next input key
		switchSelectedInputKey("right");
	} else if (e.keyCode === 8 || e.keyCode === 46) {
		// switchSelectedInputKey('left');
		// if backspace, remove letter from the ui element and the keyboard map
		k.children[0].innerHTML = "_";
		k.classList.remove("active");
		getEditableShiftLayer(layoutMaps.custom)[k.id] = " ";

		// remove deleted letter from keymapping and levels
		if (k.id) {
			//console.log('key added to mapping ' + e.key);
			layoutMaps.custom[k.id] = " ";
			removeKeyFromLevels(k);
		}
	} else if (e.keyCode === 37) {
		switchSelectedInputKey("left");
	} else if (e.keyCode === 39) {
		console.log("right");
		switchSelectedInputKey("right");
	} else if (e.keyCode === 38) {
		console.log("up");
		switchSelectedInputKey("up");
	} else if (e.keyCode === 40) {
		console.log("down");
		switchSelectedInputKey("down");
	}

	// clear input field
	customUIKeyInput.value = "";
});

// given a key object, k, remove a value of the letter on k from all levels
function removeKeyFromLevels(k) {
	const lvls = Object.keys(levelDictionaries["custom"]);
	for (const lvl of lvls) {
		const keyCode = k.id.toString().replace("custom", "");
		//console.log(levelDictionaries.custom.lvl[keyCode]);
		// replace any instances of letter previously found on key
		levelDictionaries["custom"][lvl] = levelDictionaries["custom"][lvl].replace(
			k.children[0].innerHTML,
			"",
		);
		// replace mapping for letter previously found on key
		layoutMaps["custom"][keyCode] = " ";
	}
}

// sets the custom keyboard layout to be equal to the json parameter passed in
function loadCustomLayout(newCustomLayout) {
	console.log("new layout");
	layoutMaps.custom = Object.assign({}, newCustomLayout);
	state.keyboardMap = layoutMaps.custom;

	const customKeys = qsa(".cKey");
	// load letters onto the custom ui input keyboard
	customKeys.forEach((cKey) => {
		const currentKeyName = cKey.id.substring(6);
		// console.log(currentKeyName);

		// if the value of the new layout key is not undefined, set it to the corresponding dom element
		const currentKeyLetter = getKeyLetter(state.keyboardMap, currentKeyName);
		if (currentKeyLetter) {
			// if key is blank, remove active styling
			if (currentKeyLetter === " ") {
				cKey.classList.remove("active");
			}
			cKey.innerHTML =
				`
				<span class='letter'>` +
				currentKeyLetter +
				`</span>
			`;
		}
	});
}

// sets the custom levels to be equal to the json parameter passed in
function loadCustomLevels(newCustomLevels) {
	levelDictionaries.custom = Object.assign({}, newCustomLevels);
	state.letterDictionary = levelDictionaries["custom"];
}

// switches the focus to the next input key, determined by the direction parameter
// Parameter is either left, right, up, or down
function switchSelectedInputKey(direction) {
	let k: Element; // the key to jump to
	if (direction === "right") {
		k = qs(".selectedInputKey").nextElementSibling;
	} else if (direction === "left") {
		k = qs(".selectedInputKey").previousElementSibling;
	} else if (direction === "up") {
		let keyPosition = 0;
		const currentKey = qs(".selectedInputKey");
		for (let i = 0; i < currentKey.parentElement.children.length; i++) {
			if (currentKey.parentElement.children[i] === currentKey) {
				console.log(`found! ${i}`);
				keyPosition = i;
				break;
			}
		}
		k =
			qs(".selectedInputKey").parentElement.previousElementSibling.children[
				keyPosition
			];
	} else if (direction === "down") {
		let keyPosition = 0;
		const currentKey = qs(".selectedInputKey");
		for (let i = 0; i < currentKey.parentElement.children.length; i++) {
			if (currentKey.parentElement.children[i] === currentKey) {
				console.log(`found! ${i}`);
				keyPosition = i;
				break;
			}
		}
		k =
			qs(".selectedInputKey").parentElement.nextElementSibling.children[
				keyPosition
			];
	}

	if (k.classList.contains("finalKey")) {
		//if last valid key on keyboard, don't change keysz
		k = qs(".selectedInputKey");
	} else if (k.classList.contains("rowEnd")) {
		// if last valid key on row, move down a row
		k = qs(".selectedInputKey").parentElement.nextElementSibling.children[1];
	} else if (k.classList.contains("rowStart")) {
		// if first valid key on row, move up a row
		k =
			qs(".selectedInputKey").parentElement.previousElementSibling.children[11];
	}

	clearSelectedInput();
	k.classList.add("selectedInputKey");
	if (k.children[0].innerHTML === "") {
		k.children[0].innerHTML = "_";
	}
	k.children[0].classList.add("pulse");
}

// remove 'selectedInputKey' from any keys previously clicked
export function clearSelectedInput() {
	const k = qs(".selectedInputKey");
	if (k) {
		k.classList.remove("selectedInputKey");
		k.children[0].classList.remove("pulse");
		console.log(k.children[0].innerHTML);
		if (k.children[0].innerHTML === "_") {
			k.children[0].innerHTML = "";
		}
	}
}
