import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const manifestPath = path.join(rootDir, 'android/app/src/main/AndroidManifest.xml');
const resPath = path.join(rootDir, 'android/app/src/main/res');
const logoPath = path.join(rootDir, 'public/logo.png');
const stringsXmlPath = path.join(resPath, 'values/strings.xml');
const buildGradlePath = path.join(rootDir, 'android/app/build.gradle');

console.log('--- Configuring Android for Lumo ---');

// 1. Android Manifest permissions & hardware features
if (fs.existsSync(manifestPath)) {
  let manifest = fs.readFileSync(manifestPath, 'utf8');

  const permissions = [
    'android.permission.INTERNET',
    'android.permission.CAMERA',
    'android.permission.RECORD_AUDIO',
    'android.permission.MODIFY_AUDIO_SETTINGS',
    'android.permission.POST_NOTIFICATIONS',
    'android.permission.VIBRATE',
    'android.permission.ACCESS_NETWORK_STATE',
  ];

  const features = [
    '<uses-feature android:name="android.hardware.camera" android:required="false" />',
    '<uses-feature android:name="android.hardware.camera.autofocus" android:required="false" />',
    '<uses-feature android:name="android.hardware.microphone" android:required="false" />',
  ];

  let addedPerms = '';
  for (const perm of permissions) {
    if (!manifest.includes(perm)) {
      addedPerms += `    <uses-permission android:name="${perm}" />\n`;
    }
  }

  for (const feat of features) {
    if (!manifest.includes(feat)) {
      addedPerms += `    ${feat}\n`;
    }
  }

  // Enable usesCleartextTraffic for WebSockets & MQTT network connections
  if (!manifest.includes('android:usesCleartextTraffic="true"')) {
    manifest = manifest.replace(
      '<application',
      '<application android:usesCleartextTraffic="true"'
    );
  }

  if (addedPerms) {
    manifest = manifest.replace('</manifest>', `${addedPerms}</manifest>`);
    fs.writeFileSync(manifestPath, manifest, 'utf8');
    console.log('✓ AndroidManifest.xml updated with camera, audio, and notification permissions.');
  } else {
    console.log('• AndroidManifest.xml permissions already configured.');
  }
} else {
  console.log('! AndroidManifest.xml not found yet (will be created by cap add android).');
}

// 2. Set App Name to "Lumo" in strings.xml
if (fs.existsSync(stringsXmlPath)) {
  let stringsXml = fs.readFileSync(stringsXmlPath, 'utf8');
  stringsXml = stringsXml.replace(
    /<string name="app_name">.*?<\/string>/,
    '<string name="app_name">Lumo</string>'
  );
  stringsXml = stringsXml.replace(
    /<string name="title_activity_main">.*?<\/string>/,
    '<string name="title_activity_main">Lumo</string>'
  );
  fs.writeFileSync(stringsXmlPath, stringsXml, 'utf8');
  console.log('✓ strings.xml set app_name to "Lumo".');
}

// 3. Configure Version 1.2 in android/app/build.gradle
if (fs.existsSync(buildGradlePath)) {
  let gradle = fs.readFileSync(buildGradlePath, 'utf8');
  gradle = gradle.replace(/versionCode\s+\d+/, 'versionCode 120');
  gradle = gradle.replace(/versionName\s+".*?"/, 'versionName "1.2"');
  fs.writeFileSync(buildGradlePath, gradle, 'utf8');
  console.log('✓ build.gradle configured to Version 1.2 (versionCode 120).');
}

// 4. Replace Launcher Icons with Lumo Logo across all densities
if (fs.existsSync(logoPath) && fs.existsSync(resPath)) {
  const logoBuffer = fs.readFileSync(logoPath);
  const mipmapDirs = [
    'mipmap-mdpi',
    'mipmap-hdpi',
    'mipmap-xhdpi',
    'mipmap-xxhdpi',
    'mipmap-xxxhdpi',
  ];

  for (const dir of mipmapDirs) {
    const targetDir = path.join(resPath, dir);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    for (const iconName of [
      'ic_launcher.png',
      'ic_launcher_round.png',
      'ic_launcher_foreground.png',
      'ic_launcher_background.png',
    ]) {
      fs.writeFileSync(path.join(targetDir, iconName), logoBuffer);
    }
  }

  // Remove default Capacitor adaptive XML so all Android launchers display Lumo logo PNG directly
  const anydpiDir = path.join(resPath, 'mipmap-anydpi-v26');
  if (fs.existsSync(anydpiDir)) {
    fs.rmSync(anydpiDir, { recursive: true, force: true });
    console.log('✓ Removed default Capacitor anydpi-v26 icons so native Lumo logo is always displayed.');
  }

  // Copy to drawable splash screens and drawables if present
  const drawableDirs = [
    'drawable',
    'drawable-port-hdpi',
    'drawable-port-mdpi',
    'drawable-port-xhdpi',
    'drawable-port-xxhdpi',
    'drawable-port-xxxhdpi',
    'drawable-land-hdpi',
    'drawable-land-mdpi',
    'drawable-land-xhdpi',
    'drawable-land-xxhdpi',
    'drawable-land-xxxhdpi',
  ];
  for (const dir of drawableDirs) {
    const targetDir = path.join(resPath, dir);
    if (fs.existsSync(targetDir)) {
      for (const name of ['splash.png', 'ic_launcher_foreground.png']) {
        const dest = path.join(targetDir, name);
        if (fs.existsSync(dest)) {
          fs.writeFileSync(dest, logoBuffer);
        }
      }
    }
  }

  console.log('✓ Android app launcher icons & splash replaced with official Lumo logo.');
}

console.log('--- Android Configuration Complete ---');
