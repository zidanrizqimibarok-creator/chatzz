# Lumo by Lynq

Lumo is a high-performance, ultra-secure personal instant messaging application featuring a Liquid Glass Jelly UI, local zero-cloud encrypted vault, live real-time chat, automatic keyboard emoji animations, voice notes, polls, and P2P device transfers.

## Features & Highlights

1. **Liquid Glass Jelly UI**:
   - Translucent frosted glass aesthetics with fluid jelly motion, smooth rounded elements, and dynamic theme switching.
2. **LocalVault Encrypted Storage**:
   - 100% cloud-free local database secured with AES-256-GCM encryption. Your data stays entirely on your device.
3. **P2P Account Transfer (QR & WebRTC)**:
   - Seamlessly transfer your account and chat history directly from one device to another via peer-to-peer WebRTC or encrypted `.vault` files without cloud servers.
4. **Live Emoji Jelly Animations**:
   - Typing standard emojis automatically triggers expressive floating jelly particle effects.
5. **Global & Group Chat**:
   - Join public rooms or create private group chats with live typing indicators and read receipts.
6. **Voice Notes & Audio Messages**:
   - Record and playback voice messages with adjustable playback speed.
7. **Interactive Polls & Contact Sharing**:
   - Create polls and share contacts instantly within chats.
8. **WhatsApp-Style Contact Saving & Renaming**:
   - Save and customize nicknames for contacts locally.

## Development

```bash
npm install
npm run dev
```

## Building APK via GitHub Actions

This repository includes a pre-configured GitHub Actions workflow (`.github/workflows/build-apk.yml`) powered by Capacitor and Gradle to automatically build and output your Android APK artifact.
