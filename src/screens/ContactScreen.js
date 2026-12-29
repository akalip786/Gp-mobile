import React, { useContext, useState } from 'react';
import { Alert } from 'react-native';
import { AuthContext } from '../contexts/AuthContext';
import FormScreen from '../components/FormScreen';
import { TextField } from '../components/FormFields';
import { sendContactMessage } from '../services/contactService';

const FIELDS = [
  { name: 'name', label: 'Full Name', required: true, maxLength: 100, autoCapitalize: 'words' },
  { name: 'email', label: 'Email', required: true, maxLength: 150, keyboardType: 'email-address', autoCapitalize: 'none' },
  { name: 'phone', label: 'Phone Number', maxLength: 20, keyboardType: 'phone-pad' },
  { name: 'subject', label: 'Subject', required: true, maxLength: 150 },
  { name: 'message', label: 'Message', required: true, maxLength: 3000, multiline: true },
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ContactScreen = ({ navigation }) => {
  const { user } = useContext(AuthContext);
  const [values, setValues] = useState({
    name: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    subject: '',
    message: '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    const trimmed = Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value.trim()]));
    const missing = FIELDS.find(({ name, required }) => required && !trimmed[name]);
    if (missing) {
      setError(`${missing.label} is required.`);
      return;
    }
    if (!EMAIL.test(trimmed.email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setBusy(true);
    try {
      await sendContactMessage(trimmed);
      Alert.alert('Message Sent', 'Thank you for contacting us. Our team will get back to you.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      setError(err?.toString() || 'Unable to send your message.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <FormScreen
      title="Contact Us"
      subtitle="Send us a message and our team will reply."
      error={error}
      busy={busy}
      submitLabel={busy ? 'Sending…' : 'SEND MESSAGE'}
      onSubmit={handleSubmit}
      onBack={() => navigation.goBack()}
    >
      {FIELDS.map(({ name, ...field }) => (
        <TextField
          key={name}
          {...field}
          value={values[name]}
          onChangeText={(value) => setValues((current) => ({ ...current, [name]: value }))}
        />
      ))}
    </FormScreen>
  );
};

export default ContactScreen;
