// jsdom has neither of these: svelte/motion asks for a media query when it is imported, and
// transitions are Web Animations. Here every animation finishes at once.
window.matchMedia = () => new EventTarget() as MediaQueryList;
Element.prototype.animate = () => {
  const animation = { cancel() {} } as Animation;
  queueMicrotask(() => animation.onfinish?.(new Event('finish') as AnimationPlaybackEvent));
  return animation;
};
