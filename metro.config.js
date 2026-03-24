// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Custom resolver to fix Stripe on Web
config.resolver.resolveRequest = (context, moduleName, platform) => {
    if (platform === 'web' && (moduleName === 'react-native/Libraries/Utilities/codegenNativeCommands' || moduleName === 'react-native/Libraries/Utilities/codegenNativeComponent')) {
        return {
            filePath: path.resolve(__dirname, 'shim-codegen.js'),
            type: 'sourceFile',
        };
    }

    // Chain to the standard Metro resolver.
    return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
