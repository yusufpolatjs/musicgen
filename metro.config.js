const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

// Path alias desteği
config.resolver.alias = {
	"@": path.resolve(__dirname),
};

// Entry point belirt
config.resolver.platforms = ["ios", "android", "native", "web"];

// Module resolution ayarları
config.resolver.nodeModulesPaths = [path.resolve(__dirname, "node_modules")];

module.exports = config;
