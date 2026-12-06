module.exports = {
  preset: '@react-native/jest-preset',
  resolver: require.resolve('react-native-reanimated/jest/resolver'),
  setupFiles: ['<rootDir>/jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|@react-native-async-storage/async-storage|react-native-gesture-handler|react-native-reanimated|react-native-worklets|react-native-screens|react-native-safe-area-context|lottie-react-native)/)',
  ],
};
