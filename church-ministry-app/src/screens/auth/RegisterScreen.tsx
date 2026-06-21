import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../../context/AuthContext';
import { AuthStackParamList } from '../../types';
import { Colors, Spacing, BorderRadius, Fonts } from '../../theme';

type Props = { navigation: NativeStackNavigationProp<AuthStackParamList, 'Register'> };

export default function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    const success = await register(name.trim(), email.trim(), password);
    setLoading(false);
    if (!success) Alert.alert('Registration Failed', 'Could not create account. Please try again.');
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.headerBlock}>
          <Text style={styles.cross}>✝</Text>
          <Text style={styles.title}>Join Our{'\n'}Community</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.formTitle}>Create Account</Text>

          {[
            { label: 'Full Name', value: name, onChange: setName, placeholder: 'John Smith', keyboard: 'default' as const, auto: 'name' as const, secure: false },
            { label: 'Email', value: email, onChange: setEmail, placeholder: 'john@email.com', keyboard: 'email-address' as const, auto: 'email' as const, secure: false },
            { label: 'Password', value: password, onChange: setPassword, placeholder: '••••••••', keyboard: 'default' as const, auto: 'off' as const, secure: true },
            { label: 'Confirm Password', value: confirm, onChange: setConfirm, placeholder: '••••••••', keyboard: 'default' as const, auto: 'off' as const, secure: true },
          ].map(field => (
            <View key={field.label}>
              <Text style={styles.label}>{field.label}</Text>
              <TextInput
                style={styles.input}
                value={field.value}
                onChangeText={field.onChange}
                placeholder={field.placeholder}
                placeholderTextColor={Colors.textLight}
                keyboardType={field.keyboard}
                autoCapitalize={field.keyboard === 'email-address' ? 'none' : 'words'}
                secureTextEntry={field.secure}
              />
            </View>
          ))}

          <TouchableOpacity style={styles.registerBtn} onPress={handleRegister} disabled={loading} activeOpacity={0.85}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.registerBtnText}>Create Account</Text>}
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.loginLinkText}>Already have an account? <Text style={styles.loginLinkBold}>Sign In</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.primary },
  scroll: { flexGrow: 1 },
  topBar: { paddingTop: 56, paddingHorizontal: Spacing.xl },
  backBtn: {},
  backText: { color: 'rgba(255,255,255,0.85)', fontSize: Fonts.sizes.md, fontWeight: '500' },
  headerBlock: { alignItems: 'center', paddingTop: Spacing.lg, paddingBottom: Spacing.xl },
  cross: { fontSize: 36, color: Colors.secondary, marginBottom: Spacing.xs },
  title: { fontSize: Fonts.sizes.xxxl, fontWeight: '800', color: '#fff', textAlign: 'center', lineHeight: 38 },
  form: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    flex: 1,
    padding: Spacing.xl,
  },
  formTitle: { fontSize: Fonts.sizes.xxl, fontWeight: '800', color: Colors.text, marginBottom: Spacing.lg },
  label: { fontSize: Fonts.sizes.sm, fontWeight: '600', color: Colors.text, marginBottom: Spacing.xs },
  input: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: Fonts.sizes.md,
    color: Colors.text,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.md,
  },
  registerBtn: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  registerBtnText: { color: '#fff', fontSize: Fonts.sizes.md, fontWeight: '700' },
  loginLink: { paddingVertical: Spacing.lg, alignItems: 'center' },
  loginLinkText: { fontSize: Fonts.sizes.sm, color: Colors.textSecondary },
  loginLinkBold: { color: Colors.primary, fontWeight: '700' },
});
