// This talk only: reveal centres a slide by its scroll height, and a headline still growing would count as smaller.
// So the FIT TEXT slide is always measured with its headline at full size.
document.querySelectorAll('h2.grow-to-fit').forEach(h => {
  const slide = h.closest('section'), tall = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollHeight').get;
  Object.defineProperty(slide, 'scrollHeight', { configurable: true, get() {
    const running = h.getAnimations().map(a => [a, a.currentTime]);
    running.forEach(([a]) => { a.currentTime = a.effect.getComputedTiming().endTime; });
    const height = tall.call(slide);
    running.forEach(([a, t]) => { a.currentTime = t; });
    return height;
  } });
});
