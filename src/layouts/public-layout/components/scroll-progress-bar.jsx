export function ScrollProgressBar({ progress = 0 }) {
  return (
    <div
      aria-hidden="true"
      className="fixed start-0 top-0 z-[100] h-[3px] bg-gradient-to-r rtl:bg-gradient-to-l from-[#A4C639] via-[#479692] to-[#006D67] shadow-[0_0_14px_rgba(164,198,57,0.65)] transition-[width] duration-75 ease-out"
      style={{ width: `${progress}%` }}
    />
  );
}

export default ScrollProgressBar;
