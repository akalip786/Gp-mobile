import React, { useContext, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { AuthContext } from '../contexts/AuthContext';
import FormScreen from '../components/FormScreen';
import { ChoiceField, ImageField, SignatureField, TextField } from '../components/FormFields';
import { BLOOD_GROUPS, CIVIL_STATUSES, GENDERS, TERMS_PAGE } from '../config/membership';
import { formatCnic, formatDateInput, isCnic, toIsoDate } from '../utils/membership';
import theme from '../config/theme';

const USERNAME = /^[a-z0-9._]{3,30}$/;

const text = (name, label, props = {}) => ({ name, label, required: true, ...props });
const optional = (name, label, props = {}) => ({ name, label, ...props });

/** Signed-in supporters already have an email and password, but must name a referrer. */
const buildSteps = (isSignedIn) => [
  {
    title: 'Account',
    fields: [
      text('cnic', 'CNIC No.', { keyboardType: 'number-pad', placeholder: '35102-1234567-1', format: formatCnic }),
      text('username', 'User Name', {
        autoCapitalize: 'none',
        autoCorrect: false,
        placeholder: 'e.g. ali.khan',
        format: (value) => value.toLowerCase().replace(/\s/g, ''),
      }),
      ...(isSignedIn
        ? []
        : [
            text('email', 'E-mail Address', { keyboardType: 'email-address', autoCapitalize: 'none', autoCorrect: false }),
            text('password', 'Password', { secureTextEntry: true, autoCapitalize: 'none', placeholder: 'At least 8 characters' }),
          ]),
      text('phone', 'Contact No.', { keyboardType: 'phone-pad', placeholder: '03xx-xxxxxxx' }),
      optional('alternatePhone', 'Other Contact No(s).', { keyboardType: 'phone-pad' }),
    ],
  },
  {
    title: 'Personal Details',
    fields: [
      text('fullName', 'Full Name (as mentioned in the CNIC)'),
      text('surname', 'Surname / Family Name'),
      text('fatherName', "Father's Name (as mentioned in the CNIC)"),
      optional('spouseName', "Spouse's Name (as mentioned in the CNIC)"),
      text('gender', 'Gender', { options: GENDERS }),
      text('civilStatus', 'Civil Status', { options: CIVIL_STATUSES }),
      text('nationality', 'Nationality'),
      text('dateOfBirth', 'Date of Birth', { keyboardType: 'number-pad', placeholder: 'DD/MM/YYYY', format: formatDateInput }),
      text('placeOfBirth', 'Place of Birth'),
      text('bloodGroup', 'Blood Group', { options: BLOOD_GROUPS }),
      text('languages', 'Linguistic Skills', { placeholder: 'e.g. Urdu, Punjabi, English' }),
      optional('identityMark', 'Identity Mark'),
    ],
  },
  {
    title: 'Address',
    fields: [
      text('address', 'Address', { multiline: true }),
      text('postalCode', 'Postal Code', { keyboardType: 'number-pad' }),
      text('tehsil', 'Tehsil / Town'),
      text('city', 'City'),
      text('district', 'District'),
      text('province', 'Province / State'),
      text('country', 'Country'),
    ],
  },
  {
    title: 'Background',
    fields: [
      text('education', 'Qualification'),
      text('occupation', 'Profession'),
      optional('affiliations', 'Affiliations (if any)', { multiline: true }),
      optional('socialMedia', 'Social Media Pages / Links', { multiline: true, autoCapitalize: 'none' }),
      optional('website', 'Website (if any)', { autoCapitalize: 'none', keyboardType: 'url' }),
      {
        name: 'referralCode',
        label: 'Referrer (referral code)',
        required: isSignedIn,
        autoCapitalize: 'characters',
        placeholder: 'e.g. AB12CDEF',
      },
    ],
  },
  { title: 'Documents & Declaration', fields: [] },
];

const findError = (fields, values) => {
  for (const { name, label, required } of fields) {
    const value = (values[name] || '').trim();
    if (required && !value) return `${label} is required.`;
    if (name === 'cnic' && !isCnic(value)) return 'CNIC No. must have 13 digits.';
    if (name === 'username' && !USERNAME.test(value)) {
      return 'User Name must be 3-30 letters, numbers, dots or underscores.';
    }
    if (name === 'email' && !/^\S+@\S+\.\S+$/.test(value)) return 'Please enter a valid e-mail address.';
    if (name === 'password' && values.password.length < 8) return 'Password must be at least 8 characters.';
    if (name === 'dateOfBirth' && !toIsoDate(value)) return 'Please enter a valid date of birth (DD/MM/YYYY).';
  }
  return '';
};

const findDocumentError = (documents, acceptedTerms) => {
  if (!documents.cnicFront || !documents.cnicBack) return 'Please add both sides of your CNIC.';
  if (!documents.photo) return 'Please add your latest photo.';
  if (!documents.signature) return 'Please add your digital signature.';
  if (!acceptedTerms) return 'Please accept the Membership Terms & Conditions.';
  return '';
};

const MemberFormScreen = ({ navigation }) => {
  const { user, mode, signUp, applyForMembership } = useContext(AuthContext);
  const isSignedIn = mode === 'authenticated';
  const steps = buildSteps(isSignedIn);

  const [step, setStep] = useState(0);
  const [values, setValues] = useState({
    nationality: 'Pakistani',
    country: 'Pakistan',
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    city: user?.city || '',
    district: user?.district || '',
    province: user?.province || '',
    username: user?.username || '',
  });
  const [documents, setDocuments] = useState({});
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef(null);

  const isLastStep = step === steps.length - 1;
  const setValue = (name) => (value) => setValues((current) => ({ ...current, [name]: value }));
  const setDocument = (name) => (value) => setDocuments((current) => ({ ...current, [name]: value }));

  const goToStep = (next) => {
    setError('');
    setStep(next);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const submit = async () => {
    const payload = {};
    for (const { name } of steps.flatMap((item) => item.fields)) {
      const value = name === 'password' ? values[name] : (values[name] || '').trim();
      if (value) payload[name] = value;
    }
    payload.dateOfBirth = toIsoDate(payload.dateOfBirth);
    payload.acceptedTerms = 'true';

    setBusy(true);
    try {
      if (isSignedIn) {
        await applyForMembership(payload, documents);
        Alert.alert('Application Submitted', 'Your member application is under review. An admin will approve it shortly.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        // On success the navigator switches to the signed-in screens by itself.
        await signUp({ ...payload, role: 'member' }, documents);
      }
    } catch (err) {
      setError(err?.toString() || 'Unable to submit your application.');
    } finally {
      setBusy(false);
    }
  };

  const handleNext = () => {
    const problem = isLastStep ? findDocumentError(documents, acceptedTerms) : findError(steps[step].fields, values);
    setError(problem);
    if (problem) return;
    if (isLastStep) submit();
    else goToStep(step + 1);
  };

  return (
    <FormScreen
      title="Member Registration"
      subtitle={`Step ${step + 1} of ${steps.length}: ${steps[step].title}`}
      progress={(step + 1) / steps.length}
      error={error}
      busy={busy}
      submitLabel={busy ? 'Submitting…' : isLastStep ? 'SUBMIT APPLICATION' : 'NEXT'}
      onSubmit={handleNext}
      onBack={() => (step ? goToStep(step - 1) : navigation.goBack())}
      scrollRef={scrollRef}
    >
      {steps[step].fields.map(({ name, format, options, ...field }) =>
        options ? (
          <ChoiceField key={name} {...field} options={options} value={values[name]} onChange={setValue(name)} />
        ) : (
          <TextField
            key={name}
            {...field}
            value={values[name] || ''}
            onChangeText={(value) => setValue(name)(format ? format(value) : value)}
          />
        ),
      )}

      {isLastStep ? (
        <>
          <ImageField label="Latest CNIC Copy (front)" required value={documents.cnicFront} onChange={setDocument('cnicFront')} />
          <ImageField label="Latest CNIC Copy (back)" required value={documents.cnicBack} onChange={setDocument('cnicBack')} />
          <ImageField label="Latest Photo" required value={documents.photo} onChange={setDocument('photo')} />
          <SignatureField label="Digital Signature" required value={documents.signature} onChange={setDocument('signature')} />

          <TouchableOpacity
            style={styles.terms}
            onPress={() => setAcceptedTerms((value) => !value)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: acceptedTerms }}
            accessibilityLabel="I accept the Membership Terms and Conditions"
          >
            <MaterialCommunityIcons
              name={acceptedTerms ? 'checkbox-marked' : 'checkbox-blank-outline'}
              size={24}
              color={theme.colors.primary}
            />
            <Text style={styles.termsText}>I accept the Membership Terms & Conditions</Text>
          </TouchableOpacity>
          <View style={styles.termsLinkRow}>
            <TouchableOpacity onPress={() => navigation.navigate('ContentPage', TERMS_PAGE)} accessibilityRole="link">
              <Text style={styles.termsLink}>Read the Terms & Conditions</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : null}
    </FormScreen>
  );
};

const styles = StyleSheet.create({
  terms: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  termsText: { flex: 1, marginLeft: 8, color: theme.colors.textHigh, fontSize: theme.fontSize.body },
  termsLinkRow: { alignItems: 'flex-start', paddingLeft: 32, paddingVertical: 6 },
  termsLink: { color: theme.colors.primary, fontWeight: theme.fontWeight.semi },
});

export default MemberFormScreen;
