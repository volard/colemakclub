import { levelDictionaries } from "../data/layoutData.js";
import { wordSources } from "../data/wordData.js";

const customWordsStorageKey = "customWordDefinition";
const defaultAlphabetExtras = "',.-";

export interface CustomWordDefinition {
	id: string;
	alphabetExtras: string;
	words: string[];
}

function defaultCustomWordDefinition(): CustomWordDefinition {
	return {
		id: "custom",
		alphabetExtras: defaultAlphabetExtras,
		words: wordSources.default.words,
	};
}

function isStringArray(value: unknown): value is string[] {
	return (
		Array.isArray(value) &&
		value.length > 0 &&
		value.every((word) => typeof word === "string" && word.length > 0)
	);
}

export function parseCustomWordDefinition(
	value: unknown,
): CustomWordDefinition | null {
	if (!value || typeof value !== "object" || Array.isArray(value)) {
		return null;
	}

	const data = value as Record<string, unknown>;
	if (!isStringArray(data.words)) {
		return null;
	}

	return {
		id: typeof data.id === "string" && data.id ? data.id : "custom",
		alphabetExtras:
			typeof data.alphabetExtras === "string"
				? data.alphabetExtras
				: defaultAlphabetExtras,
		words: data.words,
	};
}

export function applyCustomWordDefinition(
	definition: CustomWordDefinition,
): void {
	wordSources.custom = {
		alphabet: `${levelDictionaries.custom.lvl7}${definition.alphabetExtras}`,
		words: definition.words,
	};
}

export function createCustomWordDefinition(): CustomWordDefinition {
	const customSource = wordSources.custom ?? wordSources.default;
	const levelAlphabet = levelDictionaries.custom.lvl7;
	const alphabetExtras = customSource.alphabet.startsWith(levelAlphabet)
		? customSource.alphabet.slice(levelAlphabet.length)
		: defaultAlphabetExtras;

	return {
		id: "custom",
		alphabetExtras,
		words: customSource.words,
	};
}

export function refreshCustomWordAlphabet(): void {
	applyCustomWordDefinition(createCustomWordDefinition());
}

export function saveCustomWordsToStorage(): void {
	localStorage.setItem(
		customWordsStorageKey,
		JSON.stringify(createCustomWordDefinition()),
	);
}

export function loadCustomWordsFromStorage(): boolean {
	const value = localStorage.getItem(customWordsStorageKey);
	if (!value) {
		applyCustomWordDefinition(defaultCustomWordDefinition());
		return false;
	}

	try {
		const definition = parseCustomWordDefinition(JSON.parse(value));
		if (!definition) {
			applyCustomWordDefinition(defaultCustomWordDefinition());
			return false;
		}

		applyCustomWordDefinition(definition);
		return true;
	} catch {
		applyCustomWordDefinition(defaultCustomWordDefinition());
		return false;
	}
}
