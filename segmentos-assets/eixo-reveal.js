// EIXO — animações de entrada ao rolar, compartilhadas pelas páginas de segmento.
// Mesma linguagem da página inicial: tudo se alinha ao eixo. Títulos sobem de uma linha de base
// mascarada, listas com linha se desenham da esquerda para a direita e as capturas de sites se abrem
// a partir da linha central. O conteúdo é visível por padrão: os estados iniciais só existem quando
// este script roda.
(() => {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const ease = 'expo.out';
  const settle = 'transform,opacity,visibility';
  // Plays once and stays; unlike `once: true`, safe when the page loads already scrolled past it.
  const at = (trigger, start = 'top 88%') => ({ trigger, start, toggleActions: 'play none none none' });
  const lift = { autoAlpha: 0, y: 18 };
  const baseline = { clipPath: 'inset(100% -6% -30% -6%)', yPercent: 40 };
  const risen = { clipPath: 'inset(-30% -6% -30% -6%)', yPercent: 0, ease, clearProps: 'clipPath,transform' };
  const fromAxis = { clipPath: 'inset(0% 50% 0% 50%)' };
  const alongAxis = { clipPath: 'inset(0% 100% 0% 0%)' };
  const opened = { clipPath: 'inset(0% 0% 0% 0%)', ease, clearProps: 'clipPath' };

  // Lists that arrive item by item. `drawn` lists carry a rule, so they are revealed along the axis.
  const lists = [
    { group: '.entries', items: ':scope > li', drawn: true },
    { group: '.ethics', items: ':scope > li', drawn: true },
    { group: '.projects', items: ':scope > .project' },
    { group: '.offers', items: ':scope > .offer-body' },
    { group: '.faq', items: ':scope > details' },
    { group: '.quote-form', items: '.field, .form-action' },
  ];
  const headings = () => $$('main .section h2').filter(heading => !heading.closest('dialog'));

  gsap.matchMedia().add({
    motion: '(prefers-reduced-motion: no-preference)',
    reduce: '(prefers-reduced-motion: reduce)',
  }, context => {
    if (!context.conditions.motion) {
      // Reduced motion: no travel, only a short fade so each block still arrives in reading order.
      const blocks = [...headings().map(heading => heading.parentElement), ...lists.flatMap(({ group }) => $$(group))];
      blocks.forEach(block => gsap.from(block, {
        autoAlpha: 0, duration: .3, ease: 'power1.out', clearProps: 'opacity,visibility', scrollTrigger: at(block, 'top 92%'),
      }));
      return;
    }

    // Hero: one arrival on load. The preview frame keeps the entrance the page already has.
    gsap.timeline()
      .from('.hero-copy .offer-label', { autoAlpha: 0, x: -14, duration: .5, ease, clearProps: settle })
      .fromTo('.hero-copy h1', baseline, { ...risen, duration: .85 }, .08)
      .from('.hero-copy > p:not(.offer-label)', { ...lift, duration: .7, ease, clearProps: settle }, .35)
      .from('.hero-actions > *', { ...lift, duration: .6, ease, stagger: .08, clearProps: settle }, .45);

    // Section openings: the heading rises from its baseline, then its supporting copy settles.
    headings().forEach(heading => {
      const intro = heading.parentElement;
      const rest = $$(':scope > p, :scope > .tablist', intro);
      const timeline = gsap.timeline({ scrollTrigger: at(intro) })
        .fromTo(heading, baseline, { ...risen, duration: .9 });
      if (rest.length) timeline.from(rest, { ...lift, duration: .65, ease, stagger: .08, clearProps: settle }, .3);
    });

    // Lists: ruled lists draw along the axis; the others arrive as a list.
    lists.forEach(({ group, items, drawn }) => $$(group).forEach(element => {
      const children = $$(items, element);
      if (!children.length) return;
      if (drawn) {
        gsap.fromTo(children, alongAxis, { ...opened, duration: .95, stagger: .1, scrollTrigger: at(element) });
      } else {
        gsap.from(children, { ...lift, duration: .7, ease, stagger: .08, clearProps: settle, scrollTrigger: at(element) });
      }
    }));

    // Site captures and the demo card open from their centre line.
    $$('.project-media, .sample-card').forEach(capture => gsap.fromTo(capture, fromAxis, {
      ...opened, duration: 1.05, scrollTrigger: at(capture, 'top 90%'),
    }));
  });

  // Keep trigger positions right when the page changes height (fonts, images, FAQ answers opening).
  let frame = 0;
  const refresh = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => ScrollTrigger.refresh());
  };
  document.fonts?.ready.then(refresh);
  addEventListener('load', refresh, { once: true });
  const main = document.querySelector('main');
  if (main && window.ResizeObserver) new ResizeObserver(refresh).observe(main);
})();
