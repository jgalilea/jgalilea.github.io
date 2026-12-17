// Marks the menu link of the section currently on screen with `aria-current="true"`:
// the last section whose top has passed the middle of the viewport, or the last one at the
// bottom of the page.

export function highlightCurrentSection(links: Iterable<HTMLAnchorElement>) {
  const navLinks = [...links];
  const blocks = navLinks.map((link) => document.getElementById(link.hash.slice(1))?.closest('section, footer'));

  let ticking = false;
  function highlight() {
    ticking = false;
    const middle = innerHeight / 2;
    const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let current = -1;
    blocks.forEach((block, i) => {
      if (block && block.getBoundingClientRect().top <= middle) current = i;
    });
    if (atBottom) current = blocks.length - 1;
    navLinks.forEach((link, i) => link.setAttribute('aria-current', String(i === current)));
  }

  addEventListener(
    'scroll',
    () => {
      if (!ticking) requestAnimationFrame(highlight);
      ticking = true;
    },
    { passive: true },
  );
  addEventListener('resize', highlight);
  highlight();
}
