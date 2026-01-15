import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, Platform, Modal } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

interface DateTimeInputProps {
  label: string;
  value: Date;
  onChange: (date: Date) => void;
  minimumDate?: Date;
  mode?: 'datetime' | 'date' | 'time';
  onPickerVisibilityChange?: (visible: boolean) => void;
}

const formatDateTime = (date: Date): string => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${month}/${day}/${year} ${hours}:${minutes}`;
};

export default function DateTimeInput({
  label,
  value,
  onChange,
  minimumDate,
  mode = 'datetime',
  onPickerVisibilityChange,
}: DateTimeInputProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [tempValue, setTempValue] = useState(value);

  useEffect(() => {
    if (!showPicker) {
      setTempValue(value);
    }
  }, [value, showPicker]);

  const handleChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
      onPickerVisibilityChange?.(false);
      if (selectedDate) {
        onChange(selectedDate);
      }
    } else {
      if (selectedDate) {
        const newDate = new Date(selectedDate);
        setTempValue(newDate);
      }
    }
  };

  const handlePress = () => {
    setTempValue(value);
    setShowPicker(true);
    onPickerVisibilityChange?.(true);
  };

  const handleCancel = () => {
    setTempValue(value);
    setShowPicker(false);
    onPickerVisibilityChange?.(false);
  };

  const handleDone = () => {
    onChange(tempValue);
    setShowPicker(false);
    onPickerVisibilityChange?.(false);
  };

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <Pressable onPress={handlePress}>
        <View style={styles.inputContainer}>
          <Text style={styles.inputText}>{formatDateTime(value)}</Text>
        </View>
      </Pressable>
      {Platform.OS === 'ios' ? (
        <Modal
          visible={showPicker}
          transparent={true}
          animationType="slide"
          onRequestClose={() => {
            handleCancel();
          }}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Pressable onPress={handleCancel}>
                  <Text style={styles.modalButton}>Cancel</Text>
                </Pressable>
                <View style={styles.modalTitleContainer}>
                  <Text style={styles.modalTitle}>
                    {tempValue.getFullYear()}
                  </Text>
                </View>
                <Pressable onPress={handleDone}>
                  <Text style={[styles.modalButton, styles.modalButtonDone]}>
                    Done
                  </Text>
                </Pressable>
              </View>
              <DateTimePicker
                value={tempValue}
                mode={mode}
                display="spinner"
                minimumDate={minimumDate}
                onChange={handleChange}
                style={styles.picker}
                themeVariant="light"
                textColor="#111111"
              />
            </View>
          </View>
        </Modal>
      ) : (
        showPicker && (
          <DateTimePicker
            value={value}
            mode={mode}
            display="default"
            minimumDate={minimumDate}
            onChange={handleChange}
          />
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    color: colors.muted,
    fontSize: typography.fontSize.xs,
    letterSpacing: 1.6,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  inputContainer: {
    paddingVertical: 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.separator,
    paddingBottom: 10,
  },
  inputText: {
    color: colors.foreground,
    fontSize: typography.fontSize.base,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 34,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E6E6E6',
  },
  modalTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  modalTitle: {
    color: '#111111',
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
  },
  modalButton: {
    color: '#111111',
    fontSize: typography.fontSize.base,
    minWidth: 60,
  },
  modalButtonDone: {
    fontWeight: typography.fontWeight.semibold,
    textAlign: 'right',
  },
  picker: {
    backgroundColor: '#FFFFFF',
  },
});
