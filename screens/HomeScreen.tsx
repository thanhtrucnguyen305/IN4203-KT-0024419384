import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import CompareModal from '../components/CompareModal';
import HomestayCard from '../components/HomestayCard';
import { fetchHomestays } from '../services/api';
import { colors, radius, space } from '../theme';
import type { Homestay, RootStackParamList } from '../types';
import { distanceKm, SCHOOL } from '../utils/distance';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

// ===== PHẦN 2: các lựa chọn sắp xếp =====
type SortKey = 'default' | 'priceAsc' | 'priceDesc' | 'nearest';

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'default', label: 'Mặc định' },
  { key: 'priceAsc', label: 'Giá thấp → cao' },
  { key: 'priceDesc', label: 'Giá cao → thấp' },
  { key: 'nearest', label: 'Gần trường nhất' },
];

// Hàm sắp xếp: trả về MẢNG MỚI, không làm thay đổi mảng truyền vào
function sortHomestays(list: Homestay[], sortKey: SortKey): Homestay[] {
  // Mặc định: giữ nguyên thứ tự ban đầu nhận từ fetchHomestays()
  if (sortKey === 'default') return list;

  // [...list] tạo bản sao, vì sort() sắp xếp trực tiếp trên mảng gọi nó
  const copy = [...list];
  if (sortKey === 'priceAsc') {
    copy.sort((a, b) => a.price - b.price); // a trước b nếu a rẻ hơn
  } else if (sortKey === 'priceDesc') {
    copy.sort((a, b) => b.price - a.price); // a trước b nếu a đắt hơn
  } else if (sortKey === 'nearest') {
    // So sánh khoảng cách tới Trường tính bằng distanceKm()
    copy.sort((a, b) => distanceKm(SCHOOL, a) - distanceKm(SCHOOL, b));
  }
  return copy;
}

export default function HomeScreen({ navigation }: Props) {
  // ----- State của màn hình -----
  const [homestays, setHomestays] = useState<Homestay[]>([]); // dữ liệu gốc
  const [loading, setLoading] = useState(true); // đang tải?
  const [error, setError] = useState(''); // thông báo lỗi (nếu có)
  const [query, setQuery] = useState(''); // nội dung ô tìm kiếm
  const [favorites, setFavorites] = useState<string[]>([]); // danh sách id đã yêu thích
  const [sortKey, setSortKey] = useState<SortKey>('default'); // PHẦN 2: lựa chọn sắp xếp
  // Trạng thái chế độ so sánh 2 homestay
  const [compareMode, setCompareMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);

  // TODO 3: lấy dữ liệu bằng fetchHomestays()
  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchHomestays(); // chờ "API" trả về (khoảng 1 giây)
      setHomestays(data);
    } catch (e) {
      setError('Không tải được dữ liệu. Vui lòng thử lại.');
    } finally {
      setLoading(false); // dù thành công hay lỗi đều tắt vòng quay
    }
  };

  // useEffect với mảng phụ thuộc rỗng [] -> chỉ chạy 1 lần khi màn hình mở
  useEffect(() => {
    loadData();
  }, []);

  // TODO 8: bật/tắt yêu thích theo id của từng homestay
  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id)
        ? prev.filter((favId) => favId !== id) // đã có -> bỏ ra
        : [...prev, id], // chưa có -> thêm vào
    );
  };

  // Bật/tắt chế độ so sánh 2 homestay
  const toggleCompareMode = () => {
    setCompareMode((prev) => !prev);
    setSelectedIds([]);
    setShowCompare(false);
  };

  // Chọn hoặc bỏ chọn homestay để so sánh (tối đa 2 nơi)
  const toggleSelectCompare = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((itemId) => itemId !== id);
      if (prev.length >= 2) return [prev[1], id]; // thay nơi cũ nhất bằng nơi mới chọn
      return [...prev, id];
    });
  };

  // TODO 4: lọc theo tên, không phân biệt chữ hoa/thường
  const keyword = query.trim().toLowerCase();
  const filtered = homestays.filter((h) => h.name.toLowerCase().includes(keyword));

  // PHẦN 2: sắp xếp kết quả đã lọc -> tìm kiếm và sắp xếp dùng cùng lúc được
  const visible = sortHomestays(filtered, sortKey);
  const currentSortLabel = SORT_OPTIONS.find((o) => o.key === sortKey)?.label;
  const compareItems = selectedIds
    .map((id) => homestays.find((h) => h.id === id))
    .filter((item): item is Homestay => item !== undefined);

  // Trạng thái đang tải: hiện vòng quay
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.brand} />
        <Text style={styles.centerText}>Đang tải danh sách homestay...</Text>
      </View>
    );
  }

  // Trạng thái lỗi: hiện thông báo và nút thử lại
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable style={styles.retryButton} onPress={loadData}>
          <Text style={styles.retryText}>Thử lại</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Băng chào mừng trang trí (mèo + nơ) */}
      <View style={styles.banner}>
        <Text style={styles.bannerIcon}>🐱</Text>
        <View style={styles.bannerTextBox}>
          <Text style={styles.bannerTitle}>Chào bạn! 🎀</Text>
          <Text style={styles.bannerSub}>Tìm homestay xinh xắn gần Trường nhé</Text>
        </View>
      </View>

      {/* TODO 4: ô tìm kiếm */}
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm theo tên homestay..."
          placeholderTextColor={colors.mute}
          value={query}
          onChangeText={setQuery} // cập nhật state mỗi lần gõ -> lọc ngay
          autoCorrect={false}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')} hitSlop={10}>
            <Text style={styles.clearText}>✕</Text>
          </Pressable>
        )}
      </View>

      {/* PHẦN 2: bộ điều khiển sắp xếp */}
      <View style={styles.sortRow}>
        {SORT_OPTIONS.map((option) => {
          const active = option.key === sortKey;
          return (
            <Pressable
              key={option.key}
              onPress={() => setSortKey(option.key)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {active ? '✓ ' : ''}
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.summaryRow}>
        <Text style={styles.summary}>
          Sắp xếp: <Text style={styles.summaryStrong}>{currentSortLabel}</Text> · {visible.length} homestay
        </Text>
        <Pressable
          onPress={toggleCompareMode}
          style={[styles.compareToggle, compareMode && styles.compareToggleActive]}
        >
          <Text style={[styles.compareToggleText, compareMode && styles.compareToggleTextActive]}>
            {compareMode ? '✕ Huỷ' : '⚖️ So sánh'}
          </Text>
        </Pressable>
      </View>

      {/* Thanh trạng thái khi đang ở chế độ so sánh 2 homestay */}
      {compareMode && (
        <View style={styles.compareBar}>
          <Text style={styles.compareBarText}>
            Chọn 2 homestay ({selectedIds.length}/2)
          </Text>
          <Pressable
            disabled={selectedIds.length < 2}
            onPress={() => setShowCompare(true)}
            style={[styles.compareGoBtn, selectedIds.length < 2 && styles.compareGoDisabled]}
          >
            <Text style={styles.compareGoText}>Xem so sánh</Text>
          </Pressable>
        </View>
      )}

      {/* TODO 3: danh sách bằng FlatList */}
      <FlatList
        data={visible}
        keyExtractor={(item) => item.id}
        extraData={{ favorites, compareMode, selectedIds }} // vẽ lại khi yêu thích hoặc chọn so sánh đổi
        renderItem={({ item }) => {
          const idx = compareMode ? selectedIds.indexOf(item.id) : -1;
          return (
            <HomestayCard
              homestay={item}
              isFavorite={favorites.includes(item.id)}
              compareIndex={idx >= 0 ? idx + 1 : undefined}
              onPress={() => {
                if (compareMode) {
                  toggleSelectCompare(item.id);
                } else {
                  navigation.navigate('Detail', { homestay: item });
                }
              }}
              onLongPress={() => toggleFavorite(item.id)}
            />
          );
        }}
        ItemSeparatorComponent={() => <View style={{ height: space.md }} />}
        ListEmptyComponent={<Text style={styles.empty}>Không tìm thấy</Text>}
        ListFooterComponent={<Text style={styles.hint}>🎀 Mẹo: nhấn giữ một thẻ để thêm/bỏ yêu thích ♥</Text>}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      />

      {/* Modal so sánh nhanh 2 homestay */}
      <CompareModal
        visible={showCompare}
        items={compareItems}
        onClose={() => setShowCompare(false)}
        onSelect={(homestay) => {
          setShowCompare(false);
          setCompareMode(false);
          setSelectedIds([]);
          navigation.navigate('Detail', { homestay });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: space.md, paddingTop: space.md, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.lg, backgroundColor: colors.bg },
  centerText: { marginTop: space.md, fontSize: 15, color: colors.mute },
  errorText: { fontSize: 16, color: colors.error, textAlign: 'center' },
  retryButton: {
    marginTop: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.brand,
  },
  retryText: { color: '#fff', fontWeight: '700' },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.md,
    marginBottom: space.md,
    borderRadius: radius.card,
    backgroundColor: colors.brandSoft,
  },
  bannerIcon: { fontSize: 40, marginRight: space.md },
  bannerTextBox: { flex: 1 },
  bannerTitle: { fontSize: 18, fontWeight: '800', color: colors.brandDark },
  bannerSub: { marginTop: 2, fontSize: 13, color: colors.ink },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchIcon: { fontSize: 16, marginRight: space.sm },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 16, color: colors.ink },
  clearText: { fontSize: 16, color: colors.mute, paddingLeft: space.sm },
  sortRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.md },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.brand, borderColor: colors.brand },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.ink },
  chipTextActive: { color: '#fff' },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: space.sm,
    marginBottom: space.sm,
    gap: space.sm,
  },
  summary: { flex: 1, fontSize: 13, color: colors.mute },
  summaryStrong: { fontWeight: '700', color: colors.brandDark },
  compareToggle: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.brand,
  },
  compareToggleActive: { backgroundColor: colors.brandDark, borderColor: colors.brandDark },
  compareToggleText: { fontSize: 12, fontWeight: '700', color: colors.brandDark },
  compareToggleTextActive: { color: '#fff' },
  compareBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    marginBottom: space.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.brandSoft,
    borderWidth: 1,
    borderColor: colors.brand,
  },
  compareBarText: { fontSize: 13, fontWeight: '700', color: colors.ink },
  compareGoBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.brandDark,
  },
  compareGoDisabled: { opacity: 0.4 },
  compareGoText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  listContent: { paddingTop: space.sm, paddingBottom: space.lg * 2, flexGrow: 1 },
  empty: { marginTop: space.lg * 2, textAlign: 'center', fontSize: 16, color: colors.mute },
  hint: { marginTop: space.lg, textAlign: 'center', fontSize: 12, color: colors.mute },
});
