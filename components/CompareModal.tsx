import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space } from '../theme';
import type { Homestay } from '../types';
import { distanceKm, SCHOOL } from '../utils/distance';
import { formatPrice } from '../utils/format';

interface CompareModalProps {
  visible: boolean;
  items: Homestay[]; // luôn truyền tối đa 2 homestay
  onClose: () => void;
  onSelect: (homestay: Homestay) => void;
}

// Ước tính thời gian đi xe máy khoảng 30 km/h (~2 phút/km, tối thiểu 5 phút)
function estimateMinutes(km: number): number {
  return Math.max(5, Math.round(km * 2));
}

// Modal so sánh trực quan 2 homestay cạnh nhau
export default function CompareModal({ visible, items, onClose, onSelect }: CompareModalProps) {
  if (items.length < 2) return null;

  const [a, b] = items;
  const distA = distanceKm(SCHOOL, a);
  const distB = distanceKm(SCHOOL, b);

  // Xác định nơi rẻ hơn và gần Trường hơn
  const priceWinner = a.price < b.price ? 'a' : a.price > b.price ? 'b' : 'tie';
  const distWinner = distA < distB ? 'a' : distA > distB ? 'b' : 'tie';

  const priceDiff = Math.abs(a.price - b.price);
  const distDiff = Math.abs(distA - distB).toFixed(1);

  // Tạo câu kết luận tự động dễ hiểu cho sinh viên
  let verdict = 'Hai homestay có giá và khoảng cách ngang nhau.';
  if (priceWinner !== 'tie' || distWinner !== 'tie') {
    const cheaper = priceWinner === 'a' ? a : b;
    const closer = distWinner === 'a' ? a : b;

    if (priceWinner === distWinner) {
      verdict = `🎀 Gợi ý: ${cheaper.name} vừa rẻ hơn ${formatPrice(priceDiff)}, vừa gần Trường hơn ${distDiff} km!`;
    } else if (priceWinner === 'tie') {
      verdict = `📍 Hai nơi bằng giá, nhưng ${closer.name} gần Trường hơn ${distDiff} km.`;
    } else if (distWinner === 'tie') {
      verdict = `💰 Hai nơi cách Trường ngang nhau, nhưng ${cheaper.name} rẻ hơn ${formatPrice(priceDiff)}.`;
    } else {
      verdict = `⚖️ ${cheaper.name} rẻ hơn ${formatPrice(priceDiff)}, còn ${closer.name} gần Trường hơn ${distDiff} km.`;
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.box}>
          <Text style={styles.title}>⚖️ So sánh nhanh 2 homestay</Text>

          {/* Tên & khu vực */}
          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.badgeNum}>1</Text>
              <Text style={styles.name} numberOfLines={2}>
                {a.name}
              </Text>
              <Text style={styles.area}>📍 {a.area}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.col}>
              <Text style={styles.badgeNum}>2</Text>
              <Text style={styles.name} numberOfLines={2}>
                {b.name}
              </Text>
              <Text style={styles.area}>📍 {b.area}</Text>
            </View>
          </View>

          {/* So sánh giá phòng */}
          <Text style={styles.sectionLabel}>Giá / đêm</Text>
          <View style={styles.row}>
            <View style={[styles.metricBox, priceWinner === 'a' && styles.metricWin]}>
              <Text style={styles.metricValue}>{formatPrice(a.price)}</Text>
              {priceWinner === 'a' && <Text style={styles.winTag}>💰 Rẻ hơn</Text>}
            </View>
            <View style={[styles.metricBox, priceWinner === 'b' && styles.metricWin]}>
              <Text style={styles.metricValue}>{formatPrice(b.price)}</Text>
              {priceWinner === 'b' && <Text style={styles.winTag}>💰 Rẻ hơn</Text>}
            </View>
          </View>

          {/* So sánh khoảng cách tới Trường */}
          <Text style={styles.sectionLabel}>Khoảng cách tới Trường (xe máy dự tính)</Text>
          <View style={styles.row}>
            <View style={[styles.metricBox, distWinner === 'a' && styles.metricWin]}>
              <Text style={styles.metricValue}>{distA.toFixed(1)} km</Text>
              <Text style={styles.subText}>~{estimateMinutes(distA)} phút</Text>
              {distWinner === 'a' && <Text style={styles.winTag}>📍 Gần hơn</Text>}
            </View>
            <View style={[styles.metricBox, distWinner === 'b' && styles.metricWin]}>
              <Text style={styles.metricValue}>{distB.toFixed(1)} km</Text>
              <Text style={styles.subText}>~{estimateMinutes(distB)} phút</Text>
              {distWinner === 'b' && <Text style={styles.winTag}>📍 Gần hơn</Text>}
            </View>
          </View>

          {/* Kết luận tự động */}
          <View style={styles.verdictBox}>
            <Text style={styles.verdictText}>{verdict}</Text>
          </View>

          {/* Nút mở nhanh chi tiết từng nơi */}
          <View style={styles.actionRow}>
            <Pressable style={[styles.actionBtn, styles.pickBtn]} onPress={() => onSelect(a)}>
              <Text style={styles.pickText} numberOfLines={1}>
                Xem {a.name}
              </Text>
            </Pressable>
            <Pressable style={[styles.actionBtn, styles.pickBtn]} onPress={() => onSelect(b)}>
              <Text style={styles.pickText} numberOfLines={1}>
                Xem {b.name}
              </Text>
            </Pressable>
          </View>

          <Pressable style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Đóng</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: space.md,
  },
  box: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    padding: space.lg,
    borderRadius: radius.card,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.brandDark,
    textAlign: 'center',
    marginBottom: space.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: space.sm,
  },
  col: { flex: 1, alignItems: 'center', paddingVertical: space.xs },
  divider: { width: 1, backgroundColor: colors.border },
  badgeNum: {
    width: 24,
    height: 24,
    lineHeight: 24,
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '800',
    color: '#fff',
    backgroundColor: colors.brand,
    overflow: 'hidden',
    marginBottom: 4,
  },
  name: { fontSize: 16, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  area: { marginTop: 2, fontSize: 12, color: colors.mute },
  sectionLabel: {
    marginTop: space.md,
    marginBottom: 6,
    fontSize: 12,
    fontWeight: '700',
    color: colors.mute,
    textAlign: 'center',
  },
  metricBox: {
    flex: 1,
    padding: space.sm + 2,
    borderRadius: radius.sm,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  metricWin: {
    backgroundColor: colors.brandSoft,
    borderColor: colors.brand,
  },
  metricValue: { fontSize: 16, fontWeight: '800', color: colors.ink },
  subText: { marginTop: 2, fontSize: 12, color: colors.mute },
  winTag: { marginTop: 4, fontSize: 12, fontWeight: '700', color: colors.brandDark },
  verdictBox: {
    marginTop: space.md,
    padding: space.sm + 4,
    borderRadius: radius.sm,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.border,
  },
  verdictText: { fontSize: 13, lineHeight: 19, fontWeight: '600', color: colors.ink, textAlign: 'center' },
  actionRow: { flexDirection: 'row', gap: space.sm, marginTop: space.md },
  actionBtn: { flex: 1, paddingVertical: 11, paddingHorizontal: space.sm, borderRadius: radius.pill, alignItems: 'center' },
  pickBtn: { backgroundColor: colors.brand },
  pickText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  closeBtn: {
    marginTop: space.sm,
    paddingVertical: 11,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  closeText: { color: colors.ink, fontSize: 14, fontWeight: '700' },
});
