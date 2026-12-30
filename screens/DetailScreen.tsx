import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, space } from '../theme';
import type { RootStackParamList } from '../types';
import { distanceKm, SCHOOL } from '../utils/distance';
import { formatPrice } from '../utils/format';

type Props = NativeStackScreenProps<RootStackParamList, 'Detail'>;

// TODO 5: hiển thị homestay nhận được từ màn hình Home
export default function DetailScreen({ route, navigation }: Props) {
  // Lấy homestay được truyền qua params khi navigate('Detail', { homestay })
  const { homestay } = route.params;

  // Tính khoảng cách từ Trường tới homestay, làm tròn 1 chữ số thập phân
  // toFixed(1): 4.2567 -> "4.3"
  const distance = distanceKm(SCHOOL, homestay).toFixed(1);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Khối đầu trang: chữ cái + tên + khu vực */}
      <View style={styles.hero}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{homestay.name.charAt(0).toUpperCase()}</Text>
          <Text style={styles.bow}>🎀</Text>
        </View>
        <Text style={styles.name}>{homestay.name}</Text>
        <Text style={styles.area}>📍 {homestay.area}</Text>
      </View>

      {/* Giá và khoảng cách */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Giá phòng</Text>
          <Text style={styles.priceValue}>{formatPrice(homestay.price)}</Text>
          <Text style={styles.statSub}>mỗi đêm</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Cách Trường</Text>
          <Text style={styles.statValue}>{distance} km</Text>
          <Text style={styles.statSub}>đường chim bay</Text>
        </View>
      </View>

      {/* Mô tả */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Mô tả</Text>
        <Text style={styles.desc}>{homestay.desc}</Text>
      </View>

      {/* Nút Đặt phòng: chuyển sang màn hình Booking, gửi kèm homestay */}
      <Pressable
        style={({ pressed }) => [styles.bookButton, pressed && styles.pressed]}
        onPress={() => navigation.navigate('Booking', { homestay })}
      >
        <Text style={styles.bookText}>🎀 Đặt phòng</Text>
      </Pressable>

      {/* Nút quay lại danh sách */}
      <Pressable style={({ pressed }) => [styles.backButton, pressed && styles.pressed]} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← Quay lại danh sách</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: space.md, paddingBottom: space.lg * 2 },
  hero: {
    alignItems: 'center',
    padding: space.lg,
    borderRadius: radius.card,
    backgroundColor: colors.brandSoft,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 38, fontWeight: '800', color: colors.brandDark },
  bow: { position: 'absolute', top: -12, right: -12, fontSize: 28 },
  name: { marginTop: space.md, fontSize: 26, fontWeight: '800', color: colors.ink, textAlign: 'center' },
  area: { marginTop: space.xs, fontSize: 15, color: colors.mute },
  statsRow: { flexDirection: 'row', gap: space.md, marginTop: space.md },
  statBox: {
    flex: 1,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statLabel: { fontSize: 13, color: colors.mute },
  priceValue: { marginTop: space.xs, fontSize: 20, fontWeight: '800', color: colors.brandDark },
  statValue: { marginTop: space.xs, fontSize: 20, fontWeight: '800', color: colors.ink },
  statSub: { fontSize: 12, color: colors.mute },
  section: {
    marginTop: space.md,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.ink, marginBottom: space.sm },
  desc: { fontSize: 15, lineHeight: 22, color: colors.ink },
  bookButton: {
    marginTop: space.lg,
    paddingVertical: 16,
    borderRadius: radius.pill,
    backgroundColor: colors.brand,
    alignItems: 'center',
    shadowColor: colors.brandDark,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  bookText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  backButton: {
    marginTop: space.md,
    paddingVertical: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.cream,
    alignItems: 'center',
  },
  backText: { color: colors.brandDark, fontSize: 15, fontWeight: '700' },
  pressed: { opacity: 0.8 },
});
