import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors, radius, space } from '../theme';
import type { RootStackParamList } from '../types';
import { formatPrice } from '../utils/format';

type Props = NativeStackScreenProps<RootStackParamList, 'Booking'>;

// Số điện thoại: bắt đầu bằng 0, theo sau là đúng 9 chữ số (tổng 10 chữ số)
// ^ : bắt đầu chuỗi, \d{9} : 9 chữ số, $ : kết thúc chuỗi
const PHONE_REGEX = /^0\d{9}$/;

// TODO 6: form đặt phòng và kiểm tra dữ liệu
// TODO 7: hộp thoại xác nhận (Modal)
export default function BookingScreen({ route, navigation }: Props) {
  const { homestay } = route.params;

  // State của form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [breakfast, setBreakfast] = useState(false);

  // State lỗi của từng ô ('' nghĩa là không có lỗi)
  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  // State hiển thị Modal xác nhận
  const [showConfirm, setShowConfirm] = useState(false);

  // Kiểm tra dữ liệu, trả về true nếu hợp lệ
  const validate = () => {
    let ok = true;

    // trim() bỏ khoảng trắng 2 đầu -> chuỗi chỉ có dấu cách cũng bị coi là trống
    if (name.trim() === '') {
      setNameError('Vui lòng nhập họ và tên');
      ok = false;
    } else {
      setNameError('');
    }

    if (!PHONE_REGEX.test(phone.trim())) {
      setPhoneError('Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0');
      ok = false;
    } else {
      setPhoneError('');
    }

    return ok;
  };

  // Nhấn "Xác nhận đặt phòng": chỉ mở Modal khi dữ liệu hợp lệ
  const handleSubmit = () => {
    if (validate()) {
      setShowConfirm(true);
    }
  };

  // "Huỷ": chỉ đóng Modal, KHÔNG xoá state -> dữ liệu đã nhập vẫn còn
  const handleCancel = () => {
    setShowConfirm(false);
  };

  // "Đồng ý": báo thành công rồi quay về màn hình danh sách (đầu stack)
  const handleAgree = () => {
    const message = `Cảm ơn ${name.trim()} đã đặt phòng tại ${homestay.name}!`;
    setShowConfirm(false); // đóng Modal
    navigation.popToTop(); // quay về màn hình Home (bỏ qua Detail, Booking)
    // Đợi Modal đóng hẳn rồi mới hiện Alert (trên iPhone, Alert mở cùng lúc
    // Modal đang đóng có thể bị ẩn mất)
    setTimeout(() => {
      Alert.alert('Đặt phòng thành công', message);
    }, 400);
  };

  return (
    // KeyboardAvoidingView: đẩy nội dung lên để bàn phím không che ô nhập
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Thông tin homestay đang đặt */}
        <View style={styles.headerCard}>
          <Text style={styles.headerLabel}>🐱 Bạn đang đặt</Text>
          <Text style={styles.headerName}>{homestay.name}</Text>
          <Text style={styles.headerPrice}>{formatPrice(homestay.price)} / đêm</Text>
        </View>

        {/* Ô Họ và tên */}
        <Text style={styles.label}>Họ và tên</Text>
        <TextInput
          style={[styles.input, nameError !== '' && styles.inputError]}
          placeholder="Ví dụ: Nguyễn Văn A"
          placeholderTextColor={colors.mute}
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (nameError) setNameError(''); // đang sửa thì ẩn lỗi cũ
          }}
          autoCapitalize="words"
          returnKeyType="next"
        />
        {nameError !== '' && <Text style={styles.errorText}>{nameError}</Text>}

        {/* Ô Số điện thoại */}
        <Text style={styles.label}>Số điện thoại</Text>
        <TextInput
          style={[styles.input, phoneError !== '' && styles.inputError]}
          placeholder="Ví dụ: 0912345678"
          placeholderTextColor={colors.mute}
          value={phone}
          onChangeText={(text) => {
            setPhone(text);
            if (phoneError) setPhoneError('');
          }}
          keyboardType="phone-pad"
          maxLength={10}
        />
        {phoneError !== '' && <Text style={styles.errorText}>{phoneError}</Text>}

        {/* Công tắc Có ăn sáng */}
        <View style={styles.switchRow}>
          <View style={styles.flex}>
            <Text style={styles.switchLabel}>Có ăn sáng</Text>
            <Text style={styles.switchSub}>{breakfast ? 'Đã chọn bữa sáng' : 'Không dùng bữa sáng'}</Text>
          </View>
          <Switch
            value={breakfast}
            onValueChange={setBreakfast}
            trackColor={{ false: colors.border, true: colors.brand }}
            thumbColor="#ffffff"
          />
        </View>

        {/* Nút xác nhận */}
        <Pressable style={({ pressed }) => [styles.submitButton, pressed && styles.pressed]} onPress={handleSubmit}>
          <Text style={styles.submitText}>Xác nhận đặt phòng</Text>
        </Pressable>
      </ScrollView>

      {/* TODO 7: Modal tóm tắt thông tin */}
      <Modal visible={showConfirm} transparent animationType="fade" onRequestClose={handleCancel}>
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>🎀 Xác nhận đặt phòng</Text>

            <SummaryRow label="Homestay" value={homestay.name} />
            <SummaryRow label="Giá phòng" value={formatPrice(homestay.price)} highlight />
            <SummaryRow label="Họ và tên" value={name.trim()} />
            <SummaryRow label="Số điện thoại" value={phone.trim()} />
            <SummaryRow label="Ăn sáng" value={breakfast ? 'Có' : 'Không'} />

            <View style={styles.modalButtons}>
              <Pressable style={[styles.modalButton, styles.cancelButton]} onPress={handleCancel}>
                <Text style={styles.cancelText}>Huỷ</Text>
              </Pressable>
              <Pressable style={[styles.modalButton, styles.agreeButton]} onPress={handleAgree}>
                <Text style={styles.agreeText}>Đồng ý</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

// Component nhỏ hiển thị một dòng "nhãn : giá trị" trong Modal
function SummaryRow({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={[styles.summaryValue, highlight && styles.summaryHighlight]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: space.md, paddingBottom: space.lg * 3 },
  headerCard: {
    padding: space.md,
    borderRadius: radius.card,
    backgroundColor: colors.brandSoft,
    marginBottom: space.sm,
  },
  headerLabel: { fontSize: 13, color: colors.mute },
  headerName: { marginTop: 2, fontSize: 22, fontWeight: '800', color: colors.ink },
  headerPrice: { marginTop: 2, fontSize: 16, fontWeight: '700', color: colors.brandDark },
  label: { marginTop: space.md, marginBottom: 6, fontSize: 15, fontWeight: '600', color: colors.ink },
  input: {
    paddingHorizontal: space.md,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.ink,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  inputError: { borderColor: colors.error },
  errorText: { marginTop: 6, fontSize: 13, color: colors.error }, // chữ đỏ ngay dưới ô
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: space.lg,
    padding: space.md,
    borderRadius: radius.sm,
    backgroundColor: colors.cream,
  },
  switchLabel: { fontSize: 16, fontWeight: '600', color: colors.ink },
  switchSub: { marginTop: 2, fontSize: 13, color: colors.mute },
  submitButton: {
    marginTop: space.lg,
    paddingVertical: 16,
    borderRadius: radius.pill,
    backgroundColor: colors.brand,
    alignItems: 'center',
    elevation: 3,
  },
  submitText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  pressed: { opacity: 0.8 },
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    padding: space.lg,
  },
  modalBox: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    padding: space.lg,
    borderRadius: radius.card,
    backgroundColor: colors.bg,
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: colors.ink, marginBottom: space.md, textAlign: 'center' },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  summaryLabel: { fontSize: 15, color: colors.mute },
  summaryValue: { flexShrink: 1, marginLeft: space.md, fontSize: 15, fontWeight: '600', color: colors.ink, textAlign: 'right' },
  summaryHighlight: { color: colors.brandDark, fontWeight: '800' },
  modalButtons: { flexDirection: 'row', gap: space.md, marginTop: space.lg },
  modalButton: { flex: 1, paddingVertical: 14, borderRadius: radius.pill, alignItems: 'center' },
  cancelButton: { backgroundColor: colors.cream },
  agreeButton: { backgroundColor: colors.brand },
  cancelText: { fontSize: 16, fontWeight: '700', color: colors.ink },
  agreeText: { fontSize: 16, fontWeight: '800', color: '#fff' },
});
