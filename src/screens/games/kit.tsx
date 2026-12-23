/**
 * Shared pieces for the mini-games: the result card and common styles.
 */
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme';

export function ResultCard({
  title,
  detail,
  onAgain,
  onBack,
}: {
  title: string;
  detail: string;
  onAgain: () => void;
  onBack: () => void;
}) {
  return (
    <View style={gs.result}>
      <Text style={gs.resultTitle}>{title}</Text>
      <Text style={gs.resultDetail}>{detail}</Text>
      <View style={gs.resultRow}>
        <Pressable style={gs.miniBtn} onPress={onAgain} testID="play-again">
          <Text style={gs.miniBtnText}>↻ Play again</Text>
        </Pressable>
        <Pressable style={gs.miniBtn} onPress={onBack}>
          <Text style={gs.miniBtnText}>Back</Text>
        </Pressable>
      </View>
    </View>
  );
}

/** Standard reward line for the result card. */
export function rewardLine(won: boolean, r: { coins: number; happy: number } | null): string {
  const coins = r ? r.coins : 0;
  const happy = r ? r.happy : 0;
  return `+${coins} coins, +${happy} happiness.${won ? ' Weight −1!' : ''}`;
}

export const gs = StyleSheet.create({
  gameArea: {
    marginTop: 12,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: COLORS.cardBorder,
    borderRadius: 14,
    padding: 10,
    minHeight: 180,
  },
  gTitle: {
    fontWeight: '800',
    color: COLORS.text,
    fontSize: 15,
    marginBottom: 6,
  },
  gStatus: {
    fontSize: 13,
    color: COLORS.textSoft,
    marginBottom: 8,
  },
  bold: {
    fontWeight: '800',
  },
  row: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
    flexWrap: 'wrap',
  },
  miniBtn: {
    borderWidth: 2,
    borderColor: '#f3c6d3',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigBtn: {
    flexGrow: 1,
    minWidth: 64,
  },
  miniBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  bigBtnText: {
    fontSize: 20,
  },
  field: {
    position: 'relative',
    height: 180,
    backgroundColor: '#fff6ec',
    borderRadius: 10,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#f3c6d3',
    overflow: 'hidden',
  },
  result: {
    paddingVertical: 8,
  },
  resultTitle: {
    fontWeight: '800',
    color: COLORS.text,
    fontSize: 17,
    marginBottom: 6,
  },
  resultDetail: {
    fontSize: 13,
    color: COLORS.textSoft,
    marginBottom: 10,
  },
  resultRow: {
    flexDirection: 'row',
    gap: 6,
  },
});
