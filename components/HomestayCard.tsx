import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space } from '../theme';
import type { Homestay } from '../types';
import { formatPrice } from '../utils/format';

// Dữ liệu component nhận từ component cha (HomeScreen) thông qua props
interface HomestayCardProps {
  homestay: Homestay;
  isFavorite?: boolean; // true -> hiện trái tim
  compareIndex?: number; // 1 hoặc 2 khi đang chọn trong chế độ so sánh
  onPress?: () => void; // chạm: mở màn hình chi tiết (hoặc chọn so sánh)
  onLongPress?: () => void; // nhấn giữ: bật/tắt yêu thích
}

// TODO 2: thẻ xếp theo hàng ngang: [ô chữ cái] [tên + khu vực] [giá]
// TODO 8: hiện trái tim khi thẻ được đánh dấu yêu thích
export default function HomestayCard({
  homestay,
  isFavorite = false,
  compareIndex,
  onPress,
  onLongPress,
}: HomestayCardProps) {
  // Lấy chữ cái đầu tiên của tên, ví dụ "Nhà Sen" -> "N"
  const firstLetter = homestay.name.charAt(0).toUpperCase();
  const isComparing = compareIndex !== undefined;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={400} // giữ 0,4 giây thì tính là nhấn giữ
      style={({ pressed }) => [
        styles.card,
        isFavorite && styles.cardFavorite,
        isComparing && styles.cardCompare,
        pressed && styles.cardPressed,
      ]}
    >
      {/* Bên trái: ô vuông chứa chữ cái đầu */}
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{firstLetter}</Text>
        {/* Nơ trang trí ở góc ô vuông (hoặc số 1/2 khi chọn so sánh) */}
        {isComparing ? (
          <View style={styles.compareBadge}>
            <Text style={styles.compareBadgeText}>{compareIndex}</Text>
          </View>
        ) : (
          <Text style={styles.bow}>🎀</Text>
        )}
      </View>

      {/* Ở giữa: tên và khu vực (flex: 1 để chiếm phần còn lại) */}
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {homestay.name}
          </Text>
          {isFavorite && <Text style={styles.heart}>♥</Text>}
        </View>
        <Text style={styles.area} numberOfLines={1}>
          📍 {homestay.area}
        </Text>
      </View>

      {/* Bên phải: giá phòng */}
      <View style={styles.priceBox}>
        <Text style={styles.price}>{formatPrice(homestay.price)}</Text>
        <Text style={styles.perNight}>/ đêm</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', // xếp các phần tử theo hàng ngang
    alignItems: 'center',
    padding: space.md,
    borderRadius: radius.card,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    // Đổ bóng nhẹ (iOS: shadow*, Android: elevation)
    shadowColor: colors.brandDark,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardFavorite: { borderColor: colors.accent, backgroundColor: '#fff0f3' },
  cardCompare: { borderColor: colors.brandDark, borderWidth: 2, backgroundColor: colors.brandSoft },
  cardPressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: radius.sm,
    backgroundColor: colors.brandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 24, fontWeight: '800', color: colors.brandDark },
  bow: { position: 'absolute', top: -8, right: -8, fontSize: 18 },
  compareBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.brandDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compareBadgeText: { color: '#fff', fontSize: 13, fontWeight: '800' },
  info: { flex: 1, marginHorizontal: space.md },
  nameRow: { flexDirection: 'row', alignItems: 'center' },
  name: { flexShrink: 1, fontSize: 17, fontWeight: '700', color: colors.ink },
  heart: { marginLeft: 6, fontSize: 18, color: colors.accent },
  area: { marginTop: 4, fontSize: 14, color: colors.mute },
  priceBox: { alignItems: 'flex-end' },
  price: { fontSize: 16, fontWeight: '800', color: colors.brandDark },
  perNight: { fontSize: 12, color: colors.mute },
});
