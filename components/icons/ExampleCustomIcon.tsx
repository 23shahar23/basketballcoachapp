import React from 'react';
import Svg, { Path, Circle, Rect } from 'react-native-svg';

interface CustomIconProps {
  size?: number;
  color?: string;
}

/**
 * Example Custom SVG Icon Component
 *
 * To create your own custom icon:
 * 1. Download an SVG file from sources like:
 *    - Iconify (iconify.design)
 *    - Heroicons (heroicons.com)
 *    - Lucide Icons (lucide.dev)
 *    - Flaticon (flaticon.com)
 *
 * 2. Open the SVG file in a text editor
 * 3. Copy the path data from the <path d="..." /> elements
 * 4. Replace the Path components below with your SVG paths
 * 5. Adjust the viewBox to match your SVG (usually found in <svg viewBox="0 0 24 24">)
 * 6. Rename this file and the component to match your icon name
 *
 * Example: If your icon is a basketball hoop, name it:
 * - File: BasketballHoopIcon.tsx
 * - Component: BasketballHoopIcon
 */
export default function ExampleCustomIcon({ size = 24, color = '#000000' }: CustomIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Replace these Path components with your SVG paths */}
      {/* Example: Simple star icon */}
      <Path
        d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
        fill={color}
      />
    </Svg>
  );
}
