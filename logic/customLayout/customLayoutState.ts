import {
	getEditableShiftLayer,
	type LayoutMap,
	type LevelDictionary,
	layoutMaps,
	levelDictionaries,
} from "../data/layoutData.js";
import { state } from "../session/state.js";

export function cloneLayoutMap(layoutMap: LayoutMap): LayoutMap {
	return {
		...layoutMap,
		shiftLayer:
			layoutMap.shiftLayer === "default"
				? "default"
				: { ...layoutMap.shiftLayer },
	};
}

export function cloneLevelDictionary(
	levelDictionary: LevelDictionary,
): LevelDictionary {
	return { ...levelDictionary };
}

function addLetterToLevels(levelName: string, letter: string): void {
	levelDictionaries.custom[levelName] += letter;
	levelDictionaries.custom.lvl7 += letter;
}

function removeLetterFromLevels(letter: string): void {
	for (const lvl of Object.keys(levelDictionaries.custom)) {
		levelDictionaries.custom[lvl] = levelDictionaries.custom[lvl].replace(
			letter,
			"",
		);
	}
}

function clearCustomKeyMapping(keyCode: string): void {
	layoutMaps.custom[keyCode] = " ";
	getEditableShiftLayer(layoutMaps.custom)[keyCode] = " ";
}

export function assignCustomKey(
	keyCode: string | null,
	letter: string,
	levelName: string,
): void {
	if (keyCode) {
		if (!state.shiftDown) {
			layoutMaps.custom[keyCode] = letter;
		}

		getEditableShiftLayer(layoutMaps.custom)[keyCode] = letter.toUpperCase();
	}

	addLetterToLevels(levelName, letter);
}

export function deleteCustomKey(keyCode: string | null, letter: string): void {
	if (keyCode) {
		clearCustomKeyMapping(keyCode);
	}
	removeLetterFromLevels(letter);
}

export function loadCustomLayoutData(newCustomLayout: LayoutMap): void {
	layoutMaps.custom = cloneLayoutMap(newCustomLayout);
	state.keyboardMap = layoutMaps.custom;
}

export function loadCustomLevelsData(newCustomLevels: LevelDictionary): void {
	levelDictionaries.custom = cloneLevelDictionary(newCustomLevels);
	state.letterDictionary = levelDictionaries.custom;
}
