const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const words = Array.from(document.querySelectorAll(".word"));
let wordIndex = 0;
let wordTimer;
const letterTimers = new Set();

// Restore the original staggered, three-dimensional letter rotation.
words.forEach((word) => {
  const text = word.textContent;
  word.textContent = "";
  word.setAttribute("aria-label", text);
  Array.from(text).forEach((character) => {
    const letter = document.createElement("span");
    letter.className = "letter";
    letter.textContent = character;
    letter.setAttribute("aria-hidden", "true");
    word.append(letter);
  });
});
function scheduleLetter(callback, delay) {
  const timer = setTimeout(() => {
    letterTimers.delete(timer);
    callback();
  }, delay);
  letterTimers.add(timer);
}
function changeText() {
  const currentWord = words[wordIndex];
  const nextIndex = (wordIndex + 1) % words.length;
  const nextWord = words[nextIndex];
  currentWord.setAttribute("aria-hidden", "true");
  nextWord.setAttribute("aria-hidden", "false");
  Array.from(currentWord.children).forEach((letter, i) => {
    scheduleLetter(() => {
      letter.className = "letter out";
    }, i * 80);
  });
  nextWord.style.opacity = "1";
  Array.from(nextWord.children).forEach((letter, i) => {
    letter.className = "letter behind";
    scheduleLetter(
      () => {
        letter.className = "letter in";
      },
      340 + i * 80,
    );
  });
  wordIndex = nextIndex;
}
function updateWordAnimation() {
  clearInterval(wordTimer);
  letterTimers.forEach((timer) => clearTimeout(timer));
  letterTimers.clear();
  words.forEach((word, i) => {
    word.style.opacity = i === wordIndex ? "1" : "0";
    word.setAttribute("aria-hidden", String(i !== wordIndex));
    Array.from(word.children).forEach((letter) => {
      letter.className = "letter";
    });
  });
  if (!reducedMotion.matches && !document.hidden && words.length > 1) {
    changeText();
    wordTimer = setInterval(changeText, 3000);
  }
}
updateWordAnimation();
reducedMotion.addEventListener("change", updateWordAnimation);
document.addEventListener("visibilitychange", updateWordAnimation);
