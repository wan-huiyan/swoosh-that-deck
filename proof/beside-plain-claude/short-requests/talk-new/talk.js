// Small helpers for talk-new.html. Everything here supports one slide; the comments say which.

// ---- Chapter openers -------------------------------------------------------------------------
// Edit the chapter names and lists here. Each <section data-chapter="..."> in talk-new.html is drawn from this.
const CHAPTERS = [
  { id: 'write',   verb: 'Write',   items: [ 'Plain HTML', 'Markdown', 'Pretty code' ] },
  { id: 'move',    verb: 'Move',    items: [ 'Fragments', 'Auto-animate', 'Transitions' ] },
  { id: 'style',   verb: 'Style',   items: [ 'Themes', 'Fit text', 'Backgrounds' ] },
  { id: 'extend',  verb: 'Extend',  items: [ 'Lightbox', 'Live web pages', 'Your own code' ] },
  { id: 'present', verb: 'Present', items: [ 'Finding your way', 'Speaker view', 'Touch and PDF' ] }
];

document.querySelectorAll( '[data-chapter]' ).forEach( section => {
  const now = CHAPTERS.findIndex( c => c.id === section.dataset.chapter );
  const panels = CHAPTERS.map( ( c, i ) => i === now
    ? `<div class="panel open"><div class="inner"><h2>${c.verb}</h2><ul>${c.items.map( ( t, n ) => `<li style="--i:${n}">${t}</li>` ).join( '' )}</ul></div></div>`
    : `<div class="panel ${i < now ? 'done' : ''} ${i === now - 1 ? 'was' : ''}"><a class="spine plain" href="#/${c.id}" tabindex="-1"><span>${c.verb}</span></a></div>` );
  section.insertAdjacentHTML( 'afterbegin', `<div class="page"><div class="panels">${panels.join( '' )}</div></div>` );
} );

// ---- Start reveal.js -------------------------------------------------------------------------
const DEFAULT_TRANSITION = 'slide';

Reveal.initialize( {
  width: 1280, height: 720, margin: 0, center: false,
  controls: true, progress: true, hash: true, slideNumber: 'c/t',
  transition: DEFAULT_TRANSITION,
  scrollActivationWidth: null, // keep swiping on narrow phones, as the "Touch optimized" slide says
  pdfSeparateFragments: false, pdfMaxPagesPerSlide: 1,
  plugins: [ RevealZoom, RevealNotes, RevealSearch, RevealMarkdown, RevealHighlight ]
} ).then( () => document.fonts.ready.then( () => Reveal.layout() ) );

const onSlide = ( id, enter, leave ) => {
  Reveal.on( 'slidechanged', e => {
    if( e.previousSlide && e.previousSlide.id === id && leave ) leave( e );
    if( e.currentSlide.id === id && enter ) enter( e );
  } );
};

// ---- "Transition styles": the clicked style is used for the next slide change, then reset -------
const transitionButtons = document.querySelectorAll( '#transitions button' );
const pickTransition = name => {
  Reveal.configure( { transition: name } );
  transitionButtons.forEach( b => b.setAttribute( 'aria-pressed', b.dataset.transition === name ) );
};
transitionButtons.forEach( b => b.addEventListener( 'click', () => { pickTransition( b.dataset.transition ); b.blur(); } ) );
onSlide( 'transitions', null, () => setTimeout( () => {
  if( Reveal.getCurrentSlide().id !== 'transitions' ) pickTransition( DEFAULT_TRANSITION );
}, 1200 ) );

// ---- "Themes": swap the theme file, and put this talk's theme back on the way out --------------
const themeLink = document.getElementById( 'theme' );
const talkTheme = themeLink.getAttribute( 'href' );
const themeButtons = document.querySelectorAll( '#themes button' );
const pickTheme = href => {
  if( themeLink.getAttribute( 'href' ) !== href ) themeLink.setAttribute( 'href', href );
  themeButtons.forEach( b => b.setAttribute( 'aria-pressed', ( b.dataset.theme || talkTheme ) === href ) );
};
themeButtons.forEach( b => b.addEventListener( 'click', () => { pickTheme( b.dataset.theme || talkTheme ); b.blur(); } ) );
onSlide( 'themes', null, () => pickTheme( talkTheme ) );

// ---- "Global state": the spotlight follows the mouse -------------------------------------------
// It starts wide enough to read everything, and narrows when the mouse really moves.
let lastMouse = '';
onSlide( 'global-state', () => {
  document.body.classList.add( 'parked' );
  document.body.style.setProperty( '--mx', '40%' ); document.body.style.setProperty( '--my', '40%' );
} );
document.addEventListener( 'mousemove', e => {
  const at = e.clientX + ',' + e.clientY;
  if( at === lastMouse ) return;
  lastMouse = at;
  document.body.classList.remove( 'parked' );
  document.body.style.setProperty( '--mx', e.clientX + 'px' );
  document.body.style.setProperty( '--my', e.clientY + 'px' );
} );

// ---- "State events": the same code that is printed on the slide, plus a copy of the line on screen
Reveal.on( 'customevent', function() {
  console.log( '"customevent" has fired' );
  document.getElementById( 'console' ).insertAdjacentHTML( 'beforeend',
    `<div>"customevent" has fired <b>${new Date().toLocaleTimeString()}</b></div>` );
} );
onSlide( 'state-events', null, () => { document.getElementById( 'console' ).innerHTML = ''; } );

// ---- Links that jump away show a button that brings you back ------------------------------------
const pill = document.getElementById( 'back-pill' );
document.querySelectorAll( '.jump' ).forEach( a => a.addEventListener( 'click', () => {
  Reveal.on( 'slidechanged', function arrived() {
    Reveal.off( 'slidechanged', arrived );
    pill.classList.add( 'on' );
    Reveal.on( 'slidechanged', function left() { Reveal.off( 'slidechanged', left ); pill.classList.remove( 'on' ); } );
  } );
} ) );

// ---- Speaker view mock-up: a running clock -------------------------------------------------------
let clock;
onSlide( 'speaker-view', () => {
  const start = Date.now(), el = document.getElementById( 'clock' );
  clock = setInterval( () => { const s = Math.floor( ( Date.now() - start ) / 1000 ); el.textContent = `00:${String( Math.floor( s / 60 ) ).padStart( 2, '0' )}:${String( s % 60 ).padStart( 2, '0' )}`; }, 250 );
}, () => clearInterval( clock ) );

// ---- Safety on stage -----------------------------------------------------------------------------
// A clicker cannot press Esc, so "next" and "back" also close an open lightbox.
window.addEventListener( 'keydown', e => {
  const close = document.querySelector( '.r-overlay-preview .r-overlay-close' );
  if( close && [ 'ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp', ' ' ].includes( e.key ) ) {
    e.preventDefault(); e.stopImmediatePropagation(); close.click();
  }
}, true );
// Take the keyboard back from the embedded page as soon as its slide is left.
onSlide( 'iframe', null, () => { if( document.activeElement ) document.activeElement.blur(); window.focus(); } );
