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

// 3. Replace Launcher Icons with Lumo Logo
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
    if (fs.existsSync(targetDir)) {
      for (const iconName of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) {
        fs.writeFileSync(path.join(targetDir, iconName), logoBuffer);
      }
    }
  }
  console.log('✓ Android app launcher icons replaced with official Lumo logo.');
}

console.log('--- Android Configuration Complete ---');
