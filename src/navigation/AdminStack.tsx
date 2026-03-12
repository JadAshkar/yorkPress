import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ManageStudiesScreen from '../screens/Admin/ManageStudiesScreen';
import ManageFormsScreen from '../screens/Admin/ManageFormsScreen';
import { AdminStackParamList } from './type';
import { useTranslation } from 'react-i18next';

const Stack = createNativeStackNavigator<AdminStackParamList>();

export const AdminStack = () => {
  const { t } = useTranslation();

  return (
    <Stack.Navigator>
      <Stack.Screen
        name="ManageStudies"
        component={ManageStudiesScreen}
        options={{ title: t('admin.manageStudies') }}
      />
      <Stack.Screen
        name="ManageForms"
        component={ManageFormsScreen}
        options={{ title: t('admin.manageForms') }}
      />
    </Stack.Navigator>
  );
};
