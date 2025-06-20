import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { verifyOTP, login, setPhoneVerified } from '../services/auth/authSlice';
import { useTheme } from '../config/ThemeProvider';

const AuthScreen = () => {
  const { colors } = useTheme();
  const dispatch = useDispatch();
  const { isLoading, error, phoneVerified } = useSelector(state => state.auth);
  
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [step, setStep] = useState(1); // 1: Phone, 2: OTP, 3: Name
  
  const handleSendOTP = () => {
    if (!phoneNumber || phoneNumber.length < 10) {
      Alert.alert('Invalid Phone Number', 'Please enter a valid phone number');
      return;
    }
    
    // In a real app, we would call an API to send an OTP
    // For demo purposes, we'll use a mock OTP: 123456
    console.log('Sending OTP to:', phoneNumber);
    Alert.alert('OTP Sent', 'For demo purposes, use code: 123456');
    setStep(2);
  };
  
  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      Alert.alert('Invalid OTP', 'Please enter a valid 6-digit OTP');
      return;
    }
    
    try {
      await dispatch(verifyOTP({ phoneNumber, otp })).unwrap();
      setStep(3);
    } catch (err) {
      Alert.alert('Verification Failed', err || 'Please try again');
    }
  };
  
  const handleCompleteSignup = async () => {
    if (!name.trim()) {
      Alert.alert('Name Required', 'Please enter your name');
      return;
    }
    
    try {
      await dispatch(login({ phoneNumber, name })).unwrap();
      // Authentication successful - AppNavigator will handle the navigation
    } catch (err) {
      Alert.alert('Login Failed', err || 'Please try again');
    }
  };
  
  const getStepContent = () => {
    switch (step) {
      case 1:
        return (
          <>
            <Text style={[styles.label, { color: colors.text }]}>Enter your phone number</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder="Phone Number"
              placeholderTextColor={colors.border}
              keyboardType="phone-pad"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              autoFocus
            />
            <TouchableOpacity 
              style={[styles.button, { backgroundColor: colors.primary }]}
              onPress={handleSendOTP}
              disabled={isLoading}
            >
              <Text style={styles.buttonText}>
                {isLoading ? 'Please wait...' : 'Send OTP'}
              </Text>
            </TouchableOpacity>
          </>
        );
        
      case 2:
        return (
          <>
            <Text style={[styles.label, { color: colors.text }]}>Enter the OTP sent to {phoneNumber}</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder="6-digit OTP"
              placeholderTextColor={colors.border}
              keyboardType="numeric"
              maxLength={6}
              value={otp}
              onChangeText={setOtp}
              autoFocus
            />
            <TouchableOpacity 
              style={[styles.button, { backgroundColor: colors.primary }]}
              onPress={handleVerifyOTP}
              disabled={isLoading}
            >
              <Text style={styles.buttonText}>
                {isLoading ? 'Verifying...' : 'Verify OTP'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.textButton}
              onPress={() => setStep(1)}
              disabled={isLoading}
            >
              <Text style={[styles.textButtonText, { color: colors.primary }]}>
                Change Phone Number
              </Text>
            </TouchableOpacity>
          </>
        );
        
      case 3:
        return (
          <>
            <Text style={[styles.label, { color: colors.text }]}>Enter your name</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder="Your Name"
              placeholderTextColor={colors.border}
              value={name}
              onChangeText={setName}
              autoFocus
            />
            <TouchableOpacity 
              style={[styles.button, { backgroundColor: colors.primary }]}
              onPress={handleCompleteSignup}
              disabled={isLoading}
            >
              <Text style={styles.buttonText}>
                {isLoading ? 'Creating Account...' : 'Complete Signup'}
              </Text>
            </TouchableOpacity>
          </>
        );
        
      default:
        return null;
    }
  };
  
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <Text style={[styles.appName, { color: colors.primary }]}>HangSync</Text>
          <Text style={[styles.tagline, { color: colors.text }]}>Plan casual hangouts with friends</Text>
        </View>
        
        <View style={styles.formContainer}>
          {getStepContent()}
          
          {error && (
            <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 16,
    textAlign: 'center',
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
  },
  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 20,
    fontSize: 16,
  },
  button: {
    width: '100%',
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  textButton: {
    alignSelf: 'center',
    padding: 8,
  },
  textButtonText: {
    fontSize: 14,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
});

export default AuthScreen;
