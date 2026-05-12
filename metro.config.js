const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const { transformer, resolver } = config;

// Supabase packages are published with modern package metadata that can steer
// Metro toward brittle package-export paths on React Native. Keep package
// exports off, but preserve Expo's CommonJS-friendly main field order so
// dependencies such as react-native-url-polyfill resolve their CJS entrypoints.
config.resolver.unstable_enablePackageExports = false;
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];
config.transformer = {
  ...transformer,
  babelTransformerPath: require.resolve('react-native-svg-transformer/expo'),
};
config.resolver = {
  ...resolver,
  assetExts: resolver.assetExts.filter((ext) => ext !== 'svg'),
  sourceExts: [...resolver.sourceExts, 'svg'],
  resolverMainFields: ['react-native', 'browser', 'main'],
  unstable_enablePackageExports: false,
};

module.exports = config;
