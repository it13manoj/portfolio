export function getTiltHandlers() {
  const isTouchOrMobile = () =>
    typeof window !== 'undefined' &&
    (window.innerWidth <= 768 ||
      (window.matchMedia && window.matchMedia('(hover: none)').matches));

  return {
    onMouseMove: (e) => {
      if (isTouchOrMobile()) return;
      const card = e.currentTarget;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -5;
      const rotateY = ((x - centerX) / centerX) * 5;
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
    },
    onMouseLeave: (e) => {
      e.currentTarget.style.transform =
        'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
    }
  };
}
