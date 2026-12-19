const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('expo/config-plugins');

// The offline map reads its tiles from file:///android_asset/tiless/{z}/{x}/{y}.png.
// android/ is generated and not in git, so copy them in on every prebuild.
module.exports = (config) =>
  withDangerousMod(config, [
    'android',
    (cfg) => {
      const source = path.join(cfg.modRequest.projectRoot, 'assets', 'offline-tiles');
      const target = path.join(cfg.modRequest.platformProjectRoot, 'app', 'src', 'main', 'assets', 'tiless');
      if (!fs.existsSync(source)) {
        throw new Error(`Offline map tiles not found: ${source}`);
      }
      fs.cpSync(source, target, { recursive: true });
      return cfg;
    },
  ]);
