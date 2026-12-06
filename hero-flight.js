// Animate the existing artwork in 2D; leave its original tilt and scale intact.
const flight = document.querySelector('.hero-flight');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let artworkReady = false;

function stopFlight() {
  flight.classList.remove('is-flying', 'is-paused');
  flight.setAttribute('aria-label', "Replay the dark sculpture's starship flight");
}

function playFlight() {
  if (!artworkReady || motionPreference.matches || document.hidden || flight.classList.contains('is-flying')) return;
  flight.classList.add('is-flying');
  flight.setAttribute('aria-label', "Pause the dark sculpture's starship flight");
}

function updateMotionPreference() {
  flight.disabled = motionPreference.matches || !artworkReady;
  if (motionPreference.matches) stopFlight();
}

flight.addEventListener('click', () => {
  if (!flight.classList.contains('is-flying')) return playFlight();
  const paused = flight.classList.toggle('is-paused');
  flight.setAttribute('aria-label', `${paused ? 'Resume' : 'Pause'} the dark sculpture's starship flight`);
});
flight.addEventListener('animationend', event => {
  if (event.animationName === 'hero-flight-path' && event.target.classList.contains('hero-flight__echo--last')) stopFlight();
});
motionPreference.addEventListener('change', updateMotionPreference);
document.addEventListener('visibilitychange', () => { if (document.hidden) stopFlight(); });
flight.querySelector('.hero-flight__ship img').decode().then(() => {
  artworkReady = true;
  updateMotionPreference();
  playFlight();
}).catch(() => { flight.disabled = true; });
updateMotionPreference();
