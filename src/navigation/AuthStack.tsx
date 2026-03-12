import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import LoginScreen from '../screens/Auth/LoginScreen';
import { AuthStackParamList } from './type';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthStack = () => {
  const { t } = useTranslation();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ title: t('auth.login') }}
      />
    </Stack.Navigator>
  );
};
