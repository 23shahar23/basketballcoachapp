# Custom SVG Icons Guide

## Overview
This folder contains custom SVG icon components for the basketball coach app. The home screen now uses **MaterialCommunityIcons** for modern, detailed icons, but you can add custom SVG icons for even more unique designs.

## Quick Start - Using MaterialCommunityIcons (Already Done!)
The home screen has been upgraded to use MaterialCommunityIcons which provides more modern, detailed icons:

- **Training Schedule**: `calendar-month` (more modern calendar)
- **Statistics**: `chart-box` (boxed chart with details)
- **Games**: `basketball` (detailed basketball icon)
- **Challenges**: `trophy-award` (trophy with ribbon/award detail)

These icons are already integrated and look much better than FontAwesome5!

## Adding Custom SVG Icons

### Step 1: Find Your Icons
Download SVG icons from these recommended free sources:

**Best Sources:**
1. **Iconify** (https://iconify.design)
   - Huge collection of icon sets
   - Search, preview, and download SVG
   - Basketball-specific: search "basketball", "sports", "court"

2. **Heroicons** (https://heroicons.com)
   - Beautiful, consistent design system
   - Outline and solid versions
   - Clean, modern style

3. **Lucide Icons** (https://lucide.dev)
   - Fork of Feather Icons
   - Consistent, beautiful designs
   - Great for sports/activity icons

4. **Flaticon** (https://flaticon.com)
   - Massive library
   - Basketball-themed packs available
   - Free with attribution

### Step 2: Convert SVG to React Native Component

1. Download your SVG file
2. Open it in a text editor
3. Find the `<path d="..." />` elements - this is the icon's shape
4. Copy the path data
5. Create a new file in this folder (e.g., `BasketballHoopIcon.tsx`)
6. Use `ExampleCustomIcon.tsx` as a template
7. Replace the Path component with your SVG paths

**Example:**

If your SVG file looks like this:
```xml
<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
</svg>
```

Your component becomes:
```tsx
import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface IconProps {
  size?: number;
  color?: string;
}

export default function StarIcon({ size = 24, color = '#000000' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
        fill={color}
      />
    </Svg>
  );
}
```

### Step 3: Use Your Custom Icon

Import and use it like any other component:

```tsx
import StarIcon from '../../components/icons/StarIcon';

// In your JSX:
<StarIcon size={36} color="#FFFFFF" />
```

### Step 4: Replace MaterialCommunityIcons (Optional)

In `app/(tabs)/home.tsx`, replace any MaterialCommunityIcons with your custom icon:

**Before:**
```tsx
<MaterialCommunityIcons name="basketball" size={36} color="#FFFFFF" />
```

**After:**
```tsx
<BasketballHoopIcon size={36} color="#FFFFFF" />
```

## Icon Recommendations for Basketball App

### High Priority (Main Features)
- **Custom Basketball Hoop** - for Games
- **Custom Whistle** - for Training
- **Custom Stopwatch/Timer** - for Challenges
- **Custom Court Diagram** - for Statistics

### Medium Priority
- **Custom Jersey/Uniform** - for Team
- **Custom Scoreboard** - for Games
- **Custom Medal** - for Achievements
- **Custom Clipboard** - for Coach features

## Tips for Best Results

1. **Consistent Style**: Use icons from the same set/family for visual consistency
2. **ViewBox**: Most icons use `viewBox="0 0 24 24"` - keep it consistent
3. **Colors**: Always make your icons accept a `color` prop for flexibility
4. **Size**: Default to 24px, but accept a `size` prop
5. **Simplicity**: Simpler icons look better at small sizes
6. **Test**: Always test icons at different sizes (24px, 36px, 48px)

## MaterialCommunityIcons Reference

Browse all available icons: https://materialdesignicons.com/

Common basketball/sports icons:
- `basketball`
- `basketball-hoop`
- `basketball-hoop-outline`
- `whistle`
- `scoreboard`
- `strategy`
- `clipboard-text`
- `timer`
- `medal`
- `trophy`
- `trophy-award`
- `trophy-variant`
- `account-group` (team)
- `run` (training)

## Need Help?

- Check `ExampleCustomIcon.tsx` for a template
- SVG path syntax: https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorial/Paths
- react-native-svg docs: https://github.com/software-mansion/react-native-svg
