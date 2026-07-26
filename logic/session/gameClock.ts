import { input } from "../dom/elements.js";
import { state } from "./state.js";
import { endGame } from "./gameSession.js";
import { resetTimeText } from "./trainer.js";

export function startGameClock(): void {
	setInterval(() => {
		if (state.gameOn) {
			if (!state.timeLimitMode) {
				state.seconds++;
				if (state.seconds >= 60) {
					state.seconds = 0;
					state.minutes++;
				}
			} else {
				// clock counting down
				state.seconds--;
				if (state.seconds <= 0 && state.minutes <= 0) {
					endGame();
				}
				if (state.seconds < 0) {
					state.seconds = 59;
					state.minutes--;
				}
			}
			resetTimeText();
		}
	}, 1000);

	// starts the timer when there is any change to the input field
	input.addEventListener("keydown", () => {
		state.gameOn = true;
	});
}
