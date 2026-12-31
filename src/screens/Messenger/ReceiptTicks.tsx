import type { MessageStatus } from './types';

import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const GRAY = '#8696A0';
const BLUE = '#34B7F1';

type ReceiptTicksProps = {
  size?: number;
  status: MessageStatus;
};

function Check({
  color,
  offsetX = 0,
  size,
}: {
  color: string;
  offsetX?: number;
  size: number;
}) {
  return (
    <Svg
      height={size}
      style={{ left: offsetX, position: 'absolute' }}
      viewBox="0 0 16 16"
      width={size}
    >
      <Path
        d="M2.4 8.3 6.1 12l7.5-8.2"
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.9}
      />
    </Svg>
  );
}

export function ReceiptTicks({ size = 14, status }: ReceiptTicksProps) {
  const doubled = status !== 'sent';
  const color = status === 'read' ? BLUE : GRAY;
  const width = doubled ? size + 6 : size;

  return (
    <View
      accessibilityLabel={status}
      style={{ height: size, width }}
      testID={`receipt-${status}`}
    >
      <Check color={color} size={size} />
      {doubled ? <Check color={color} offsetX={6} size={size} /> : undefined}
    </View>
  );
}
