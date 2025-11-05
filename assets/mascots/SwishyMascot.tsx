import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path, Ellipse, G, Polygon } from 'react-native-svg';

interface SwishyMascotProps {
  size?: number;
  animated?: boolean;
}

/**
 * SWISHY - The playful, fun basketball mascot
 * Personality: Energetic, friendly, encouraging
 * Style: Round, bouncy, cute - like the ghost character
 */
export default function SwishyMascot({ size = 200, animated = false }: SwishyMascotProps) {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {/* Shadow */}
        <Ellipse
          cx="100"
          cy="185"
          rx="50"
          ry="8"
          fill="rgba(0,0,0,0.15)"
        />

        {/* Main body - blob/ghost shape */}
        <Path
          d="M 100 40
             C 60 40, 40 65, 40 95
             C 40 125, 50 140, 50 155
             L 55 165
             C 55 170, 60 175, 65 170
             L 70 160
             C 70 165, 75 170, 80 165
             L 85 155
             C 85 160, 90 165, 95 160
             L 100 150
             C 100 155, 105 160, 110 155
             L 115 165
             C 115 170, 120 175, 125 170
             L 130 160
             C 130 165, 135 170, 140 165
             L 145 155
             C 145 140, 155 125, 155 95
             C 155 65, 135 40, 100 40 Z"
          fill="#FFFFFF"
          stroke="#1F2937"
          strokeWidth="4"
        />

        {/* Basketball pattern accent on head */}
        <Circle
          cx="100"
          cy="70"
          r="25"
          fill="#F97316"
          opacity="0.3"
        />
        <Path
          d="M 80 70 Q 100 65 120 70"
          stroke="#F97316"
          strokeWidth="2"
          fill="none"
          opacity="0.5"
        />

        {/* Eyes */}
        <Circle cx="85" cy="90" r="7" fill="#1F2937" />
        <Circle cx="115" cy="90" r="7" fill="#1F2937" />

        {/* Happy smile */}
        <Path
          d="M 80 110 Q 100 120 120 110"
          stroke="#1F2937"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />

        {/* Rosy cheeks */}
        <Circle cx="70" cy="105" r="8" fill="#FCA5A5" opacity="0.5" />
        <Circle cx="130" cy="105" r="8" fill="#FCA5A5" opacity="0.5" />

        {/* Sweatband/headband */}
        <Path
          d="M 65 75 L 135 75 L 130 65 L 70 65 Z"
          fill="#F97316"
          stroke="#1F2937"
          strokeWidth="2"
        />

        {/* Small basketball floating nearby */}
        <G transform="translate(145, 85)">
          <Circle
            cx="0"
            cy="0"
            r="15"
            fill="#F97316"
            stroke="#1F2937"
            strokeWidth="2"
          />
          <Path
            d="M 0 -15 L 0 15"
            stroke="#1F2937"
            strokeWidth="1.5"
          />
          <Path
            d="M -15 0 Q 0 -5 15 0"
            stroke="#1F2937"
            strokeWidth="1.5"
            fill="none"
          />
        </G>

        {/* Energy lines (motivation vibes) */}
        <Path d="M 30 50 L 25 45 M 30 60 L 23 58" stroke="#F97316" strokeWidth="2" strokeLinecap="round" />
        <Path d="M 170 50 L 175 45 M 170 60 L 177 58" stroke="#F97316" strokeWidth="2" strokeLinecap="round" />
      </Svg>
    </View>
  );
}
