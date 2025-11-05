import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path, Ellipse, G } from 'react-native-svg';

interface SwishMascotProps {
  size?: number;
  mood?: 'happy' | 'excited' | 'celebrating';
}

export default function SwishMascot({ size = 200, mood = 'happy' }: SwishMascotProps) {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {/* Shadow */}
        <Ellipse
          cx="100"
          cy="180"
          rx="60"
          ry="10"
          fill="rgba(0,0,0,0.1)"
        />

        {/* Body - Basketball shaped */}
        <Circle
          cx="100"
          cy="100"
          r="70"
          fill="#F97316"
          stroke="#1F2937"
          strokeWidth="4"
        />

        {/* Basketball lines */}
        <Path
          d="M 100 30 Q 120 100 100 170"
          stroke="#FB923C"
          strokeWidth="3"
          fill="none"
        />
        <Path
          d="M 100 30 Q 80 100 100 170"
          stroke="#FB923C"
          strokeWidth="3"
          fill="none"
        />
        <Path
          d="M 40 100 Q 100 90 160 100"
          stroke="#FB923C"
          strokeWidth="3"
          fill="none"
        />

        {/* Face background */}
        <Circle
          cx="100"
          cy="100"
          r="50"
          fill="#FFFFFF"
        />

        {/* Eyes */}
        <Circle cx="85" cy="90" r="8" fill="#1F2937" />
        <Circle cx="115" cy="90" r="8" fill="#1F2937" />

        {/* Eye shine */}
        <Circle cx="87" cy="88" r="3" fill="#FFFFFF" />
        <Circle cx="117" cy="88" r="3" fill="#FFFFFF" />

        {/* Happy Smile */}
        <Path
          d="M 80 110 Q 100 125 120 110"
          stroke="#1F2937"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />

        {/* Blush marks */}
        <Circle cx="70" cy="105" r="6" fill="#FCA5A5" opacity="0.6" />
        <Circle cx="130" cy="105" r="6" fill="#FCA5A5" opacity="0.6" />

        {/* Headband */}
        <Path
          d="M 40 70 Q 100 60 160 70"
          stroke="#FFFFFF"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}
