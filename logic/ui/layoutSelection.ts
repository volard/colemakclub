import { init } from "../app.js";
import { layoutNames } from "../data/layoutData.js";
import { qs } from "../dom/dom.js";
import {
	buttons,
	input,
	keyboard,
	layout,
	mappingStatusButton,
	mappingStatusText,
} from "../dom/elements.js";
import { reset } from "../session/gameSession.js";
import {
	parseKeyboardType,
	parseLayoutName,
	state,
	writeBooleanSetting,
} from "../session/state.js";
import { clearCurrentLevelStyle } from "../session/trainer.js";
import { updateCheatsheetStyling, updateLayoutUI } from "./keyboardDisplay.js";

const preferredLayoutOrder = [
	"colemak",
	"colemakdh",
	"tarmak",
	"tarmakdh",
	"azerty",
	"dvorak",
	"lefthandeddvorak",
	"qwerty",
	"workman",
	"canary",
	"armenian",
	"custom",
];

function orderedLayoutIds(): string[] {
	const knownIds = new Set(Object.keys(layoutNames));
	const preferredIds = preferredLayoutOrder.filter((layoutId) =>
		knownIds.delete(layoutId),
	);
	return preferredIds.concat(Array.from(knownIds).sort());
}

function syncLayoutOptions(): void {
	layout.replaceChildren();

	for (const layoutId of orderedLayoutIds()) {
		const option = document.createElement("option");
		option.value = layoutId;
		option.textContent = layoutNames[layoutId];
		layout.append(option);
	}
}

syncLayoutOptions();

// listens for layout change
layout.addEventListener("change", () => {
	state.currentLayout = parseLayoutName(layout.value);
	localStorage.setItem("currentLayout", state.currentLayout);
	updateLayoutUI();
	// reset everything
	init();
});

// listens for keyboard change
keyboard.addEventListener("change", () => {
	state.currentKeyboard = parseKeyboardType(keyboard.value);
	localStorage.setItem("currentKeyboard", state.currentKeyboard);
	updateLayoutUI();
	// reset everything
	init();
});

// add event listeners to level buttons
for (const button of buttons) {
	const b = button;
	b.addEventListener("click", () => {
		const levelText = b.innerHTML.replace(/ /, "").toLowerCase();
		// int representation of level we are choosing
		let lev = Number(levelText[levelText.length - 1]);
		if (
			state.currentLayout === "tarmak" ||
			state.currentLayout === "tarmakdh"
		) {
			lev++;
		}
		if (b.innerHTML === "All Words") {
			lev = 7;
		} else if (b.innerHTML === "Full Sentences") {
			lev = 8;
		}
		switchLevel(lev);
	});
}

// switches to level
export function switchLevel(lev: number) {
	localStorage.setItem("currentLevel", String(lev));
	console.log(lev);
	// stop timer
	state.gameOn = false;

	// clear input field
	input.value = "";

	// clear highlighted buttons
	clearCurrentLevelStyle();
	// console.log('.lvl'+lev);
	qs(`.lvl${lev}`).classList.add("currentLevel");

	// set full sentence mode to true
	if (lev === 8) {
		state.fullSentenceMode = true;
	} else {
		state.fullSentenceMode = false;
	}

	if (lev === 8) {
		lev = 7;
	}

	// window[] here allows us to select the variable levelN, instead of
	// setting currentLevelList to a string
	state.currentLevel = lev;

	// reset everything
	reset();

	// take care of styling for the cheatsheet
	updateCheatsheetStyling(lev);
}

// listener for keyboard mapping toggle switch
mappingStatusButton.addEventListener("click", () => {
	if (localStorage.getItem("keyRemapping") === "true") {
		// change the status text
		mappingStatusText.innerText = "off";
		writeBooleanSetting("keyRemapping", false);
	} else {
		// change the status text
		mappingStatusText.innerText = "on";
		writeBooleanSetting("keyRemapping", true);
	}

	// change focus back to input
	input.focus();
});
