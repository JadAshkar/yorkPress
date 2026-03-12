module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['./jest.setup.js'],

  testEnvironment: 'node',

  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],

  // The key fix — expo itself must be transformed, not just expo-modules-core
  transformIgnorePatterns: [
    'node_modules/(?!(' +
      '(jest-)?react-native|' +
      '@react-native(-community)?|' +
      'expo|' +                        // ← entire expo package tree
      'expo-modules-core|' +
      'expo-secure-store|' +
      'expo-updates|' +
      'expo-image-picker|' +
      'expo-camera|' +
      'expo-file-system|' +
      'expo-notifications|' +
      'expo-localization|' +
      '@expo/.*|' +
      'react-navigation|' +
      '@react-navigation/.*|' +
      'i18next|' +
      'react-i18next|' +
      'uuid|' +
      'zustand' +
    '))',
  ],

  moduleNameMapper: {
    // Block the Winter runtime before Jest even tries to parse it
    'expo/src/winter/.*': '<rootDir>/__mocks__/expo-winter.js',
    'expo/src/winter': '<rootDir>/__mocks__/expo-winter.js',

    // Native module mocks
    '^@react-native-async-storage/async-storage$':
      '<rootDir>/__mocks__/@react-native-async-storage/async-storage.js',
    '^expo-secure-store$': '<rootDir>/__mocks__/expo-secure-store.js',
    '^expo-updates$': '<rootDir>/__mocks__/expo-updates.js',
    '^react-native-get-random-values$':
      '<rootDir>/__mocks__/react-native-get-random-values.js',

    // i18n mock at any relative depth
    '(\\.\\./)+(i18n)$': '<rootDir>/__mocks__/i18n.js',
    '(\\.\\./)+(i18n)/index$': '<rootDir>/__mocks__/i18n.js',
  },

  collectCoverageFrom: [
    'src/services/**/*.ts',
    'src/data/mock/**/*.ts',
    'src/utils/**/*.ts',
    'src/store/**/*.ts',
  ],
};
