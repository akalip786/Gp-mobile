import React, { useContext, useState } from 'react';
import { Alert } from 'react-native';
import { AuthContext } from '../contexts/AuthContext';
import FormScreen from '../components/FormScreen';
import { TextField } from '../components/FormFields';
import { LEADER_FIELDS } from '../config/membership';

const LeaderFormScreen = ({ navigation }) => {
  const { applyForLeadership } = useContext(AuthContext);
  const [values, setValues] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    const missing = LEADER_FIELDS.find(({ name, required }) => required && !values[name]?.trim());
    setError(missing ? `${missing.label} is required.` : '');
    if (missing) return;

    setBusy(true);
    try {
      await applyForLeadership(values);
      Alert.alert('Application Submitted', 'Your leader application is under review.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err) {
      setError(err?.toString() || 'Unable to submit your application.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <FormScreen
      title="Leader Application"
      subtitle="Tell us about yourself. An admin will review it."
      error={error}
      busy={busy}
      submitLabel={busy ? 'Submitting…' : 'SUBMIT APPLICATION'}
      onSubmit={handleSubmit}
      onBack={() => navigation.goBack()}
    >
      {LEADER_FIELDS.map(({ name, label, required }) => (
        <TextField
          key={name}
          label={label}
          required={required}
          multiline
          maxLength={2000}
          value={values[name] || ''}
          onChangeText={(value) => setValues((current) => ({ ...current, [name]: value }))}
        />
      ))}
    </FormScreen>
  );
};

export default LeaderFormScreen;
