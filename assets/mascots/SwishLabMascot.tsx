import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path, Rect, Ellipse, G, Polygon, Line } from 'react-native-svg';

interface SwishLabMascotProps {
  size?: number;
  variant?: 'default' | 'thinking' | 'teaching';
}

/**
 * SWISHLAB - The basketball scientist/nerd mascot
 * Personality: Smart, analytical, enthusiastic about basketball science
 * Style: Nerdy character with test tube and basketball
 */
export default function SwishLabMascot({ size = 200, variant = 'default' }: SwishLabMascotProps) {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {/* Shadow */}
        <Ellipse
          cx="100"
          cy="185"
          rx="60"
          ry="10"
          fill="rgba(0,0,0,0.15)"
        />

        {/* Body - rounded nerdy character */}
        <Ellipse
          cx="100"
          cy="130"
          rx="50"
          ry="45"
          fill="#F97316"
          stroke="#1F2937"
          strokeWidth="4"
        />

        {/* Belly/chest - lighter color */}
        <Ellipse
          cx="100"
          cy="140"
          rx="32"
          ry="28"
          fill="#FED7AA"
        />

        {/* Head - slightly larger for nerd look */}
        <Circle
          cx="100"
          cy="75"
          r="48"
          fill="#F97316"
          stroke="#1F2937"
          strokeWidth="4"
        />

        {/* Face area */}
        <Ellipse
          cx="100"
          cy="85"
          rx="32"
          ry="28"
          fill="#FED7AA"
        />

        {/* NERD GLASSES - thick black frames! */}
        <G>
          {/* Left lens - thick frame */}
          <Circle
            cx="85"
            cy="75"
            r="14"
            fill="rgba(173, 216, 230, 0.3)"
            stroke="#1F2937"
            strokeWidth="3"
          />
          {/* Right lens - thick frame */}
          <Circle
            cx="115"
            cy="75"
            r="14"
            fill="rgba(173, 216, 230, 0.3)"
            stroke="#1F2937"
            strokeWidth="3"
          />
          {/* Bridge */}
          <Rect
            x="99"
            y="73"
            width="2"
            height="4"
            fill="#1F2937"
          />
          {/* Tape on bridge (classic nerd!) */}
          <Rect
            x="97"
            y="72"
            width="6"
            height="3"
            fill="#FFFFFF"
            stroke="#1F2937"
            strokeWidth="1"
          />
          {/* Glasses shine/reflection */}
          <Circle cx="82" cy="72" r="4" fill="#FFFFFF" opacity="0.9" />
          <Circle cx="112" cy="72" r="4" fill="#FFFFFF" opacity="0.9" />
        </G>

        {/* Eyes behind glasses */}
        <Circle cx="85" cy="76" r="5" fill="#1F2937" />
        <Circle cx="115" cy="76" r="5" fill="#1F2937" />
        <Circle cx="86" cy="74" r="2" fill="#FFFFFF" />
        <Circle cx="116" cy="74" r="2" fill="#FFFFFF" />

        {/* Happy enthusiastic smile */}
        <Path
          d="M 88 92 Q 100 100 112 92"
          stroke="#1F2937"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />

        {/* Buck teeth (nerdy detail) - optional */}
        <Rect x="96" y="97" width="3" height="5" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1" rx="1" />
        <Rect x="101" y="97" width="3" height="5" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1" rx="1" />

        {/* Bow tie! (classic nerd accessory) */}
        <G transform="translate(100, 110)">
          <Polygon
            points="-10,0 -15,-5 -15,5"
            fill="#3B82F6"
            stroke="#1F2937"
            strokeWidth="2"
          />
          <Polygon
            points="10,0 15,-5 15,5"
            fill="#3B82F6"
            stroke="#1F2937"
            strokeWidth="2"
          />
          <Rect
            x="-4"
            y="-3"
            width="8"
            height="6"
            fill="#3B82F6"
            stroke="#1F2937"
            strokeWidth="2"
          />
        </G>

        {/* Lab coat */}
        <Path
          d="M 70 115 L 65 170 L 80 175 L 85 125 Z"
          fill="#FFFFFF"
          stroke="#1F2937"
          strokeWidth="2"
        />
        <Path
          d="M 130 115 L 135 170 L 120 175 L 115 125 Z"
          fill="#FFFFFF"
          stroke="#1F2937"
          strokeWidth="2"
        />
        {/* Lab coat collar */}
        <Path
          d="M 85 115 L 90 110 L 110 110 L 115 115"
          fill="#FFFFFF"
          stroke="#1F2937"
          strokeWidth="2"
        />
        {/* Pocket protector with pens */}
        <Rect
          x="88"
          y="125"
          width="15"
          height="18"
          fill="#3B82F6"
          stroke="#1F2937"
          strokeWidth="1.5"
          rx="1"
        />
        <Line x1="91" y1="125" x2="91" y2="135" stroke="#FBBF24" strokeWidth="2" />
        <Line x1="95" y1="125" x2="95" y2="133" stroke="#EF4444" strokeWidth="2" />
        <Line x1="99" y1="125" x2="99" y2="137" stroke="#10B981" strokeWidth="2" />

        {/* LEFT ARM - Holding TEST TUBE! */}
        <G transform="translate(50, 140)">
          {/* Arm */}
          <Ellipse
            cx="0"
            cy="10"
            rx="10"
            ry="25"
            fill="#F97316"
            stroke="#1F2937"
            strokeWidth="2"
            transform="rotate(-20)"
          />
          {/* Hand/paw */}
          <Circle
            cx="-5"
            cy="30"
            r="8"
            fill="#FED7AA"
            stroke="#1F2937"
            strokeWidth="2"
          />

          {/* TEST TUBE */}
          <G transform="translate(-8, 35)">
            {/* Tube body */}
            <Rect
              x="0"
              y="0"
              width="12"
              height="35"
              rx="6"
              fill="rgba(173, 216, 230, 0.4)"
              stroke="#1F2937"
              strokeWidth="2"
            />
            {/* Orange liquid (basketball color!) */}
            <Rect
              x="2"
              y="20"
              width="8"
              height="13"
              rx="4"
              fill="#F97316"
              opacity="0.6"
            />
            {/* Cork/stopper */}
            <Rect
              x="3"
              y="-3"
              width="6"
              height="5"
              fill="#8B4513"
              stroke="#1F2937"
              strokeWidth="1.5"
              rx="1"
            />
            {/* Bubbles in liquid */}
            <Circle cx="6" cy="26" r="1.5" fill="#FFFFFF" opacity="0.7" />
            <Circle cx="8" cy="30" r="1" fill="#FFFFFF" opacity="0.7" />
            <Circle cx="5" cy="28" r="1" fill="#FFFFFF" opacity="0.7" />
          </G>
        </G>

        {/* RIGHT ARM - Holding BASKETBALL! */}
        <G transform="translate(150, 140)">
          {/* Arm */}
          <Ellipse
            cx="0"
            cy="10"
            rx="10"
            ry="25"
            fill="#F97316"
            stroke="#1F2937"
            strokeWidth="2"
            transform="rotate(20)"
          />
          {/* Hand/paw */}
          <Circle
            cx="5"
            cy="30"
            r="8"
            fill="#FED7AA"
            stroke="#1F2937"
            strokeWidth="2"
          />

          {/* BASKETBALL */}
          <G transform="translate(0, 45)">
            <Circle
              cx="0"
              cy="0"
              r="18"
              fill="#F97316"
              stroke="#1F2937"
              strokeWidth="2.5"
            />
            {/* Basketball lines */}
            <Path
              d="M 0 -18 L 0 18"
              stroke="#1F2937"
              strokeWidth="2"
            />
            <Path
              d="M -18 0 Q 0 -6 18 0"
              stroke="#1F2937"
              strokeWidth="2"
              fill="none"
            />
            <Path
              d="M -18 0 Q 0 6 18 0"
              stroke="#1F2937"
              strokeWidth="2"
              fill="none"
            />
          </G>
        </G>

        {/* Hair - messy nerd hair on top */}
        <G>
          <Path
            d="M 70 50 Q 75 40 80 45"
            stroke="#1F2937"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <Path
            d="M 85 45 Q 90 38 95 43"
            stroke="#1F2937"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <Path
            d="M 100 43 Q 105 38 110 43"
            stroke="#1F2937"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          <Path
            d="M 115 45 Q 120 40 125 48"
            stroke="#1F2937"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
        </G>

        {/* Sparkle effects (science is exciting!) */}
        <G opacity="0.6">
          <Path d="M 30 60 L 32 62 L 30 64 L 28 62 Z" fill="#FBBF24" />
          <Path d="M 170 70 L 172 72 L 170 74 L 168 72 Z" fill="#FBBF24" />
          <Path d="M 160 100 L 162 102 L 160 104 L 158 102 Z" fill="#10B981" />
        </G>
      </Svg>
    </View>
  );
}
