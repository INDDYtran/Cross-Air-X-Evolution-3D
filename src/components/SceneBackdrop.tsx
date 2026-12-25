import type { ReactNode } from 'react';

export type SceneId = 'neon' | 'snow' | 'desert' | 'night';

function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const NIGHT_STARS = (() => {
  const random = seeded(1337);
  return Array.from({ length: 95 }, (_, index) => ({
    key: index,
    x: random() * 960,
    y: random() * 380,
    r: 0.5 + random() * 1.6,
    opacity: 0.25 + random() * 0.7,
  }));
})();

const SNOWFLAKES = (() => {
  const random = seeded(4242);
  return Array.from({ length: 58 }, (_, index) => ({
    key: index,
    x: random() * 960,
    y: random() * 600,
    r: 1 + random() * 3.2,
    opacity: 0.35 + random() * 0.55,
  }));
})();

const DESERT_STARS = (() => {
  const random = seeded(808);
  return Array.from({ length: 36 }, (_, index) => ({
    key: index,
    x: random() * 960,
    y: random() * 190,
    r: 0.5 + random() * 1.2,
    opacity: 0.2 + random() * 0.5,
  }));
})();

function Tree({ x, y, scale = 1, fill = '#16364c' }: { x: number; y: number; scale?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-4" y="20" width="8" height="42" rx="2" fill="#122a3c" />
      <path d="M0 -58 L32 -10 L15 -10 L42 24 L -42 24 L -15 -10 L -32 -10 Z" fill={fill} />
      <path d="M0 -58 L17 -32 L8 -35 L20 -12 L10 -15 L25 6 L -1 2 L -17 10 L -10 -14 L -19 -12 L -8 -34 L -16 -31 Z" fill="#f4f9ff" opacity="0.92" />
    </g>
  );
}

function NeonScene() {
  return (
    <svg className="scene-svg" viewBox="0 0 960 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sc-neon-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#050214" />
          <stop offset="0.42" stopColor="#190735" />
          <stop offset="0.68" stopColor="#431058" />
          <stop offset="0.88" stopColor="#a72a68" />
          <stop offset="1" stopColor="#ff6b63" />
        </linearGradient>
        <linearGradient id="sc-neon-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff27a" />
          <stop offset="0.55" stopColor="#ff9a5a" />
          <stop offset="1" stopColor="#ff2f92" />
        </linearGradient>
        <linearGradient id="sc-neon-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b0b2e" />
          <stop offset="1" stopColor="#05020c" />
        </linearGradient>
        <linearGradient id="sc-neon-haze" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#35f2ff" stopOpacity="0" />
          <stop offset="0.32" stopColor="#35f2ff" stopOpacity="0.55" />
          <stop offset="0.68" stopColor="#ff3fd8" stopOpacity="0.6" />
          <stop offset="1" stopColor="#ff3fd8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sc-neon-building" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#100b28" />
          <stop offset="1" stopColor="#05030f" />
        </linearGradient>
        <pattern id="sc-neon-win-pink" width="18" height="22" patternUnits="userSpaceOnUse">
          <rect x="3" y="4" width="7" height="9" fill="#ff5edb" opacity="0.72" />
        </pattern>
        <pattern id="sc-neon-win-cyan" width="16" height="20" patternUnits="userSpaceOnUse">
          <rect x="3" y="5" width="6" height="8" fill="#3fe8ff" opacity="0.68" />
        </pattern>
        <pattern id="sc-neon-win-amber" width="18" height="24" patternUnits="userSpaceOnUse">
          <rect x="4" y="5" width="7" height="10" fill="#ffc857" opacity="0.7" />
        </pattern>
        <filter id="sc-neon-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
        <filter id="sc-neon-glow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <clipPath id="sc-neon-ground">
          <rect x="0" y="490" width="960" height="110" />
        </clipPath>
      </defs>

      <rect width="960" height="600" fill="url(#sc-neon-sky)" />

      <g fill="#ffffff">
        {NIGHT_STARS.slice(0, 46).map((star) => (
          <circle key={star.key} cx={star.x} cy={star.y * 0.55 + 12} r={star.r * 0.7} opacity={star.opacity * 0.75} />
        ))}
      </g>

      <circle cx="696" cy="292" r="164" fill="#ff5e9a" opacity="0.35" filter="url(#sc-neon-soft)" />
      <circle cx="696" cy="292" r="98" fill="url(#sc-neon-sun)" />
      <g fill="#ff6b9d" opacity="0.55">
        <rect x="620" y="318" width="152" height="5" rx="2.5" />
        <rect x="620" y="336" width="152" height="7" rx="3.5" />
        <rect x="620" y="356" width="152" height="9" rx="4.5" />
      </g>

      <g fill="#1d0c3a" opacity="0.86">
        <path d="M0 520 L0 420 L46 420 L46 376 L92 376 L92 436 L148 436 L148 400 L204 400 L204 450 L310 450 L310 408 L366 408 L366 446 L430 446 L430 390 L468 390 L468 376 L502 376 L502 428 L560 428 L560 398 L610 398 L610 444 L664 444 L664 414 L720 414 L720 456 L790 456 L790 398 L842 398 L842 446 L902 446 L902 408 L960 408 L960 520 Z" />
      </g>

      <g filter="url(#sc-neon-glow)">
        <ellipse cx="480" cy="492" rx="450" ry="30" fill="url(#sc-neon-haze)" />
      </g>

      {/* Left skyline */}
      <g>
        <rect x="-12" y="196" width="140" height="330" fill="url(#sc-neon-building)" />
        <rect x="-12" y="196" width="140" height="5" fill="#3fe8ff" />
        <rect x="32" y="196" width="5" height="32" fill="#3fe8ff" opacity="0.55" />
        <rect x="14" y="238" width="94" height="250" fill="url(#sc-neon-win-cyan)" opacity="0.62" />
        <rect x="124" y="196" width="4" height="330" fill="#35f2ff" opacity="0.35" />
      </g>
      <g>
        <rect x="128" y="318" width="106" height="212" fill="#090620" />
        <rect x="128" y="318" width="106" height="4" fill="#ff3fd8" />
        <rect x="142" y="344" width="80" height="166" fill="url(#sc-neon-win-pink)" opacity="0.45" />
        <path d="M186 318 L186 286" stroke="#ff3fd8" strokeWidth="3" />
        <circle cx="186" cy="284" r="4.5" fill="#ff3fd8" filter="url(#sc-neon-glow)" />
      </g>

      {/* Right skyline */}
      <g>
        <rect x="798" y="160" width="180" height="366" fill="url(#sc-neon-building)" />
        <rect x="798" y="160" width="180" height="6" fill="#ff3fd8" />
        <rect x="816" y="196" width="126" height="286" fill="url(#sc-neon-win-amber)" opacity="0.58" />
        <rect x="796" y="160" width="5" height="366" fill="#ff3fd8" opacity="0.4" />
        <path d="M922 160 L922 108" stroke="#ff3fd8" strokeWidth="3" />
        <circle cx="922" cy="106" r="5" fill="#ff5edb" filter="url(#sc-neon-glow)" />
      </g>
      <g>
        <rect x="694" y="338" width="104" height="192" fill="#08051c" />
        <rect x="694" y="338" width="104" height="4" fill="#35f2ff" />
        <rect x="710" y="362" width="78" height="148" fill="url(#sc-neon-win-cyan)" opacity="0.5" />
      </g>

      {/* Distant centre towers */}
      <g opacity="0.9">
        <rect x="322" y="396" width="86" height="108" fill="#0b0722" />
        <rect x="334" y="414" width="64" height="76" fill="url(#sc-neon-win-pink)" opacity="0.4" />
        <rect x="556" y="376" width="92" height="128" fill="#0b0722" />
        <rect x="568" y="396" width="68" height="92" fill="url(#sc-neon-win-cyan)" opacity="0.4" />
        <rect x="556" y="376" width="92" height="3" fill="#35f2ff" opacity="0.8" />
      </g>

      {/* Ground + perspective grid */}
      <rect x="0" y="490" width="960" height="110" fill="url(#sc-neon-road)" />
      <g clipPath="url(#sc-neon-ground)" strokeWidth="1.4" fill="none" filter="url(#sc-neon-glow)">
        <g stroke="#ff3fd8" opacity="0.55">
          <path d="M480 430 L-420 600 M480 430 L-140 600 M480 430 L90 600 M480 430 L270 600 M480 430 L390 600 M480 430 L480 600 M480 430 L570 600 M480 430 L690 600 M480 430 L870 600 M480 430 L1100 600 M480 430 L1380 600" />
          <path d="M0 504 H960 M0 520 H960 M0 542 H960 M0 572 H960" />
        </g>
        <g stroke="#35f2ff" opacity="0.5">
          <path d="M480 430 L-280 600 M480 430 L180 600 M480 430 L330 600 M480 430 L435 600 M480 430 L525 600 M480 430 L630 600 M480 430 L780 600 M480 430 L1240 600" />
        </g>
      </g>
      <rect x="0" y="490" width="960" height="2" fill="#ff3fd8" opacity="0.7" filter="url(#sc-neon-glow)" />

      {/* Sky traffic */}
      <g fill="none" strokeLinecap="round" filter="url(#sc-neon-glow)">
        <path d="M70 132 C 240 62, 440 84, 610 116" stroke="#35f2ff" strokeWidth="2.2" opacity="0.75" strokeDasharray="130 18 44 18" />
        <path d="M420 72 C 570 32, 730 42, 910 96" stroke="#ff3fd8" strokeWidth="2" opacity="0.7" strokeDasharray="70 14 30 14" />
      </g>
    </svg>
  );
}

function SnowScene() {
  return (
    <svg className="scene-svg" viewBox="0 0 960 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sc-snow-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6b98c4" />
          <stop offset="0.45" stopColor="#b6d4ec" />
          <stop offset="0.8" stopColor="#e8f3fc" />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <radialGradient id="sc-snow-sun" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#fff6dd" stopOpacity="0.66" />
          <stop offset="1" stopColor="#fff6dd" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sc-snow-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9c5e2" />
          <stop offset="1" stopColor="#7f9fc6" />
        </linearGradient>
        <linearGradient id="sc-snow-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7d9fc5" />
          <stop offset="1" stopColor="#4c6f9b" />
        </linearGradient>
        <linearGradient id="sc-snow-field" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbfdff" />
          <stop offset="0.55" stopColor="#e3effa" />
          <stop offset="1" stopColor="#bfd6ec" />
        </linearGradient>
        <linearGradient id="sc-snow-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#aac6e2" stopOpacity="0.85" />
          <stop offset="1" stopColor="#7fa2c8" stopOpacity="0.25" />
        </linearGradient>
      </defs>

      <rect width="960" height="600" fill="url(#sc-snow-sky)" />
      <circle cx="724" cy="128" r="190" fill="url(#sc-snow-sun)" />
      <circle cx="724" cy="128" r="62" fill="#fffdf4" opacity="0.92" />

      <g fill="#ffffff" opacity="0.3">
        <ellipse cx="200" cy="112" rx="140" ry="18" />
        <ellipse cx="286" cy="132" rx="88" ry="12" />
        <ellipse cx="740" cy="196" rx="130" ry="15" />
        <ellipse cx="556" cy="86" rx="78" ry="11" />
      </g>

      {/* Far mountains */}
      <path
        d="M-20 420 L92 268 L166 338 L264 204 L356 334 L456 246 L560 356 L656 268 L762 342 L866 232 L980 386 L980 620 L-20 620 Z"
        fill="url(#sc-snow-far)"
      />
      <g fill="#ffffff" opacity="0.92">
        <path d="M264 204 L302 254 L282 246 L270 264 L252 242 L228 254 Z" />
        <path d="M456 246 L488 288 L470 282 L458 296 L442 278 L424 286 Z" />
        <path d="M866 232 L908 286 L884 276 L870 298 L850 272 L824 282 Z" />
        <path d="M92 268 L122 304 L106 300 L96 314 L82 296 L64 304 Z" />
        <path d="M656 268 L684 304 L670 300 L660 312 L646 296 L630 302 Z" />
      </g>

      {/* Mid mountains */}
      <path
        d="M-20 470 L106 356 L214 446 L336 352 L448 462 L584 386 L696 478 L822 372 L980 462 L980 620 L-20 620 Z"
        fill="url(#sc-snow-mid)"
      />
      <g fill="#f5faff" opacity="0.88">
        <path d="M106 356 L150 398 L128 392 L116 410 L98 388 L72 396 Z" />
        <path d="M336 352 L376 392 L354 386 L342 404 L324 382 L300 392 Z" />
        <path d="M822 372 L862 414 L840 406 L828 426 L808 400 L786 412 Z" />
        <path d="M584 386 L612 416 L598 412 L588 424 L576 408 L560 414 Z" />
      </g>

      {/* Snowfield */}
      <path d="M-20 488 C 180 450, 360 512, 520 486 C 690 458, 830 500, 980 470 L980 620 L-20 620 Z" fill="url(#sc-snow-field)" />
      <path d="M-20 520 C 210 488, 400 548, 620 512 C 760 490, 870 520, 980 502 L980 560 C 820 574, 680 542, 540 558 C 360 580, 180 540, -20 566 Z" fill="url(#sc-snow-shade)" opacity="0.55" />
      <path d="M-20 572 C 220 552, 430 598, 660 566 C 790 548, 890 566, 980 556 L980 620 L-20 620 Z" fill="#f8fbff" />

      {/* Pine clusters */}
      <Tree x={78} y={470} scale={1.28} />
      <Tree x={154} y={488} scale={0.94} fill="#1b3e59" />
      <Tree x={28} y={500} scale={0.86} fill="#0f2c44" />
      <Tree x={882} y={476} scale={1.26} fill="#173852" />
      <Tree x={814} y={496} scale={0.88} fill="#1e4360" />
      <Tree x={936} y={504} scale={0.82} fill="#102d45" />

      <g fill="#ffffff">
        {SNOWFLAKES.map((flake) => (
          <circle key={flake.key} cx={flake.x} cy={flake.y} r={flake.r} opacity={flake.opacity} />
        ))}
      </g>
    </svg>
  );
}

function DesertScene() {
  return (
    <svg className="scene-svg" viewBox="0 0 960 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sc-desert-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#251347" />
          <stop offset="0.34" stopColor="#63285f" />
          <stop offset="0.6" stopColor="#be455d" />
          <stop offset="0.82" stopColor="#ff9160" />
          <stop offset="1" stopColor="#ffd27a" />
        </linearGradient>
        <radialGradient id="sc-desert-sun" cx="0.5" cy="0.45" r="0.55">
          <stop offset="0" stopColor="#fff6cf" />
          <stop offset="0.55" stopColor="#ffc35c" />
          <stop offset="1" stopColor="#ff7b45" />
        </radialGradient>
        <radialGradient id="sc-desert-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffb15c" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffb15c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sc-desert-dune1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e07f55" />
          <stop offset="1" stopColor="#bd5a48" />
        </linearGradient>
        <linearGradient id="sc-desert-dune2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bd5b46" />
          <stop offset="1" stopColor="#8c3943" />
        </linearGradient>
        <linearGradient id="sc-desert-dune3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d3b43" />
          <stop offset="1" stopColor="#5d2438" />
        </linearGradient>
        <linearGradient id="sc-desert-dune4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#562234" />
          <stop offset="1" stopColor="#2b1023" />
        </linearGradient>
      </defs>

      <rect width="960" height="600" fill="url(#sc-desert-sky)" />
      <g fill="#fff7dd">
        {DESERT_STARS.map((star) => (
          <circle key={star.key} cx={star.x} cy={star.y} r={star.r} opacity={star.opacity} />
        ))}
      </g>

      <circle cx="688" cy="270" r="240" fill="url(#sc-desert-glow)" />
      <circle cx="688" cy="270" r="94" fill="url(#sc-desert-sun)" />
      <g fill="#ffd08a" opacity="0.42">
        <rect x="430" y="198" width="220" height="7" rx="3.5" />
        <rect x="512" y="226" width="260" height="9" rx="4.5" />
        <rect x="380" y="330" width="180" height="6" rx="3" />
        <rect x="590" y="352" width="250" height="8" rx="4" />
      </g>

      {/* Mesas */}
      <g fill="#7b3358" opacity="0.9">
        <path d="M-20 420 L40 420 L58 356 L118 356 L136 414 L236 414 L258 380 L316 380 L336 438 L-20 448 Z" />
        <path d="M724 430 L748 372 L804 372 L824 334 L878 334 L902 388 L980 396 L980 454 L724 450 Z" />
        <path d="M404 442 L420 402 L456 402 L470 426 L524 434 Z" opacity="0.75" />
      </g>
      <g fill="#4a1d43" opacity="0.65">
        <path d="M-20 448 L126 430 L200 444 L320 434 L420 448 L980 442 L980 470 L-20 470 Z" />
      </g>

      {/* Dunes */}
      <path d="M-20 462 C 130 410, 260 448, 370 466 C 480 484, 600 430, 760 446 C 850 456, 910 448, 980 434 L980 620 L-20 620 Z" fill="url(#sc-desert-dune1)" />
      <path d="M-20 512 C 120 466, 240 492, 380 512 C 520 532, 650 476, 800 492 C 880 500, 930 492, 980 482 L980 620 L-20 620 Z" fill="url(#sc-desert-dune2)" />
      <path d="M-20 550 C 140 510, 290 548, 460 550 C 630 552, 760 514, 980 534 L980 620 L-20 620 Z" fill="url(#sc-desert-dune3)" />
      <path d="M-20 586 C 180 552, 350 592, 560 580 C 740 570, 860 576, 980 590 L980 620 L-20 620 Z" fill="url(#sc-desert-dune4)" />

      <g fill="none" strokeLinecap="round">
        <path d="M40 472 C 160 446, 268 464, 350 476" stroke="#ffc28a" strokeWidth="2.5" opacity="0.5" />
        <path d="M560 490 C 650 472, 742 482, 820 496" stroke="#ffc28a" strokeWidth="2" opacity="0.4" />
        <path d="M120 534 C 230 520, 320 536, 420 544" stroke="#ffb37a" strokeWidth="2" opacity="0.4" />
        <path d="M640 542 C 730 530, 820 536, 900 544" stroke="#ffb37a" strokeWidth="2" opacity="0.3" />
      </g>

      {/* Desert plants silhouette */}
      <g fill="#2e1226" opacity="0.9">
        <path d="M862 520 L870 520 L870 454 L866 444 L862 454 Z" />
        <path d="M866 490 C 848 486, 840 472, 838 460 C 852 462, 862 472, 866 484 Z" />
        <path d="M868 500 C 884 496, 894 482, 896 470 C 884 472, 874 482, 868 494 Z" />
        <path d="M98 556 C 86 548, 78 540, 76 530 C 88 534, 94 542, 100 550 Z" />
        <path d="M102 556 C 114 548, 122 540, 126 530 C 114 534, 106 542, 100 550 Z" />
      </g>
    </svg>
  );
}

function NightScene() {
  return (
    <svg className="scene-svg" viewBox="0 0 960 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="sc-night-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#01030c" />
          <stop offset="0.5" stopColor="#06112a" />
          <stop offset="1" stopColor="#0d2345" />
        </linearGradient>
        <linearGradient id="sc-night-aurora-a" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#35f2ff" stopOpacity="0" />
          <stop offset="0.35" stopColor="#35f2ff" stopOpacity="0.8" />
          <stop offset="0.7" stopColor="#6a7dff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff3fd8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sc-night-aurora-b" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b6ff3b" stopOpacity="0" />
          <stop offset="0.45" stopColor="#35f2ff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#7a5cff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="sc-night-moon" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#d7efff" stopOpacity="0.6" />
          <stop offset="0.4" stopColor="#9bc9ff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#9bc9ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sc-night-mtn1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#153156" />
          <stop offset="1" stopColor="#0a1a36" />
        </linearGradient>
        <linearGradient id="sc-night-mtn2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1f3d" />
          <stop offset="1" stopColor="#051024" />
        </linearGradient>
        <linearGradient id="sc-night-lake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d2444" />
          <stop offset="1" stopColor="#02060f" />
        </linearGradient>
        <filter id="sc-night-blur" x="-30%" y="-60%" width="160%" height="220%">
          <feGaussianBlur stdDeviation="20" />
        </filter>
        <filter id="sc-night-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <mask id="sc-night-moon-mask">
          <rect width="960" height="600" fill="#000000" />
          <circle cx="752" cy="138" r="46" fill="#ffffff" />
          <circle cx="770" cy="124" r="40" fill="#000000" />
        </mask>
      </defs>

      <rect width="960" height="600" fill="url(#sc-night-sky)" />

      {/* Milky way */}
      <g filter="url(#sc-night-blur)" opacity="0.5">
        <ellipse cx="330" cy="150" rx="330" ry="46" fill="#5b62ff" opacity="0.3" transform="rotate(-19 330 150)" />
        <ellipse cx="420" cy="130" rx="220" ry="26" fill="#35f2ff" opacity="0.22" transform="rotate(-19 420 130)" />
      </g>

      <g fill="#ffffff">
        {NIGHT_STARS.map((star) => (
          <circle key={star.key} cx={star.x} cy={star.y} r={star.r} opacity={star.opacity} />
        ))}
      </g>
      <g stroke="#dff6ff" strokeLinecap="round" opacity="0.85" filter="url(#sc-night-glow)">
        <path d="M196 96 L196 112 M188 104 L204 104" strokeWidth="1.6" />
        <path d="M612 182 L612 194 M606 188 L618 188" strokeWidth="1.4" />
        <path d="M356 44 L356 54 M351 49 L361 49" strokeWidth="1.2" />
      </g>

      {/* Aurora */}
      <g fill="none" strokeLinecap="round" filter="url(#sc-night-blur)">
        <path d="M-60 252 C 130 72, 310 244, 520 128 C 660 52, 790 150, 1010 54" stroke="url(#sc-night-aurora-a)" strokeWidth="74" opacity="0.65" />
        <path d="M-40 320 C 170 200, 340 300, 560 212 C 720 148, 840 210, 1010 150" stroke="url(#sc-night-aurora-b)" strokeWidth="46" opacity="0.55" />
      </g>
      <g fill="none" strokeLinecap="round" opacity="0.35">
        <path d="M-20 230 C 160 84, 320 232, 540 132" stroke="#9df7ff" strokeWidth="2" />
        <path d="M120 300 C 280 208, 430 276, 620 204" stroke="#b6fbff" strokeWidth="1.4" />
      </g>

      {/* Moon */}
      <circle cx="752" cy="138" r="128" fill="url(#sc-night-moon)" />
      <circle cx="752" cy="138" r="46" fill="#e8f4ff" mask="url(#sc-night-moon-mask)" filter="url(#sc-night-glow)" />

      {/* Mountains */}
      <path
        d="M-20 470 L68 404 L146 446 L252 352 L342 428 L460 378 L570 454 L680 396 L792 448 L888 374 L980 430 L980 560 L-20 560 Z"
        fill="url(#sc-night-mtn1)"
      />
      <g fill="#5b8fc7" opacity="0.35">
        <path d="M252 352 L294 398 L270 388 L256 406 L238 384 L214 394 Z" />
        <path d="M460 378 L486 410 L470 404 L460 418 L446 398 Z" />
        <path d="M680 396 L706 426 L690 420 L680 432 L666 414 Z" />
      </g>
      <path
        d="M-20 522 L110 454 L236 512 L356 452 L478 522 L612 446 L744 520 L864 462 L980 512 L980 620 L-20 620 Z"
        fill="url(#sc-night-mtn2)"
      />
      <g fill="none" stroke="#3c78b8" opacity="0.35" strokeWidth="1.6">
        <path d="M252 352 L342 428 L460 378 L570 454 L680 396 L792 448 L888 374" />
        <path d="M110 454 L236 512 L356 452 L478 522 L612 446 L744 520 L864 462" />
      </g>

      {/* Lake */}
      <rect x="0" y="520" width="960" height="80" fill="url(#sc-night-lake)" />
      <g fill="#c9e6ff" opacity="0.45" filter="url(#sc-night-blur)">
        <rect x="736" y="534" width="32" height="4" rx="2" />
        <rect x="724" y="548" width="56" height="5" rx="2.5" />
        <rect x="742" y="564" width="24" height="4" rx="2" />
      </g>
      <g fill="none" stroke="#8fc4ff" opacity="0.22" strokeWidth="1.2">
        <path d="M60 544 H240 M330 556 H470 M560 540 H680 M820 560 H930 M140 574 H320 M490 580 H640 M720 584 H850" />
      </g>

      {/* Foreground pines */}
      <g fill="#02060f">
        <path d="M22 600 L64 512 L82 538 L108 490 L136 548 L158 524 L188 600 Z" />
        <path d="M774 600 L800 542 L820 566 L844 520 L872 574 L896 548 L930 600 Z" />
      </g>
      <g fill="#02060f" opacity="0.75">
        <path d="M140 600 L168 554 L188 578 L210 546 L236 600 Z" />
        <path d="M708 600 L730 564 L748 582 L766 556 L790 600 Z" />
      </g>
    </svg>
  );
}

const SCENES: Record<SceneId, () => ReactNode> = {
  neon: NeonScene,
  snow: SnowScene,
  desert: DesertScene,
  night: NightScene,
};

export const SCENE_LABELS: Record<SceneId, string> = {
  neon: 'Neon City',
  snow: 'Schnee',
  desert: 'Wüste',
  night: 'Nacht',
};

export function SceneBackdrop({ scene }: { scene: SceneId }) {
  const Scene = SCENES[scene];
  return <div className={`scene-layer scene-${scene}`}><Scene /></div>;
}
