import React from 'react';
import Svg, { Path, Defs, LinearGradient, Stop, Polygon } from 'react-native-svg';

interface HexagonalGemProps {
  size?: number;
  color?: string;
}

export default function HexagonalGem({ size = 28, color = '#00B8D4' }: HexagonalGemProps) {
  const veryLightColor = '#D1F4FA';
  const lightColor = '#7DD3E8';
  const mediumColor = '#4FC3E0';
  const darkColor = '#0097B2';

  return (
    <Svg width={size} height={size * 1.2} viewBox="0 0 100 120">
      <Defs>
        {/* Gradients for different facets */}
        <LinearGradient id="topFacet1" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={veryLightColor} stopOpacity="1" />
          <Stop offset="100%" stopColor={lightColor} stopOpacity="1" />
        </LinearGradient>
        <LinearGradient id="topFacet2" x1="50%" y1="0%" x2="50%" y2="100%">
          <Stop offset="0%" stopColor={lightColor} stopOpacity="1" />
          <Stop offset="100%" stopColor={mediumColor} stopOpacity="1" />
        </LinearGradient>
        <LinearGradient id="topFacet3" x1="100%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor={mediumColor} stopOpacity="1" />
          <Stop offset="100%" stopColor={color} stopOpacity="1" />
        </LinearGradient>
        <LinearGradient id="middleFacet1" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor={veryLightColor} stopOpacity="1" />
          <Stop offset="100%" stopColor={lightColor} stopOpacity="1" />
        </LinearGradient>
        <LinearGradient id="middleFacet2" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor={lightColor} stopOpacity="1" />
          <Stop offset="100%" stopColor={mediumColor} stopOpacity="1" />
        </LinearGradient>
        <LinearGradient id="middleFacet3" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor={mediumColor} stopOpacity="1" />
          <Stop offset="100%" stopColor={color} stopOpacity="1" />
        </LinearGradient>
        <LinearGradient id="bottomFacet" x1="50%" y1="0%" x2="50%" y2="100%">
          <Stop offset="0%" stopColor={mediumColor} stopOpacity="1" />
          <Stop offset="100%" stopColor={color} stopOpacity="1" />
        </LinearGradient>
      </Defs>

      {/* Top pyramid - Left facet */}
      <Path d="M 20 30 L 50 5 L 35 30 Z" fill="url(#topFacet1)" />

      {/* Top pyramid - Center facet */}
      <Path d="M 35 30 L 50 5 L 65 30 Z" fill="url(#topFacet2)" />

      {/* Top pyramid - Right facet */}
      <Path d="M 65 30 L 50 5 L 80 30 Z" fill="url(#topFacet3)" />

      {/* Middle section - Far left facet */}
      <Path d="M 20 30 L 35 30 L 35 90 L 20 90 Z" fill="url(#middleFacet1)" />

      {/* Middle section - Center left facet */}
      <Path d="M 35 30 L 50 30 L 50 90 L 35 90 Z" fill="url(#middleFacet2)" />

      {/* Middle section - Center right facet */}
      <Path d="M 50 30 L 65 30 L 65 90 L 50 90 Z" fill="url(#middleFacet3)" />

      {/* Middle section - Far right facet */}
      <Path d="M 65 30 L 80 30 L 80 90 L 65 90 Z" fill="url(#bottomFacet)" />

      {/* Bottom pyramid - Left facet */}
      <Path d="M 20 90 L 35 90 L 50 115 Z" fill="url(#bottomFacet)" opacity="0.9" />

      {/* Bottom pyramid - Center facet */}
      <Path d="M 35 90 L 50 90 L 50 115 Z" fill={mediumColor} />

      {/* Bottom pyramid - Right facet */}
      <Path d="M 50 90 L 65 90 L 50 115 Z" fill={color} />

      {/* Bottom pyramid - Far right facet */}
      <Path d="M 65 90 L 80 90 L 50 115 Z" fill={darkColor} />
    </Svg>
  );
}
