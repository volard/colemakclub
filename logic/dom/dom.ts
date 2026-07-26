export function qs<T extends Element = HTMLElement>(selector: string): T {
	const element = document.querySelector<T>(selector);
	if (!element) {
		throw new Error(`Missing required element: ${selector}`);
	}
	return element;
}

export function qsa<T extends Element = HTMLElement>(selector: string): T[] {
	return Array.from(document.querySelectorAll<T>(selector));
}

export function inputNumber(element: HTMLInputElement): number {
	return Number(element.value);
}

export function styleElement(element: Element): HTMLElement {
	return element as HTMLElement;
}
