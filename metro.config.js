const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// GLB-модель тіла підключається як звичайний asset
config.resolver.assetExts.push('glb');

module.exports = config;
