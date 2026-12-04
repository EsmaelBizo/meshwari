import frame01 from '../../../assets/mascot/Meshwari_frame_01.svg';
import frame02 from '../../../assets/mascot/Meshwari_frame_02.svg';
import frame03 from '../../../assets/mascot/Meshwari_frame_03.svg';
import frame04 from '../../../assets/mascot/Meshwari_frame_04.svg';
import frame05 from '../../../assets/mascot/Meshwari_frame_05.svg';
import frame06 from '../../../assets/mascot/Meshwari_frame_06.svg';
import frame07 from '../../../assets/mascot/Meshwari_frame_07.svg';
import frame08 from '../../../assets/mascot/Meshwari_frame_08.svg';
import frame09 from '../../../assets/mascot/Meshwari_frame_09.svg';
import frame10 from '../../../assets/mascot/Meshwari_frame_10.svg';
import frame11 from '../../../assets/mascot/Meshwari_frame_11.svg';
import frame12 from '../../../assets/mascot/Meshwari_frame_12.svg';

export const MASCOT_FRAMES = [
  frame01,
  frame02,
  frame03,
  frame04,
  frame05,
  frame06,
  frame07,
  frame08,
  frame09,
  frame10,
  frame11,
  frame12,
];

let hasPreloadedFrames = false;

export function preloadMascotFrames() {
  if (hasPreloadedFrames || typeof Image === 'undefined') {
    return;
  }
  hasPreloadedFrames = true;
  MASCOT_FRAMES.forEach((src) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
  });
}
