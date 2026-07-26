var specialKeyCodes: number[] = [
	8, 9, 13, 16, 17, 18, 19, 20, 27, 30, 32, 33, 34, 35, 36, 37, 38, 39, 40, 44,
	45, 46, 91, 92, 93, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122,
	123, 144, 145, 224, 225,
]; // list of all keycodes for keys we typically want to ignore
var specialKeyNames: string[] = [
	"Break",
	"CapsLock",
	"Delete",
	"End",
	"GroupNext",
	"Home",
	"Insert",
	"PageDown",
	"PageUp",
	"Pause",
	"PauseBreak",
	"PrintScreen",
	"Process",
	"ScrollLock",
];

export function isSpecialKey(e: KeyboardEvent): boolean {
	return (
		specialKeyCodes.includes(e.keyCode) ||
		specialKeyNames.includes(e.key) ||
		/^F\d+$/.test(e.key)
	);
}
