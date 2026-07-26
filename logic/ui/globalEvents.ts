import { resetButton } from "../dom/elements.js";
import { reset } from "../session/gameSession.js";
import { closeMenu } from "./preferences.js";

export function startGlobalEvents(): void {
	// general click listener
	document.addEventListener(
		"click",
		(e) => {
			const target = e.target as Element;

			// close preference menu if click is anywhere other than the preference menu
			let k = target.closest(".preferenceMenu");
			if (!k) {
				k = target.closest(".preferenceButton");
			}
			if (!k) {
				closeMenu();
			}
		},
		false,
	);

	// resetButton listener
	resetButton.addEventListener("click", () => {
		console.log("reset button called");
		reset();
	});

	// fixes a small bug in mozilla
	document.addEventListener("keyup", (e) => {
		e.preventDefault();
		//console.log('prevented');
	});
}
