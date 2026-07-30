import React from 'react';
import { cn } from '../../lib/utils';

interface DemaghDarshLogoProps {
  className?: string;
  size?: number | string;
  variant?: 'full' | 'monochrome' | 'outline';
  opacity?: number;
}

export const DemaghDarshLogo: React.FC<DemaghDarshLogoProps> = ({
  className,
  size = '100%',
  variant = 'full',
  opacity,
}) => {
  const isMonochrome = variant === 'monochrome';
  const isOutline = variant === 'outline';

  // Theme-aware strokes/fills for different variants
  const outlineStroke = "currentColor";
  const darkOutline = "#1e1b4b"; // Dark indigo outline
  const brainBg = "#a855f7"; // Vibrant medium purple
  const brainHighlight = "#c084fc"; // Light purple highlight
  const brainShadow = "#7e22ce"; // Darker purple shadow
  const clockBg = "#ffffff"; // Stopwatch dial face
  const clockFaceLine = "#475569"; // Slate gray dial markings
  const accentPurple = "#8b5cf6"; // Orbit lines / brand elements

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      className={cn("select-none transition-all duration-300", className)}
      style={{ opacity }}
    >
      {/* 1. Orbiting / Accents (Background Elements) */}
      <g id="orbit-group">
        {/* Right curved outer arc */}
        <path
          d="M 334.8 99 C 390.8 116.3 430.1 169.5 429 231.2 C 427.7 298.8 376.1 354.2 311 364"
          fill="none"
          stroke={isMonochrome ? "currentColor" : accentPurple}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={isOutline ? "12, 12" : undefined}
        />
        {/* Left curved outer arc */}
        <path
          d="M 174 153 C 145 186.5 130.5 229.4 135.2 273.8 C 139.4 313.2 161.4 348 193 369"
          fill="none"
          stroke={isMonochrome ? "currentColor" : accentPurple}
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* Splash marks (top-left) */}
        <path
          d="M 183 147 L 171 113"
          stroke={isMonochrome ? "currentColor" : accentPurple}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M 213 143 L 206 116"
          stroke={isMonochrome ? "currentColor" : accentPurple}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M 154 163 L 132 153"
          stroke={isMonochrome ? "currentColor" : accentPurple}
          strokeWidth="8"
          strokeLinecap="round"
        />
        {/* Accent Dots */}
        <circle
          cx="163"
          cy="326"
          r="6.5"
          fill={isMonochrome ? "currentColor" : accentPurple}
        />
        <circle
          cx="363"
          cy="321"
          r="5"
          fill={isMonochrome ? "currentColor" : accentPurple}
        />
      </g>

      {/* 2. Stopwatch Outer Top Pushers & Crown */}
      <g id="stopwatch-hardware">
        {/* Crown base neck */}
        <rect
          x="269"
          y="110"
          width="18"
          height="16"
          rx="2"
          fill={isMonochrome ? "currentColor" : darkOutline}
        />
        {/* Crown Top Head */}
        <rect
          x="261"
          y="102"
          width="34"
          height="10"
          rx="3"
          fill={isMonochrome ? "currentColor" : darkOutline}
        />
        {/* Left Pusher */}
        <g transform="rotate(-30, 256, 256)">
          <rect
            x="272"
            y="110"
            width="12"
            height="14"
            fill={isMonochrome ? "currentColor" : darkOutline}
          />
          <rect
            x="268"
            y="104"
            width="20"
            height="7"
            rx="2"
            fill={isMonochrome ? "currentColor" : darkOutline}
          />
        </g>
      </g>

      {/* 3. Main Center Dial (Stopwatch half on right) & Brain (left) */}
      <g id="main-structure">
        {/* Background Dial / Watch Right Half - Filled with white in color mode */}
        <path
          d="M 278 126 C 347.6 126 404 182.4 404 252 C 404 321.6 347.6 378 278 378 L 278 126 Z"
          fill={isMonochrome ? "none" : clockBg}
          stroke={isMonochrome ? "currentColor" : darkOutline}
          strokeWidth="14"
          strokeLinejoin="round"
        />

        {/* Brain Left Half */}
        <g id="brain-left">
          {/* Main Brain Body Base Outline & Fill */}
          <path
            d="M 278 126 
               C 272 126, 266 128, 260 131
               C 238 116, 206 120, 191 141
               C 183 141, 175 144, 168 149
               C 142 165, 134 200, 150 227
               C 140 236, 135 249, 136 263
               C 138 291, 160 312, 188 311
               C 192 319, 198 326, 206 331
               C 228 344, 256 339, 272 321
               C 276 321, 278 320, 278 320 L 278 126 Z"
            fill={isMonochrome ? "none" : brainBg}
            stroke={isMonochrome ? "currentColor" : darkOutline}
            strokeWidth="14"
            strokeLinejoin="round"
          />

          {/* Brain Inner Folds & Shading (Only in full variant) */}
          {!isMonochrome && !isOutline && (
            <>
              {/* Highlight path */}
              <path
                d="M 252 144 C 220 144, 196 168, 196 200 C 196 210, 186 216, 176 212 C 160 206, 154 186, 164 172 C 178 152, 202 138, 228 134"
                fill="none"
                stroke={brainHighlight}
                strokeWidth="10"
                strokeLinecap="round"
              />
              {/* Secondary lobe detailing */}
              <path
                d="M 218 200 C 180 190, 160 216, 162 240 C 164 260, 182 276, 202 272"
                fill="none"
                stroke={brainHighlight}
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M 230 250 C 190 260, 184 310, 222 316 C 242 318, 258 304, 262 284"
                fill="none"
                stroke={brainShadow}
                strokeWidth="8"
                strokeLinecap="round"
              />
              {/* Organic folds curves in dark outlines */}
              <path
                d="M 220 170 Q 236 190, 218 214 Q 200 230, 212 254"
                fill="none"
                stroke={darkOutline}
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M 250 210 Q 268 226, 252 248 Q 236 264, 254 286"
                fill="none"
                stroke={darkOutline}
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M 180 230 Q 200 220, 210 238"
                fill="none"
                stroke={darkOutline}
                strokeWidth="8"
                strokeLinecap="round"
              />
            </>
          )}

          {/* Simple outline structure for monochrome brain folds */}
          {(isMonochrome || isOutline) && (
            <>
              <path
                d="M 220 170 Q 236 190, 218 214 Q 200 230, 212 254"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M 250 210 Q 268 226, 252 248"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
              />
            </>
          )}
        </g>

        {/* Stopwatch Dial Elements & Markings */}
        <g id="stopwatch-dial-details">
          {/* Dial center node */}
          <circle
            cx="298"
            cy="242"
            r="16"
            fill={isMonochrome ? "currentColor" : "#8b5cf6"}
            stroke={isMonochrome ? "currentColor" : darkOutline}
            strokeWidth="6"
          />

          {/* Pointer needle/hand pointing at approx 2:00 (towards upper right) */}
          <path
            d="M 298 242 L 350 190"
            stroke={isMonochrome ? "currentColor" : darkOutline}
            strokeWidth="10"
            strokeLinecap="round"
          />
          {/* Pointer tip highlight */}
          {!isMonochrome && (
            <circle
              cx="350"
              cy="190"
              r="4"
              fill="#ffffff"
            />
          )}

          {/* Dial tick marks (clock hours) */}
          {/* 12 o'clock */}
          <line
            x1="298"
            y1="138"
            x2="298"
            y2="152"
            stroke={isMonochrome ? "currentColor" : clockFaceLine}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* 1 o'clock */}
          <line
            x1="324"
            y1="145"
            x2="331"
            y2="158"
            stroke={isMonochrome ? "currentColor" : clockFaceLine}
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* 2 o'clock */}
          <line
            x1="347"
            y1="165"
            x2="357"
            y2="176"
            stroke={isMonochrome ? "currentColor" : clockFaceLine}
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* 3 o'clock */}
          <line
            x1="358"
            y1="194"
            x2="372"
            y2="194"
            stroke={isMonochrome ? "currentColor" : clockFaceLine}
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* 4 o'clock */}
          <line
            x1="363"
            y1="225"
            x2="376"
            y2="231"
            stroke={isMonochrome ? "currentColor" : clockFaceLine}
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* 5 o'clock */}
          <line
            x1="357"
            y1="256"
            x2="368"
            y2="265"
            stroke={isMonochrome ? "currentColor" : clockFaceLine}
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* 6 o'clock */}
          <line
            x1="341"
            y1="284"
            x2="349"
            y2="296"
            stroke={isMonochrome ? "currentColor" : clockFaceLine}
            strokeWidth="6"
            strokeLinecap="round"
          />

          {/* Twin Horizontal checkmark-style ticks in bottom right section */}
          <path
            d="M 292 280 L 302 290 L 316 280 M 292 300 L 302 310 L 316 300"
            fill="none"
            stroke={isMonochrome ? "currentColor" : "#8b5cf6"}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          
          <line
            x1="324"
            y1="285"
            x2="352"
            y2="285"
            stroke={isMonochrome ? "currentColor" : clockFaceLine}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <line
            x1="324"
            y1="305"
            x2="346"
            y2="305"
            stroke={isMonochrome ? "currentColor" : clockFaceLine}
            strokeWidth="6"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* 4. Elegant Open Book at the Bottom */}
      <g id="open-book">
        {/* Book shadow / base outline */}
        <path
          d="M 174 340 
             Q 226 334, 278 354 
             Q 330 334, 382 340 
             L 372 384 
             Q 324 378, 278 392 
             Q 232 378, 184 384 Z"
          fill={isMonochrome ? "none" : "#1e1b4b"}
          stroke={isMonochrome ? "currentColor" : darkOutline}
          strokeWidth="14"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Book White Pages */}
        <path
          d="M 181 336 
             Q 229.5 330, 278 350 
             Q 326.5 330, 375 336 
             L 367 372 
             Q 322.5 366, 278 380 
             Q 233.5 366, 189 372 Z"
          fill={isMonochrome ? "none" : "#ffffff"}
          stroke={isMonochrome ? "currentColor" : darkOutline}
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Bookmark Ribbon sticking out at bottom-center */}
        <path
          d="M 268 376 L 268 402 L 278 394 L 288 402 L 288 376 Z"
          fill={isMonochrome ? "currentColor" : "#a855f7"}
          stroke={isMonochrome ? "currentColor" : darkOutline}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Left Page Text Lines */}
        <path
          d="M 198 348 Q 224 344, 250 350 M 198 358 Q 224 354, 250 360"
          fill="none"
          stroke={isMonochrome ? "currentColor" : "#cbd5e1"}
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Right Page Text Lines */}
        <path
          d="M 306 350 Q 332 344, 358 348 M 306 360 Q 332 354, 358 358"
          fill="none"
          stroke={isMonochrome ? "currentColor" : "#cbd5e1"}
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};
