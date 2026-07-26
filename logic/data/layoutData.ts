import {
	contributedAlphabets,
	contributedLayoutMaps,
	contributedLayoutNames,
	contributedLevelDictionaries,
} from "./generated/contributedData.js";

export var alphabet = "abcdefghijklmnopqrstuvwxyz";
export var armenianAlphabet = contributedAlphabets.armenian;

export type LevelDictionary = Record<string, string>;
export type ShiftLayer = "default" | Record<string, string>;
export interface LayoutMap {
	shiftLayer: ShiftLayer;
	[key: string]: string | ShiftLayer;
}

export var layoutNames: Record<string, string> = {
	custom: "Custom",
	...contributedLayoutNames,
};

export function getKeyLetter(layoutMap: LayoutMap, keyCode: string): string {
	const value = layoutMap[keyCode];
	return typeof value === "string" ? value : "";
}

export function getShiftInputLetter(
	layoutMap: LayoutMap,
	keyCode: string,
): string {
	if (layoutMap.shiftLayer === "default") {
		return getKeyLetter(layoutMap, keyCode).toUpperCase();
	}
	return layoutMap.shiftLayer[keyCode] ?? "";
}

export function getShiftDisplayLetter(
	layoutMap: LayoutMap,
	keyCode: string,
): string {
	if (layoutMap.shiftLayer === "default") {
		return "";
	}
	return layoutMap.shiftLayer[keyCode] ?? "";
}

export function getEditableShiftLayer(
	layoutMap: LayoutMap,
): Record<string, string> {
	if (layoutMap.shiftLayer === "default") {
		layoutMap.shiftLayer = {};
	}
	return layoutMap.shiftLayer;
}

export var levelDictionaries: Record<string, LevelDictionary> = {
	custom: {
		lvl1: "",
		lvl2: "",
		lvl3: "",
		lvl4: "",
		lvl5: "",
		lvl6: "",
		lvl7: alphabet,
	},
	...contributedLevelDictionaries,
};

export var layoutMaps: Record<string, LayoutMap> = {
	custom: {
		Minus: " ",
		Equal: " ",
		KeyQ: " ",
		KeyW: " ",
		KeyE: " ",
		KeyR: " ",
		KeyT: " ",
		KeyY: " ",
		KeyU: " ",
		KeyI: " ",
		KeyO: " ",
		KeyP: " ",
		BracketLeft: " ",
		BracketRight: " ",
		Backslash: " ",
		KeyA: " ",
		KeyS: " ",
		KeyD: " ",
		KeyF: " ",
		KeyG: " ",
		KeyH: " ",
		KeyJ: " ",
		KeyK: " ",
		KeyL: " ",
		Semicolon: " ",
		Quote: " ",
		KeyZ: " ",
		KeyX: " ",
		KeyC: " ",
		KeyV: " ",
		KeyB: " ",
		KeyN: " ",
		KeyM: " ",
		Comma: " ",
		Period: " ",
		Slash: " ",
		shiftLayer: "default",
	},
	...contributedLayoutMaps,
};
