type LevelId = 'lvl1' | 'lvl2' | 'lvl3' | 'lvl4' | 'lvl5' | 'lvl6' | 'lvl7';

type WordSource = {
	alphabet: string;
	words: string[];
};

declare var state: AppState;
declare var wordSources: {
	default: WordSource;
	armenian: WordSource;
};

var wordLists: Record<LevelId, string[]> = {
	lvl1: [],
	lvl2: [],
	lvl3: [],
	lvl4: [],
	lvl5: [],
	lvl6: [],
	lvl7: [],
};

var customList: string[] = [];

function getPosition(target: string, subString: string, n: number): number {
	return target.split(subString, n).join(subString).length;
}

function contains(target: string, pattern: string[]): boolean {
	let value = 0;
	pattern.forEach(function(letter) {
		value = value + Number(target.includes(letter));
	});
	return value >= 1;
}

function containsAll(target: string, pattern: string[]): boolean {
	let value = 0;
	pattern.forEach(function(letter) {
		value = value + Number(target.includes(letter));
	});
	return value >= pattern.length;
}

function clearLists(): void {

}

function generateList(lettersToInclude: string, requiredLetters: string): string[] {
	let sourceMap = wordSources as Record<string, WordSource>;
	let wordSource = sourceMap[state.currentLayout] || sourceMap.default;
	let alphabet = wordSource.alphabet;
	let sourceList = wordSource.words;
	let excludes: string[] = [];

	alphabet.split("").forEach((l) => {
		if (!lettersToInclude.includes(l)) {
			excludes.push(l);
		}
	});

	let wordList: string[] = [];

	sourceList.forEach((word) => {
		if (!contains(word.toLowerCase(), excludes) && contains(word, requiredLetters.split(''))) {
			wordList.push(word);
		}
	});

	return wordList;
}
