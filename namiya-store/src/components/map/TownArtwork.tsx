export default function TownArtwork() {
  return (
    <svg
      viewBox="0 0 1400 860"
      className="h-full w-full"
      role="img"
      aria-label="深夜的昭和小镇，河流穿过屋舍，杂货铺的灯还亮着"
    >
      <defs>
        <linearGradient id="skyGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: "var(--bg-soft)" }} />
          <stop offset="72%" style={{ stopColor: "var(--bg-deep)" }} />
        </linearGradient>
        <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" style={{ stopColor: "var(--washi)", stopOpacity: 0.28 }} />
          <stop offset="100%" style={{ stopColor: "var(--washi)", stopOpacity: 0 }} />
        </radialGradient>
        <radialGradient id="lampPool" cx="50%" cy="50%" r="50%">
          <stop offset="0%" style={{ stopColor: "var(--lamp)", stopOpacity: 0.38 }} />
          <stop offset="100%" style={{ stopColor: "var(--lamp)", stopOpacity: 0 }} />
        </radialGradient>
        <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect width="1400" height="860" fill="url(#skyGradient)" />

      <g opacity="0.65" fill="var(--washi)">
        <circle cx="160" cy="96" r="1.7" />
        <circle cx="260" cy="160" r="1.2" />
        <circle cx="348" cy="78" r="1.8" />
        <circle cx="455" cy="132" r="1.3" />
        <circle cx="540" cy="62" r="1.4" />
        <circle cx="642" cy="150" r="1.1" />
        <circle cx="730" cy="86" r="1.6" />
        <circle cx="838" cy="124" r="1.2" />
        <circle cx="935" cy="72" r="1.5" />
        <circle cx="1010" cy="168" r="1.1" />
        <circle cx="1250" cy="82" r="1.6" />
        <circle cx="1310" cy="182" r="1.2" />
        <circle cx="90" cy="220" r="1.2" />
        <circle cx="1180" cy="246" r="1.1" />
      </g>

      <circle cx="1125" cy="138" r="120" fill="url(#moonGlow)" />
      <circle cx="1125" cy="138" r="42" fill="var(--washi)" opacity="0.88" />
      <circle cx="1140" cy="126" r="36" fill="var(--bg-soft)" opacity="0.8" />

      <path
        d="M0 380 C 180 300, 330 360, 470 322 C 610 284, 760 330, 900 300 C 1080 262, 1230 322, 1400 292 L1400 520 L0 520 Z"
        fill="var(--wall)"
        opacity="0.42"
      />
      <path
        d="M0 438 C 210 368, 360 410, 525 384 C 700 356, 860 408, 1030 372 C 1180 340, 1300 390, 1400 366 L1400 580 L0 580 Z"
        fill="var(--wall)"
        opacity="0.55"
      />

      <g opacity="0.92">
        <path
          d="M0 676 C 190 628, 360 704, 545 670 C 730 636, 880 710, 1085 664 C 1220 634, 1320 666, 1400 648 L1400 860 L0 860 Z"
          fill="var(--river)"
        />
        <path
          d="M120 750 C 330 706, 520 772, 720 738 C 900 708, 1080 758, 1260 726"
          fill="none"
          stroke="var(--washi)"
          strokeOpacity="0.12"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>

      <path
        d="M0 605 C 240 585, 420 625, 630 606 C 850 586, 1080 620, 1400 586 L1400 860 L0 860 Z"
        fill="var(--bg-deep)"
        opacity="0.78"
      />

      <g fill="var(--pine)">
        <path d="M70 620 L110 500 L150 620 Z" />
        <path d="M105 620 L155 470 L205 620 Z" />
        <path d="M170 620 L210 520 L250 620 Z" />
        <path d="M1180 620 L1230 470 L1280 620 Z" />
        <path d="M1250 620 L1295 505 L1340 620 Z" />
        <path d="M1085 620 L1120 530 L1155 620 Z" />
      </g>

      <g>
        <rect x="170" y="392" width="230" height="200" fill="var(--wall)" />
        <path d="M150 398 L285 308 L420 398 Z" fill="var(--roof)" />
        <rect x="190" y="426" width="44" height="38" fill="var(--lamp)" opacity="0.78" />
        <rect x="250" y="426" width="44" height="38" fill="var(--lamp)" opacity="0.52" />
        <rect x="312" y="430" width="62" height="122" fill="var(--wood-deep)" />
        <path d="M306 430 L343 406 L380 430 Z" fill="var(--roof)" />
        <rect x="208" y="506" width="132" height="44" fill="var(--wood-deep)" opacity="0.75" />
        <rect x="196" y="548" width="48" height="44" fill="var(--wood-deep)" />
      </g>

      <g>
        <rect x="600" y="386" width="250" height="218" fill="var(--wall)" />
        <path d="M576 392 L725 286 L874 392 Z" fill="var(--roof)" />
        <rect x="622" y="334" width="50" height="44" fill="var(--lamp)" opacity="0.8" />
        <rect x="750" y="334" width="50" height="44" fill="var(--lamp)" opacity="0.58" />
        <rect x="640" y="420" width="156" height="64" fill="var(--wood-deep)" />
        <rect x="658" y="508" width="120" height="96" fill="var(--wood)" />
        <g stroke="var(--bg-deep)" strokeWidth="2" opacity="0.72">
          <path d="M660 524 H776 M660 542 H776 M660 560 H776 M660 578 H776 M660 594 H776" />
        </g>
        <rect x="646" y="504" width="144" height="8" fill="var(--roof)" />
        <rect x="690" y="462" width="82" height="38" rx="2" fill="var(--wood-deep)" />
        <text
          x="731"
          y="486"
          textAnchor="middle"
          fontSize="20"
          letterSpacing="4"
          fill="var(--washi)"
          fontFamily="var(--font-serif)"
        >
          浪矢杂货店
        </text>
        <rect x="840" y="432" width="12" height="92" rx="2" fill="var(--wood-deep)" />
        <text
          x="846"
          y="520"
          textAnchor="middle"
          fontSize="15"
          letterSpacing="5"
          fill="var(--lamp-glow)"
          fontFamily="var(--font-serif)"
          style={{ writingMode: "vertical-rl" }}
        >
          烦恼咨询处
        </text>
        <rect x="834" y="528" width="28" height="76" fill="var(--wood-deep)" />
        <circle cx="855" cy="568" r="3" fill="var(--lamp)" />
      </g>

      <g>
        <rect x="742" y="248" width="104" height="140" fill="var(--wall)" />
        <path d="M726 252 L794 198 L862 252 Z" fill="var(--roof)" />
        <rect x="768" y="292" width="52" height="96" fill="var(--wood)" />
        <rect x="774" y="306" width="16" height="24" fill="var(--lamp)" opacity="0.78" />
        <rect x="798" y="306" width="16" height="24" fill="var(--lamp)" opacity="0.42" />
        <circle cx="812" cy="344" r="2.5" fill="var(--lamp)" />
      </g>

      <g>
        <rect x="516" y="548" width="24" height="32" rx="2" fill="var(--washi)" opacity="0.88" />
        <rect x="512" y="542" width="32" height="10" rx="2" fill="var(--wood)" />
        <text x="528" y="564" textAnchor="middle" fontSize="7" fill="var(--ink-text)" fontWeight="700">
          牛奶
        </text>
      </g>

      <g filter="url(#softGlow)">
        <circle cx="648" cy="474" r="7" fill="var(--lamp)" />
        <circle cx="484" cy="600" r="6" fill="var(--lamp)" opacity="0.9" />
        <circle cx="908" cy="600" r="6" fill="var(--lamp)" opacity="0.9" />
      </g>
      <circle cx="648" cy="474" r="110" fill="url(#lampPool)" opacity="0.6" />
      <circle cx="484" cy="600" r="80" fill="url(#lampPool)" opacity="0.45" />
      <circle cx="908" cy="600" r="80" fill="url(#lampPool)" opacity="0.45" />

      <g stroke="var(--lamp)" strokeOpacity="0.22" strokeWidth="3" fill="none">
        <path d="M0 560 C 240 548, 420 572, 600 560" />
        <path d="M880 560 C 1050 548, 1210 574, 1400 558" />
      </g>

      <g fill="var(--washi)" opacity="0.22">
        <circle cx="420" cy="620" r="3" />
        <circle cx="378" cy="602" r="2" />
        <circle cx="340" cy="624" r="2.5" />
        <circle cx="300" cy="596" r="2" />
        <circle cx="258" cy="616" r="2.4" />
      </g>
    </svg>
  );
}
