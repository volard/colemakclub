type ClickSoundBank = {
	sounds: HTMLAudioElement[];
	counter: number;
};

const errorSound = new Audio("sound/error.wav");

const clickSounds: ClickSoundBank[] = [
	{
		sounds: [
			new Audio("sound/click1.wav"),
			new Audio("sound/click1.wav"),
		],
		counter: 0,
	},
	{
		sounds: [
			new Audio("sound/click2.wav"),
			new Audio("sound/click2.wav"),
		],
		counter: 0,
	},
	{
		sounds: [
			new Audio("sound/click3.wav"),
			new Audio("sound/click3.wav"),
		],
		counter: 0,
	},
	{
		sounds: [
			new Audio("sound/click4.wav"),
			new Audio("sound/click4.wav"),
		],
		counter: 0,
	},
	{
		sounds: [
			new Audio("sound/click5.wav"),
			new Audio("sound/click5.wav"),
		],
		counter: 0,
	},
	{
		sounds: [
			new Audio("sound/click6.wav"),
			new Audio("sound/click6.wav"),
		],
		counter: 0,
	},
];

export function playClickSound(): void {
	if (!state.playSoundOnClick) return;

	const rand = Math.floor(Math.random() * clickSounds.length);
	const randomSound = clickSounds[rand];

	// Duplicated sounds prevent a fresh click from cutting off the previous one.
	randomSound.counter++;
	if (randomSound.counter === randomSound.sounds.length) randomSound.counter = 0;

	randomSound.sounds[randomSound.counter].currentTime = 0;
	randomSound.sounds[randomSound.counter].play();
}

export function playErrorSound(): void {
	if (!state.playSoundOnError) return;
	errorSound.currentTime = 0;
	errorSound.play();
}
import { state } from '../session/state.js';
