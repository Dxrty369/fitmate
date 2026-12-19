import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '../theme';

export type IconName =
  | 'home'
  | 'dumbbell'
  | 'apple'
  | 'clipboard'
  | 'chart'
  | 'sparkle'
  | 'flame'
  | 'scale'
  | 'check'
  | 'plus'
  | 'close'
  | 'trash'
  | 'scan'
  | 'flash'
  | 'star'
  | 'info'
  | 'chevron';

export function Icon({
  name,
  size = 22,
  color = colors.text,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  const common = { width: size, height: size, viewBox: '0 0 24 24' };
  switch (name) {
    case 'home':
      return (
        <Svg {...common}>
          <Path d="M3 10.8 12 3l9 7.8V21h-6.2v-6H9.2v6H3z" fill={color} />
        </Svg>
      );
    case 'dumbbell':
      return (
        <Svg {...common}>
          <Path
            d="M2 8h3v8H2zM19 8h3v8h-3zM5 10h2.6v4H5zM16.4 10H19v4h-2.6zM7.6 11h8.8v2H7.6z"
            fill={color}
          />
        </Svg>
      );
    case 'apple':
      return (
        <Svg {...common}>
          <Path
            d="M12 8.2c2.7-1.8 5.8.2 5.8 4.1 0 4.7-3.1 8.4-5.8 8.4S6.2 17 6.2 12.3c0-3.9 3-5.9 5.8-4.1z"
            fill={color}
          />
          <Path d="M12 8.2V5.4" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
          <Path d="M12 5.4c0-1.6 1.3-2.9 2.9-2.9 0 1.6-1.3 2.9-2.9 2.9z" fill={color} />
        </Svg>
      );
    case 'clipboard':
      return (
        <Svg {...common}>
          <Rect x={5} y={3.5} width={14} height={17.5} rx={2.5} stroke={color} strokeWidth={1.8} fill="none" />
          <Rect x={9.5} y={2} width={5} height={3.5} rx={1.2} fill={color} />
          <Path
            d="M9 10h6M9 13.5h6M9 17h4"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </Svg>
      );
    case 'chart':
      return (
        <Svg {...common}>
          <Path d="M4 20v-7h4v7zM10 20V5h4v15zM16 20v-9h4v9z" fill={color} />
        </Svg>
      );
    case 'sparkle':
      return (
        <Svg {...common}>
          <Path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" fill={color} />
        </Svg>
      );
    case 'flame':
      return (
        <Svg {...common}>
          <Path
            d="M12 2.5c1.2 3.8 5.2 5.3 5.2 10a5.2 5.2 0 0 1-10.4 0c0-2.6 1.6-4 2.2-6.7.9 1.6 1.9 2.6 3 3.3-.2-2.6 0-4.6 0-6.6z"
            fill={color}
          />
        </Svg>
      );
    case 'scale':
      return (
        <Svg {...common}>
          <Rect x={3.5} y={3.5} width={17} height={17} rx={4} stroke={color} strokeWidth={1.8} fill="none" />
          <Path
            d="M8 14a4.5 4.5 0 0 1 8 0"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            fill="none"
          />
          <Path d="M12 13l2-3" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
        </Svg>
      );
    case 'check':
      return (
        <Svg {...common}>
          <Path
            d="M4.5 12.5 9.5 17.5 19.5 6.5"
            stroke={color}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
      );
    case 'plus':
      return (
        <Svg {...common}>
          <Path d="M12 5v14M5 12h14" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
        </Svg>
      );
    case 'close':
      return (
        <Svg {...common}>
          <Path d="M6 6l12 12M18 6 6 18" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
        </Svg>
      );
    case 'trash':
      return (
        <Svg {...common}>
          <Path
            d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
      );
    case 'scan':
      return (
        <Svg {...common}>
          <Path
            d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            fill="none"
          />
          <Path d="M7 12h10" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
        </Svg>
      );
    case 'flash':
      return (
        <Svg {...common}>
          <Path d="M13 2 4 14h6l-1 8 9-12h-6z" fill={color} />
        </Svg>
      );
    case 'star':
      return (
        <Svg {...common}>
          <Path
            d="M12 2.8l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.6l-5.8 3.1 1.1-6.5L2.6 9.6l6.5-.9z"
            fill={color}
          />
        </Svg>
      );
    case 'info':
      return (
        <Svg {...common}>
          <Circle cx={12} cy={12} r={9} stroke={color} strokeWidth={1.8} fill="none" />
          <Circle cx={12} cy={8.2} r={1.3} fill={color} />
          <Path d="M12 11v6" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
        </Svg>
      );
    case 'chevron':
      return (
        <Svg {...common}>
          <Path
            d="M9 5l7 7-7 7"
            stroke={color}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </Svg>
      );
    default:
      return null;
  }
}
