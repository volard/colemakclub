import { wordSources } from "../data/wordData.js";
import { state } from "./state.js";

type LevelId = "lvl1" | "lvl2" | "lvl3" | "lvl4" | "lvl5" | "lvl6" | "lvl7";

type WordSource = {
	alphabet: string;
	words: string[];
};

export var wordLists: Record<LevelId, string[]> = {
	lvl1: [],
	lvl2: [],
	lvl3: [],
	lvl4: [],
	lvl5: [],
	lvl6: [],
	lvl7: [],
};

export var customList: string[] = [];

export function getPosition(
	target: string,
	subString: string,
	n: number,
): number {
	return target.split(subString, n).join(subString).length;
}

export function contains(target: string, pattern: string[]): boolean {
	let value = 0;
	pattern.forEach((letter) => {
		value = value + Number(target.includes(letter));
	});
	return value >= 1;
}

export function containsAll(target: string, pattern: string[]): boolean {
	let value = 0;
	pattern.forEach((letter) => {
		value = value + Number(target.includes(letter));
	});
	return value >= pattern.length;
}

export function clearLists(): void {}

export function generateList(
	lettersToInclude: string,
	requiredLetters: string,
): string[] {
	const sourceMap = wordSources as Record<string, WordSource>;
	const wordSource = sourceMap[state.currentLayout] || sourceMap.default;
	const alphabet = wordSource.alphabet;
	const sourceList = wordSource.words;
	const excludes: string[] = [];

	alphabet.split("").forEach((l) => {
		if (!lettersToInclude.includes(l)) {
			excludes.push(l);
		}
	});

	const wordList: string[] = [];

	sourceList.forEach((word) => {
		if (
			!contains(word.toLowerCase(), excludes) &&
			contains(word, requiredLetters.split(""))
		) {
			wordList.push(word);
		}
	});

	return wordList;
}
