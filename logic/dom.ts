function qs<T extends Element = HTMLElement>(selector: string): T {
	let element = document.querySelector<T>(selector);
	if(!element) {
		throw new Error(`Missing required element: ${selector}`);
	}
	return element;
}

function qsa<T extends Element = HTMLElement>(selector: string): T[] {
	return Array.from(document.querySelectorAll<T>(selector));
}

function inputNumber(element: HTMLInputElement): number {
	return Number(element.value);
}

function styleElement(element: Element): HTMLElement {
	return element as HTMLElement;
}
