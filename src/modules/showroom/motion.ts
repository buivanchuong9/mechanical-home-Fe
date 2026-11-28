import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** Scoped to the showroom route; all observers and inline styles are reverted on unmount. */
export function startShowroomMotion(): () => void {
  const root = document.querySelector<HTMLElement>('.showroom');
  if (!root) return () => {};
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const hero = root.querySelector('[data-hero-content]');
    if (hero) gsap.from(hero.children, { y: 22, opacity: 0, stagger: 0.12, duration: 0.8, ease: 'power2.out', clearProps: 'transform,opacity' });
    root.querySelectorAll<HTMLElement>('[data-reveal], [data-image-reveal]').forEach(element => {
      // Keep initially visible content accessible and avoid hiding it after a slow import.
      if (element.getBoundingClientRect().top <= window.innerHeight) return;
      const isImage = element.hasAttribute('data-image-reveal');
      gsap.from(element, {
        y: isImage ? 32 : 28,
        opacity: 0,
        duration: isImage ? 1 : 0.75,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: element, start: 'top 88%', once: true },
      });
    });
  }, root);
  return () => media.revert();
}
