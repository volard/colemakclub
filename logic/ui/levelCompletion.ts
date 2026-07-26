import { nextLevelButton } from "../dom/elements.js";
import { state } from "../session/state.js";

type ConfettiConfig = {
	position?: { x: number; y: number };
	count?: number;
	size?: number;
	velocity?: number;
	fade?: boolean;
	color?: string[] | number[];
};

declare global {
	interface Window {
		confetti?: (config?: ConfettiConfig) => void;
	}
}

function canAdvanceLevel(): boolean {
	return !state.fullSentenceMode && state.currentLevel < 7;
}

function prefersReducedMotion(): boolean {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function fireConfetti(): void {
	if (!window.confetti || prefersReducedMotion()) {
		return;
	}

	const y = Math.min(window.innerHeight * 0.38, 320);
	const colors = ["#00d9ff", "#b466ff", "#72f5a5", "#fff4c7"];
	const burst = (config: ConfettiConfig) => window.confetti?.(config);

	burst({
		position: { x: window.innerWidth * 0.5, y },
		count: 120,
		size: 1.15,
		velocity: 190,
		fade: true,
		color: colors,
	});

	window.setTimeout(() => {
		burst({
			position: { x: window.innerWidth * 0.22, y: y + 40 },
			count: 70,
			size: 0.9,
			velocity: 150,
			fade: true,
			color: colors,
		});
		burst({
			position: { x: window.innerWidth * 0.78, y: y + 40 },
			count: 70,
			size: 0.9,
			velocity: 150,
			fade: true,
			color: colors,
		});
	}, 140);

	window.setTimeout(() => {
		burst({
			position: { x: window.innerWidth * 0.5, y: y - 30 },
			count: 45,
			size: 0.65,
			velocity: 110,
			fade: true,
			color: colors,
		});
	}, 320);
}

export function hideLevelCompletionAction(): void {
	nextLevelButton.classList.add("noDisplay");
}

export function showLevelCompletionAction(): void {
	if (canAdvanceLevel()) {
		nextLevelButton.classList.remove("noDisplay");
	} else {
		hideLevelCompletionAction();
	}
}

export function celebratePerfectLevelCompletion(): void {
	fireConfetti();
	showLevelCompletionAction();
}
