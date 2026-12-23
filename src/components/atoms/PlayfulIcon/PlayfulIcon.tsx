import Svg, { Circle, Path, Rect } from 'react-native-svg';

type IconProps = {
  color: string;
  size?: number;
};

const STAR_PATH =
  'M12 2.35c.28 0 .54.16.66.42l2.18 4.42 4.88.71c.3.04.54.25.63.53.1.29.02.6-.2.81l-3.53 3.44.83 4.86c.05.3-.07.6-.32.77-.24.18-.57.2-.84.06L12 16.98l-4.29 2.25c-.27.14-.6.12-.84-.06-.25-.17-.37-.47-.32-.77l.83-4.86-3.53-3.44c-.22-.21-.3-.52-.2-.81.09-.28.33-.49.63-.53l4.88-.71 2.18-4.42c.12-.26.38-.42.66-.42z';

export function StarIcon({
  color,
  filled,
  size = 22,
}: IconProps & { filled: boolean }) {
  return (
    <Svg height={size} viewBox="0 0 24 24" width={size}>
      <Path
        d={STAR_PATH}
        fill={filled ? color : 'none'}
        stroke={color}
        strokeLinejoin="round"
        strokeWidth={filled ? 0.4 : 1.7}
      />
    </Svg>
  );
}

export function GamepadIcon({ color, size = 36 }: IconProps) {
  return (
    <Svg height={size} viewBox="0 0 48 48" width={size}>
      <Path
        d="M14.2 16.5h19.6c4.3 0 7.8 3.2 8.3 7.4l.7 6.2c.5 4.3-2.8 8-7.1 8-2.2 0-4.2-1-5.5-2.7l-1.4-1.8H19.2l-1.4 1.8c-1.3 1.7-3.3 2.7-5.5 2.7-4.3 0-7.6-3.7-7.1-8l.7-6.2c.5-4.2 4-7.4 8.3-7.4z"
        fill={color}
      />
      <Rect fill="#FFFFFF" height={2.4} rx={1.2} width={8} x={12.2} y={24.3} />
      <Rect fill="#FFFFFF" height={8} rx={1.2} width={2.4} x={15} y={21.5} />
      <Circle cx={32.2} cy={23.4} fill="#FFFFFF" r={1.7} />
      <Circle cx={35.6} cy={26.6} fill="#FFFFFF" r={1.7} />
    </Svg>
  );
}

export function PlayIcon({ color, size = 22 }: IconProps) {
  return (
    <Svg height={size} viewBox="0 0 24 24" width={size}>
      <Path d="M8 5.4v13.2L19.2 12 8 5.4z" fill={color} />
    </Svg>
  );
}

export function ChevronLeftIcon({ color, size = 22 }: IconProps) {
  return (
    <Svg height={size} viewBox="0 0 24 24" width={size}>
      <Path
        d="M14.8 5.2 8.4 12l6.4 6.8"
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2.8}
      />
    </Svg>
  );
}

export function BackspaceIcon({ color, size = 30 }: IconProps) {
  return (
    <Svg height={size} viewBox="0 0 32 32" width={size}>
      <Path
        d="M12.2 7.5h13.1c1.5 0 2.7 1.2 2.7 2.7v11.6c0 1.5-1.2 2.7-2.7 2.7H12.2L5.4 16l6.8-8.5z"
        fill="none"
        stroke={color}
        strokeLinejoin="round"
        strokeWidth={2.2}
      />
      <Path
        d="m16.2 12.4 6.2 7.2M22.4 12.4l-6.2 7.2"
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={2.2}
      />
    </Svg>
  );
}

export function CheckIcon({ color, size = 32 }: IconProps) {
  return (
    <Svg height={size} viewBox="0 0 24 24" width={size}>
      <Path
        d="m5.2 12.4 4.4 4.4 9.2-9.6"
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={3}
      />
    </Svg>
  );
}

export function TrophyIcon({ color, size = 22 }: IconProps) {
  return (
    <Svg height={size} viewBox="0 0 24 24" width={size}>
      <Path
        d="M7.2 4.2h9.6v2.1c0 3.3-2.1 6-4.8 6s-4.8-2.7-4.8-6V4.2z"
        fill={color}
      />
      <Path
        d="M7.2 5.4H5.1c-.8 0-1.5.7-1.5 1.5 0 2 1.5 3.6 3.6 3.8M16.8 5.4h2.1c.8 0 1.5.7 1.5 1.5 0 2-1.5 3.6-3.6 3.8"
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.6}
      />
      <Rect fill={color} height={2.2} rx={0.6} width={2.2} x={10.9} y={12.1} />
      <Path d="M8.4 18.6h7.2v1.6H8.4z" fill={color} />
      <Path d="M9.6 16.4h4.8v2.2H9.6z" fill={color} />
    </Svg>
  );
}
