import React from 'react';
import Svg, { Path, G, Rect, Polygon } from 'react-native-svg';

interface TrainingIconProps {
  size?: number;
  color?: string;
}

export default function TrainingIcon({ size = 24, color = '#000' }: TrainingIconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 1024 1536" fill="none">
      <G>
        <Path
          d="M365.64,364.26c-.76,5.65.55,12.67,0,18.49-26.32.81-54.27-5.05-73.95,16.46-10.06,11-12.97,23.4-13.95,38.01.7,96.86-1.47,193.95,1.11,290.68,4.26,26.29,25.74,45.78,52.28,47.64h363.73c29.36-2.59,51.21-27.41,52.45-56.47-2.32-92.05,3.4-185.4-1.04-276.87-1.05-21.66-1.76-34.99-20.03-48.89-6.96-5.29-18.63-10.56-27.43-10.56h-39.46c-2.3-5.39.71-10.49.09-15.56-.23-1.9-2.07-1.32-2.09-2.02-.1-3.97,1.4-3.58-1.18-8.74-9.38-18.75-33.22-23.9-51.3-14.7-7.21,3.67-16.45,15.27-16.45,23.51v17.49h-151.86c.16-11.66.02-22.62-7.16-32.31-16.15-21.8-59.96-14.59-63.77,13.82Z"
          fill={color}
        />
        <Path
          d="M725.29,511.67v214.36c0,11.49-17.68,27.65-29.48,27.47l-364.68.05c-12.62,1.06-31.43-15.15-31.43-27.53v-214.36h425.58Z"
          fill={color}
        />
        <Rect
          x={387.36}
          y={550.88}
          width={45}
          height={61}
          rx={8}
          fill={color}
          opacity={0.6}
        />
        <Rect
          x={497.26}
          y={550.88}
          width={45}
          height={61}
          rx={8}
          fill={color}
          opacity={0.6}
        />
        <Rect
          x={605.15}
          y={550.88}
          width={45}
          height={61}
          rx={8}
          fill={color}
          opacity={0.6}
        />
        <Rect
          x={388.36}
          y={647.82}
          width={45}
          height={61}
          rx={8}
          fill={color}
          opacity={0.6}
        />
        <Rect
          x={496.25}
          y={647.82}
          width={45}
          height={61}
          rx={8}
          fill={color}
          opacity={0.6}
        />
        <Rect
          x={607.17}
          y={647.84}
          width={45}
          height={61}
          rx={8}
          fill={color}
          opacity={0.6}
        />
      </G>
    </Svg>
  );
}
