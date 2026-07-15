const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Block Metro from watching openid-client/oauth4webapi temp directories
// (they appear when openid-client is installed elsewhere in the monorepo)
config.resolver.blockList = [
  /\.cache\/openid-client\/.*/,
  /oauth4webapi_tmp_[^/]+\/.*/,
];

module.exports = config;
