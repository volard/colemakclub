import {
	getEditableShiftLayer,
	type LayoutMap,
	type LevelDictionary,
	layoutMaps,
	levelDictionaries,
} from "../data/layoutData.js";
import { state } from "../session/state.js";

const customLayoutStorageKey = "customLayoutDefinition";
const defaultCustomLayoutName = "Custom Layout";

export interface CustomLayoutDefinition {
	id: string;
	name: string;
	alphabet: string;
	levels: LevelDictionary;
	layout: Record<string, string>;
	shiftLayer: "default" | Record<string, string>;
}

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

function layoutMapFromDefinition(
	definition: CustomLayoutDefinition,
): LayoutMap {
	return {
		...definition.layout,
		shiftLayer: definition.shiftLayer,
	};
}

function layoutMapToDefinitionLayout(
	layoutMap: LayoutMap,
): Record<string, string> {
	const layout: Record<string, string> = {};
	for (const [key, value] of Object.entries(layoutMap)) {
		if (key !== "shiftLayer" && typeof value === "string") {
			layout[key] = value;
		}
	}

	return layout;
}

function stringRecord(value: unknown): Record<string, string> | null {
	if (!value || typeof value !== "object" || Array.isArray(value)) {
		return null;
	}

	const record: Record<string, string> = {};
	for (const [key, recordValue] of Object.entries(value)) {
		if (typeof recordValue !== "string") {
			return null;
		}

		record[key] = recordValue;
	}

	return record;
}

function hasLevelNames(levels: Record<string, string>): boolean {
	for (let level = 1; level <= 7; level++) {
		if (typeof levels[`lvl${level}`] !== "string") {
			return false;
		}
	}

	return true;
}

export function parseCustomLayoutDefinition(
	value: unknown,
): CustomLayoutDefinition | null {
	if (!value || typeof value !== "object" || Array.isArray(value)) {
		return null;
	}

	const data = value as Record<string, unknown>;
	const layout = stringRecord(data.layout);
	const levels = stringRecord(data.levels);
	if (!layout || !levels) {
		return null;
	}

	if (!hasLevelNames(levels)) {
		return null;
	}

	const shiftLayer =
		data.shiftLayer === "default" ? "default" : stringRecord(data.shiftLayer);
	if (!shiftLayer) {
		return null;
	}

	return {
		id: typeof data.id === "string" && data.id ? data.id : "custom",
		name:
			typeof data.name === "string" && data.name
				? data.name
				: defaultCustomLayoutName,
		alphabet: typeof data.alphabet === "string" ? data.alphabet : "",
		levels,
		layout,
		shiftLayer,
	};
}

export function createCustomLayoutDefinition(): CustomLayoutDefinition {
	return {
		id: "custom",
		name: defaultCustomLayoutName,
		alphabet: levelDictionaries.custom.lvl7,
		levels: cloneLevelDictionary(levelDictionaries.custom),
		layout: layoutMapToDefinitionLayout(layoutMaps.custom),
		shiftLayer:
			layoutMaps.custom.shiftLayer === "default"
				? "default"
				: { ...layoutMaps.custom.shiftLayer },
	};
}

export function applyCustomLayoutDefinition(
	definition: CustomLayoutDefinition,
): void {
	loadCustomLayoutData(layoutMapFromDefinition(definition));
	loadCustomLevelsData(definition.levels);
}

export function saveCustomLayoutToStorage(): void {
	localStorage.setItem(
		customLayoutStorageKey,
		JSON.stringify(createCustomLayoutDefinition()),
	);
}

export function loadCustomLayoutFromStorage(): boolean {
	const value = localStorage.getItem(customLayoutStorageKey);
	if (!value) {
		return false;
	}

	try {
		const definition = parseCustomLayoutDefinition(JSON.parse(value));
		if (!definition) {
			return false;
		}

		applyCustomLayoutDefinition(definition);
		return true;
	} catch {
		return false;
	}
}
