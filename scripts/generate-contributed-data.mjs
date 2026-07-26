import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(
	path.dirname(fileURLToPath(import.meta.url)),
	"..",
);
const shouldWrite = !process.argv.includes("--check");
const layoutDir = path.join(repoRoot, "data", "layouts");
const wordDir = path.join(repoRoot, "data", "words");
const outputFile = path.join(
	repoRoot,
	"logic",
	"data",
	"generated",
	"contributedData.ts",
);

async function readJsonFiles(directory) {
	const filenames = await readdir(directory);
	const jsonFilenames = filenames
		.filter((filename) => filename.endsWith(".json"))
		.sort();
	return Promise.all(
		jsonFilenames.map(async (filename) => ({
			filename,
			data: JSON.parse(await readFile(path.join(directory, filename), "utf8")),
		})),
	);
}

function assertString(value, fieldName, filename) {
	if (typeof value !== "string" || value.length === 0) {
		throw new Error(`${filename}: ${fieldName} must be a non-empty string`);
	}
}

function assertId(value, filename) {
	assertString(value, "id", filename);
	if (!/^[a-z0-9][a-z0-9-]*$/.test(value)) {
		throw new Error(
			`${filename}: id must use lowercase letters, digits, and hyphens`,
		);
	}
}

function assertStringRecord(value, fieldName, filename) {
	if (!value || typeof value !== "object" || Array.isArray(value)) {
		throw new Error(`${filename}: ${fieldName} must be an object`);
	}

	for (const [key, recordValue] of Object.entries(value)) {
		if (typeof recordValue !== "string") {
			throw new Error(`${filename}: ${fieldName}.${key} must be a string`);
		}
	}
}

function assertWords(value, filename) {
	if (
		!Array.isArray(value) ||
		value.length === 0 ||
		value.some((word) => typeof word !== "string" || word.length === 0)
	) {
		throw new Error(`${filename}: words must be a non-empty string array`);
	}
}

function assertLevels(value, filename) {
	assertStringRecord(value, "levels", filename);
	for (let level = 1; level <= 7; level++) {
		const levelName = `lvl${level}`;
		if (typeof value[levelName] !== "string") {
			throw new Error(`${filename}: levels.${levelName} must be a string`);
		}
	}
}

function validateLayoutDefinition({ filename, data }) {
	assertId(data.id, filename);
	assertString(data.name, "name", filename);
	assertString(data.alphabet, "alphabet", filename);
	assertLevels(data.levels, filename);
	assertStringRecord(data.layout, "layout", filename);

	if (
		data.shiftLayer !== "default" &&
		!(
			data.shiftLayer &&
			typeof data.shiftLayer === "object" &&
			!Array.isArray(data.shiftLayer)
		)
	) {
		throw new Error(`${filename}: shiftLayer must be "default" or an object`);
	}

	if (data.shiftLayer !== "default") {
		assertStringRecord(data.shiftLayer, "shiftLayer", filename);
	}
}

function validateWordDefinition({ filename, data }) {
	assertId(data.id, filename);
	assertString(data.alphabetExtras, "alphabetExtras", filename);
	assertWords(data.words, filename);
}

function assertUniqueIds(definitions, definitionType) {
	const filenamesById = new Map();
	for (const { filename, data } of definitions) {
		const existingFilename = filenamesById.get(data.id);
		if (existingFilename) {
			throw new Error(
				`${filename}: duplicate ${definitionType} id "${data.id}" also used by ${existingFilename}`,
			);
		}

		filenamesById.set(data.id, filename);
	}
}

function propertyName(key) {
	return /^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key);
}

function toTs(value, depth = 0) {
	const indent = "\t".repeat(depth);
	const childIndent = "\t".repeat(depth + 1);

	if (typeof value === "string") {
		if (value.includes('"') && !value.includes("'")) {
			return `'${value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n")}'`;
		}

		return JSON.stringify(value);
	}

	if (Array.isArray(value)) {
		if (value.length === 0) {
			return "[]";
		}

		const items = value
			.map((item) => `${childIndent}${toTs(item, depth + 1)},`)
			.join("\n");
		return `[\n${items}\n${indent}]`;
	}

	if (value && typeof value === "object") {
		const entries = Object.entries(value);
		if (entries.length === 0) {
			return "{}";
		}

		const properties = entries
			.map(
				([key, propertyValue]) =>
					`${childIndent}${propertyName(key)}: ${toTs(propertyValue, depth + 1)},`,
			)
			.join("\n");
		return `{\n${properties}\n${indent}}`;
	}

	return JSON.stringify(value);
}

const layoutDefinitions = await readJsonFiles(layoutDir);
const wordDefinitions = await readJsonFiles(wordDir);

layoutDefinitions.forEach(validateLayoutDefinition);
wordDefinitions.forEach(validateWordDefinition);
assertUniqueIds(layoutDefinitions, "layout");
assertUniqueIds(wordDefinitions, "words");

const alphabets = Object.fromEntries(
	layoutDefinitions.map(({ data }) => [data.id, data.alphabet]),
);
const layoutNames = Object.fromEntries(
	layoutDefinitions.map(({ data }) => [data.id, data.name]),
);
const levelDictionaries = Object.fromEntries(
	layoutDefinitions.map(({ data }) => [data.id, data.levels]),
);
const layoutMaps = Object.fromEntries(
	layoutDefinitions.map(({ data }) => [
		data.id,
		{ ...data.layout, shiftLayer: data.shiftLayer },
	]),
);
const wordSources = Object.fromEntries(
	wordDefinitions.map(({ data }) => {
		const alphabet = alphabets[data.id];
		if (!alphabet) {
			throw new Error(`${data.id}: words definition has no matching layout`);
		}

		return [
			data.id,
			{
				alphabet: `${alphabet}${data.alphabetExtras}`,
				words: data.words,
			},
		];
	}),
);

const output = `// Generated by scripts/generate-contributed-data.mjs. Do not edit by hand.
import type { LayoutMap, LevelDictionary } from "../layoutData.js";

type ContributedWordSource = { alphabet: string; words: string[] };

export const contributedAlphabets: Record<string, string> = ${toTs(alphabets)};

export const contributedLayoutNames: Record<string, string> = ${toTs(layoutNames)};

export const contributedLevelDictionaries: Record<string, LevelDictionary> = ${toTs(levelDictionaries)};

export const contributedLayoutMaps: Record<string, LayoutMap> = ${toTs(layoutMaps)};

export const contributedWordSources: Record<string, ContributedWordSource> = ${toTs(wordSources)};
`;

await mkdir(path.dirname(outputFile), { recursive: true });
if (shouldWrite) {
	await writeFile(outputFile, output);
}
