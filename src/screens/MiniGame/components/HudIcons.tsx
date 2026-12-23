import Svg, { Circle, Path, Polygon, Rect } from 'react-native-svg';

type IconProps = {
  size?: number;
};

export function PauseIcon({ size = 22 }: IconProps) {
  return (
    <Svg height={size} viewBox="0 0 24 24" width={size}>
      <Rect fill="#5B6B86" height="14" rx="2.2" width="4.4" x="6.2" y="5" />
      <Rect fill="#5B6B86" height="14" rx="2.2" width="4.4" x="13.4" y="5" />
    </Svg>
  );
}

export function PlayIcon({ size = 22 }: IconProps) {
  return (
    <Svg height={size} viewBox="0 0 24 24" width={size}>
      <Path d="M8 5.5v13l11-6.5L8 5.5z" fill="#5B6B86" />
    </Svg>
  );
}

export function TargetIcon({ size = 54 }: IconProps) {
  return (
    <Svg height={size} viewBox="0 0 64 64" width={size}>
      <Circle cx="32" cy="34" fill="#FF8A73" r="22" />
      <Circle cx="32" cy="34" fill="#FFFFFF" r="16" />
      <Circle cx="32" cy="34" fill="#FF6B5A" r="10.5" />
      <Circle cx="32" cy="34" fill="#FFFFFF" r="5.2" />
      <Circle cx="32" cy="34" fill="#FF5A48" r="2.4" />
      <Path
        d="M18 16c4-7 12-10 18-8"
        fill="none"
        stroke="#FFB199"
        strokeLinecap="round"
        strokeWidth="4"
      />
      <Path
        d="M46 16c-3-6-9-9-14-8"
        fill="none"
        stroke="#FFD0C4"
        strokeLinecap="round"
        strokeWidth="3.5"
      />
    </Svg>
  );
}

export function StopwatchIcon({ size = 52 }: IconProps) {
  return (
    <Svg height={size} viewBox="0 0 64 64" width={size}>
      <Rect fill="#7EB6F5" height="7" rx="2.5" width="14" x="25" y="4" />
      <Circle cx="32" cy="36" fill="#5AA4F0" r="22" />
      <Circle cx="32" cy="36" fill="#F4FBFF" r="16.5" />
      <Circle cx="32" cy="36" fill="#2F6FBF" r="2.4" />
      <Path
        d="M32 36V24"
        stroke="#2F6FBF"
        strokeLinecap="round"
        strokeWidth="3.2"
      />
      <Path
        d="M32 36l8 5"
        stroke="#F25C6A"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <Circle cx="48.5" cy="18.5" fill="#7EB6F5" r="4.2" />
    </Svg>
  );
}

export function StarIcon({ size = 54 }: IconProps) {
  return (
    <Svg height={size} viewBox="0 0 64 64" width={size}>
      <Polygon
        fill="#FFD24A"
        points="32,6 39.2,22.4 57,24.2 43.6,36.2 47.6,53.6 32,44.6 16.4,53.6 20.4,36.2 7,24.2 24.8,22.4"
        stroke="#F0B429"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <Polygon
        fill="#FFE58A"
        points="32,14 36.4,24.2 47.4,25.4 39.2,32.8 41.6,43.4 32,38.2 22.4,43.4 24.8,32.8 16.6,25.4 27.6,24.2"
      />
    </Svg>
  );
}

export function SparkleIcon({ size = 16 }: IconProps) {
  return (
    <Svg height={size} viewBox="0 0 24 24" width={size}>
      <Path
        d="M12 1.8 13.7 8.4 20.4 10 13.7 11.6 12 18.2 10.3 11.6 3.6 10 10.3 8.4Z"
        fill="#FFE58A"
      />
    </Svg>
  );
}
