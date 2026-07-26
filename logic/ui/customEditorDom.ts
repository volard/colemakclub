import { qs, qsa } from "../dom/dom.js";
import { customUIKeyInput } from "../dom/elements.js";

export type InputKeyDirection = "left" | "right" | "up" | "down";

export function keyLabel(key: Element): HTMLElement {
	return key.children[0] as HTMLElement;
}

export function keyLetter(key: Element): string {
	return keyLabel(key).innerHTML;
}

function selectedInputKey(): Element | null {
	return document.querySelector(".selectedInputKey");
}

export function eventElementTarget(event: Event): Element | null {
	return event.target instanceof Element ? event.target : null;
}

export function requireSelectedInputKey(): Element {
	return qs(".selectedInputKey");
}

export function currentCustomLevelName(): string {
	return qs(".currentCustomUILevel").innerHTML;
}

export function renderCustomKeyLetter(key: Element, letter: string): void {
	const label = document.createElement("span");
	label.classList.add("letter");
	label.textContent = letter;
	key.replaceChildren(label);
	key.classList.toggle("active", letter !== "" && letter !== " ");
}

export function refreshCustomKeyActives(levelLetters: string): void {
	for (const key of qsa(".cKey")) {
		const letter = keyLetter(key);
		key.classList.toggle(
			"active",
			letter !== "" && levelLetters.includes(letter),
		);
	}
}

function keyRow(key: Element): Element | null {
	return key.parentElement;
}

function keyPositionInRow(key: Element): number {
	const row = keyRow(key);
	if (!row) {
		return -1;
	}

	const keys = Array.from(row.children);
	return keys.indexOf(key);
}

function childElement(parent: Element | null, index: number): Element | null {
	return parent?.children.item(index) ?? null;
}

function verticalKey(
	currentKey: Element,
	direction: "up" | "down",
): Element | null {
	const row = keyRow(currentKey);
	const keyPosition = keyPositionInRow(currentKey);
	if (!row || keyPosition < 0) {
		return null;
	}

	const targetRow =
		direction === "up" ? row.previousElementSibling : row.nextElementSibling;
	return childElement(targetRow, keyPosition);
}

function normalizeNavigationTarget(
	targetKey: Element,
	currentKey: Element,
): Element {
	const row = keyRow(currentKey);
	if (targetKey.classList.contains("finalKey")) {
		return currentKey;
	}

	if (targetKey.classList.contains("rowEnd")) {
		return childElement(row?.nextElementSibling ?? null, 1) ?? currentKey;
	}

	if (targetKey.classList.contains("rowStart")) {
		return childElement(row?.previousElementSibling ?? null, 11) ?? currentKey;
	}

	return targetKey;
}

// selects an input key on the custom keyboard and applies the correct styling
export function selectInputKey(k: Element): void {
	clearSelectedInput();

	k.classList.add("selectedInputKey");
	if (keyLetter(k) === "") {
		keyLabel(k).innerHTML = "_";
	}
	keyLabel(k).classList.add("pulse");
	customUIKeyInput.focus();
}

// switches the focus to the next input key, determined by the direction parameter
export function switchSelectedInputKey(direction: InputKeyDirection): void {
	const currentKey = requireSelectedInputKey();
	let nextKey: Element | null = null;
	if (direction === "right") {
		nextKey = currentKey.nextElementSibling;
	} else if (direction === "left") {
		nextKey = currentKey.previousElementSibling;
	} else if (direction === "up") {
		nextKey = verticalKey(currentKey, "up");
	} else if (direction === "down") {
		nextKey = verticalKey(currentKey, "down");
	}

	if (!nextKey) {
		return;
	}

	const k = normalizeNavigationTarget(nextKey, currentKey);
	selectInputKey(k);
}

// remove 'selectedInputKey' from any keys previously clicked
export function clearSelectedInput(): void {
	const k = selectedInputKey();
	if (k) {
		k.classList.remove("selectedInputKey");
		keyLabel(k).classList.remove("pulse");
		if (keyLetter(k) === "_") {
			keyLabel(k).innerHTML = "";
		}
	}
}
