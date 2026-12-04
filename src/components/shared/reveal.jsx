import { useScrollReveal } from '../../hooks/use-scroll-reveal';

const DELAY_MS = {
  0: 0,
  1: 100,
  2: 180,
  3: 260,
  4: 340,
};

export function Reveal({
  children,
  delay = 0,
  as: Component = 'div',
  className = '',
  style,
}) {
  const { ref, isVisible } = useScrollReveal();
  const transitionDelay = `${DELAY_MS[delay] ?? 0}ms`;

  return (
    <Component
      ref={ref}
      data-visible={isVisible ? 'true' : 'false'}
      className={`meshwari-reveal ${className}`}
      style={{ transitionDelay, ...style }}
    >
      {children}
    </Component>
  );
}

export default Reveal;
