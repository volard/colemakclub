// the string of text that shows the words for the user to type
var promptElement 		= qs<HTMLElement>('.prompt'),
//
scoreText 		= qs<HTMLElement>('#scoreText'),
//
timeText 		= qs<HTMLElement>('#timeText'),
//
resetButton 	= qs<HTMLElement>('#resetButton'),
//
accuracyText 	= qs<HTMLElement>('#accuracyText'),
//
wpmText 		= qs<HTMLElement>('#wpmText'),
//
testResults 	= qs<HTMLElement>('#testResults'),
//
input 			= qs<HTMLInputElement>('#userInput'),
// the main typing area
inputKeyboard 	= qs<HTMLElement>('#inputKeyboard'),
// keyboard layout customization ui
inputShiftKeyboard = qs<HTMLElement>('#inputShiftKeyboard');
