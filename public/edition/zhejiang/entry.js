// The public language switch navigates between the two static URLs.
// Initialise the interactive photo essays in English before the switch takes over.
if (location.pathname.startsWith('/en/')) document.querySelector('.language').click()
