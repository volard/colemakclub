import {
	type LayoutMap,
	type LevelDictionary,
	layoutMaps,
	levelDictionaries,
} from "../data/layoutData.js";

export type KeyboardType = "ansi" | "iso" | "ortho";
export type CustomKeyboardState = LayoutMap;
export type CustomLevelsState = LevelDictionary;

export interface AppState {
	promptOffset: number;
	score: number;
	scoreMax: number;
	seconds: number;
	minutes: number;
	gameOn: boolean;
	correct: number;
	errors: number;
	currentLevel: number;
	correctAnswer: string;
	letterIndex: number;
	onlyLower: boolean;
	answerString: string;
	currentLayout: string;
	currentKeyboard: KeyboardType;
	keyboardMap: LayoutMap;
	letterDictionary: LevelDictionary;
	shiftDown: boolean;
	fullSentenceMode: boolean;
	fullSentenceModeEnabled: boolean;
	requireBackspaceCorrection: boolean;
	timeLimitMode: boolean;
	wordScrollingMode: boolean;
	showCheatsheet: boolean;
	playSoundOnClick: boolean;
	playSoundOnError: boolean;
	deleteFirstLine: boolean;
	deleteLatestWord: boolean;
	sentenceStartIndex: number;
	sentenceEndIndex: number;
	lineLength: number;
	lineIndex: number;
	wordIndex: number;
	idCount: number;
	answerWordArray: string[];
	answerLetterArray: string[];
	punctuation: string;
	requiredLetters: string[];
	initialCustomKeyboardState: CustomKeyboardState;
	initialCustomLevelsState: CustomLevelsState;
}

export function readBooleanSetting(
	key: string,
	defaultValue: boolean,
): boolean {
	const value = localStorage.getItem(key);
	return value === null ? defaultValue : value === "true";
}

export function writeBooleanSetting(key: string, value: boolean): void {
	localStorage.setItem(key, String(value));
}

export function readNumberSetting(key: string, defaultValue: number): number {
	const value = Number(localStorage.getItem(key));
	return Number.isFinite(value) && value > 0 ? value : defaultValue;
}

export function readLayoutSetting(): string {
	const value = localStorage.getItem("currentLayout") || "colemak";
	return parseLayoutName(value);
}

export function parseLayoutName(value: string): string {
	return layoutMaps[value] ? value : "colemak";
}

export function readKeyboardSetting(): KeyboardType {
	const value = localStorage.getItem("currentKeyboard");
	return parseKeyboardType(value);
}

export function parseKeyboardType(value: string | null): KeyboardType {
	return value === "iso" || value === "ortho" || value === "ansi"
		? value
		: "ansi";
}

export function createInitialState(): AppState {
	const currentLayout = readLayoutSetting();
	return {
		promptOffset: 0,
		score: 0,
		scoreMax: readNumberSetting("scoreMax", 50),
		seconds: 0,
		minutes: 0,
		gameOn: false,
		correct: 0,
		errors: 0,
		currentLevel: readNumberSetting("currentLevel", 1),
		correctAnswer: "",
		letterIndex: 0,
		onlyLower: readBooleanSetting("onlyLower", true),
		answerString: "",
		currentLayout,
		currentKeyboard: readKeyboardSetting(),
		keyboardMap: layoutMaps[currentLayout],
		letterDictionary: levelDictionaries[currentLayout],
		shiftDown: false,
		fullSentenceMode: false,
		fullSentenceModeEnabled: readBooleanSetting(
			"fullSentenceModeEnabled",
			false,
		),
		requireBackspaceCorrection: readBooleanSetting(
			"requireBackspaceCorrection",
			true,
		),
		timeLimitMode: readBooleanSetting("timeLimitMode", false),
		wordScrollingMode: readBooleanSetting("wordScrollingMode", true),
		showCheatsheet: readBooleanSetting("showCheatsheet", true),
		playSoundOnClick: readBooleanSetting("playSoundOnClick", false),
		playSoundOnError: readBooleanSetting("playSoundOnError", false),
		deleteFirstLine: false,
		deleteLatestWord: false,
		sentenceStartIndex: -1,
		sentenceEndIndex: 0,
		lineLength: 23,
		lineIndex: 0,
		wordIndex: 0,
		idCount: 0,
		answerWordArray: [],
		answerLetterArray: [],
		punctuation: localStorage.getItem("punctuation") || "",
		requiredLetters: [],
		initialCustomKeyboardState: layoutMaps.custom,
		initialCustomLevelsState: levelDictionaries.custom,
	};
}

export var state = createInitialState();
