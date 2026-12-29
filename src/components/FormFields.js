import React, { useEffect, useRef, useState } from 'react';
import { Alert, Image, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import SignatureCanvas from 'react-native-signature-canvas';
import theme from '../config/theme';

const Label = ({ label, required }) => (
  <Text style={styles.label}>
    {label}
    {required ? <Text style={styles.required}> *</Text> : null}
  </Text>
);

export const TextField = ({ label, required, multiline, secureTextEntry, ...inputProps }) => {
  const [hidden, setHidden] = useState(true);
  return (
    <View style={styles.group}>
      <Label label={label} required={required} />
      <View style={styles.inputWrap}>
        <TextInput
          style={[styles.input, multiline && styles.multiline, secureTextEntry && styles.inputWithIcon]}
          placeholderTextColor={theme.colors.textLow}
          accessibilityLabel={label}
          multiline={multiline}
          secureTextEntry={secureTextEntry && hidden}
          {...inputProps}
        />
        {secureTextEntry ? (
          <TouchableOpacity
            style={styles.eye}
            onPress={() => setHidden((value) => !value)}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
          >
            <MaterialCommunityIcons
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={22}
              color={theme.colors.textMedium}
            />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

export const ChoiceField = ({ label, required, options, value, onChange }) => (
  <View style={styles.group}>
    <Label label={label} required={required} />
    <View style={styles.choices}>
      {options.map((item) => {
        const selected = item.value === value;
        return (
          <TouchableOpacity
            key={item.value}
            style={[styles.choice, selected && styles.choiceSelected]}
            onPress={() => onChange(item.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={`${label}: ${item.label}`}
          >
            <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{item.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  </View>
);

// Resized on the device: uploads stay small on mobile data and in the bucket.
const PICKER_OPTIONS = { mediaType: 'photo', maxWidth: 1600, maxHeight: 1600, quality: 0.7 };

export const ImageField = ({ label, required, value, onChange }) => {
  const pick = async (launch) => {
    const result = await launch(PICKER_OPTIONS);
    if (result.didCancel) return;
    const asset = result.assets?.[0];
    if (!asset?.uri) {
      Alert.alert(
        'Unable to add image',
        result.errorCode === 'permission'
          ? 'Please allow access to your camera or photos in Settings.'
          : result.errorCode === 'camera_unavailable'
            ? 'The camera is not available on this device.'
            : 'Please try another image.',
      );
      return;
    }
    onChange({ uri: asset.uri, type: asset.type || 'image/jpeg', name: asset.fileName || 'image.jpg' });
  };

  const choose = () =>
    Alert.alert(label, undefined, [
      { text: 'Take Photo', onPress: () => pick(launchCamera) },
      { text: 'Choose from Gallery', onPress: () => pick(launchImageLibrary) },
      { text: 'Cancel', style: 'cancel' },
    ]);

  return (
    <View style={styles.group}>
      <Label label={label} required={required} />
      <TouchableOpacity
        style={styles.upload}
        onPress={choose}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? 'change image' : 'add image'}`}
      >
        {value ? (
          <Image source={{ uri: value.uri }} style={styles.preview} resizeMode="contain" />
        ) : (
          <>
            <MaterialCommunityIcons name="camera-plus-outline" size={28} color={theme.colors.primary} />
            <Text style={styles.uploadText}>Tap to add</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
};

// Hides the library's own footer; the native buttons below are used instead.
const SIGNATURE_STYLE = `
  .m-signature-pad { box-shadow: none; border: none; margin: 0; height: 100%; }
  .m-signature-pad--body { border: none; }
  .m-signature-pad--footer { display: none; }
  body, html { height: 100%; margin: 0; }
`;

// The pad can lose its background if it is resized mid-stroke, and transparent
// PNGs look black in many viewers. Always export on solid white.
const EXPORT_ON_WHITE = `
  signaturePad.toDataURL = function (type) {
    var source = this.canvas;
    var output = document.createElement('canvas');
    output.width = source.width;
    output.height = source.height;
    var context = output.getContext('2d');
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, output.width, output.height);
    context.drawImage(source, 0, 0);
    return output.toDataURL(type);
  };
  true;
`;

// Time for the modal to finish sliding in and the pad to take its final size.
const PAD_SETTLE_MS = 400;

/** Value is a PNG data URI. Signing happens in a modal so the form doesn't scroll under the finger. */
export const SignatureField = ({ label, required, value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const pad = useRef(null);
  const settleTimer = useRef(null);
  const insets = useSafeAreaInsets(); // SafeAreaView gets no insets inside a Modal

  const close = () => {
    clearTimeout(settleTimer.current);
    setReady(false);
    setOpen(false);
  };

  // Strokes drawn while the pad is still opening come out distorted.
  const handlePadLoaded = () => {
    clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => setReady(true), PAD_SETTLE_MS);
  };

  useEffect(() => () => clearTimeout(settleTimer.current), []);

  return (
    <View style={styles.group}>
      <Label label={label} required={required} />
      <TouchableOpacity
        style={styles.upload}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? 'sign again' : 'sign'}`}
      >
        {value ? (
          <Image source={{ uri: value }} style={styles.preview} resizeMode="contain" />
        ) : (
          <>
            <MaterialCommunityIcons name="draw" size={28} color={theme.colors.primary} />
            <Text style={styles.uploadText}>Tap to sign</Text>
          </>
        )}
      </TouchableOpacity>

      <Modal visible={open} animationType="slide" onRequestClose={close}>
        <View style={[styles.modal, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
          <Text style={styles.modalTitle}>Sign inside the box</Text>
          <View style={styles.pad} pointerEvents={ready ? 'auto' : 'none'}>
            <SignatureCanvas
              ref={pad}
              webStyle={SIGNATURE_STYLE}
              backgroundColor="#FFFFFF"
              penColor="#14181F"
              webviewProps={{ injectedJavaScript: EXPORT_ON_WHITE }}
              onLoadEnd={handlePadLoaded}
              onOK={(image) => {
                onChange(image);
                close();
              }}
              onEmpty={() => Alert.alert('Signature required', 'Please sign before saving.')}
            />
          </View>
          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.modalButton} onPress={close}>
              <Text style={styles.modalButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalButton} onPress={() => pad.current?.clearSignature()}>
              <Text style={styles.modalButtonText}>Clear</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.modalPrimary]}
              onPress={() => pad.current?.readSignature()}
            >
              <Text style={[styles.modalButtonText, styles.modalPrimaryText]}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  group: { marginBottom: theme.spacing.md },
  label: {
    fontSize: theme.fontSize.label,
    color: theme.colors.textHigh,
    marginBottom: theme.spacing.xs,
    fontWeight: theme.fontWeight.medium,
  },
  required: { color: theme.colors.error },
  inputWrap: { justifyContent: 'center' },
  input: {
    minHeight: 52,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.small,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
    color: theme.colors.textHigh,
  },
  inputWithIcon: { paddingRight: 48 },
  multiline: { minHeight: 96, paddingTop: theme.spacing.sm, textAlignVertical: 'top' },
  eye: { position: 'absolute', right: 8, padding: 8 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.small,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
  choiceSelected: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  choiceText: { color: theme.colors.textHigh, fontWeight: theme.fontWeight.medium },
  choiceTextSelected: { color: theme.colors.surface },
  upload: {
    height: 140,
    borderRadius: theme.radius.small,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  uploadText: { marginTop: 6, color: theme.colors.primary, fontWeight: theme.fontWeight.semi },
  preview: { width: '100%', height: '100%' },
  modal: { flex: 1, backgroundColor: theme.colors.background, paddingHorizontal: theme.spacing.md },
  modalTitle: {
    fontSize: theme.fontSize.subtitle,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.textHigh,
    textAlign: 'center',
    marginVertical: theme.spacing.md,
  },
  pad: {
    height: 280,
    marginHorizontal: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.textLow,
    borderRadius: theme.radius.small,
    overflow: 'hidden',
  },
  modalActions: { flexDirection: 'row', gap: 8, padding: theme.spacing.md },
  modalButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderRadius: theme.radius.button,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  modalPrimary: { backgroundColor: theme.colors.primary },
  modalButtonText: { color: theme.colors.primary, fontWeight: theme.fontWeight.bold },
  modalPrimaryText: { color: theme.colors.surface },
});
