module.exports = {
  preset: '@react-native/jest-preset',
  // These packages ship untranspiled code.
  transformIgnorePatterns: ['node_modules/(?!(@react-native|react-native|@react-navigation)[^/]*/)'],
};
