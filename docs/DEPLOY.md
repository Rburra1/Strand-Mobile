# Strand Mobile - quick start

You haven't built a React Native app before. This walks through the whole thing.

Total time: ~10 min for setup, then it just runs.

## 1. Make sure you have what you need

Check each one:

```bash
node --version    # need 18+
npm --version     # need 9+
```

If those work, skip to step 2. If not:

```bash
brew install node
```

For testing on your phone (the easiest path), download **Expo Go** from the App Store or Play Store. That's the only "install" you need to demo the app.

For testing in a simulator (optional, more polished):

- iOS Simulator: requires Xcode from the Mac App Store (~10 GB download, takes a while)
- Android Emulator: requires Android Studio (~5 GB)

Recommendation: start with Expo Go on your phone. Way faster iteration.

## 2. Extract the code and set up

```bash
cd ~/Desktop
tar -xzf ~/Downloads/strand-mobile.tar.gz
cd strand-mobile
```

Run the setup script:

```bash
./scripts/setup.sh
```

This installs ~600 MB of npm dependencies (RN is heavy, that's normal) and downloads four font files. Takes 3-5 minutes.

## 3. Run the app

The fastest path:

```bash
npm start
```

A QR code prints in the terminal. Open Expo Go on your phone and scan it. The app loads on your phone in ~10 seconds.

When you save a file, the app hot-reloads automatically.

To stop, press `Ctrl-C` in the terminal.

## 4. Test the streaming end-to-end

1. App opens to the empty state
2. After ~600ms, the API key modal appears
3. Paste your Anthropic key, hit "Save key"
4. Modal validates with a 1-token request, then closes
5. Tap any of the suggestion cards
6. Tokens stream in with the orange cursor

Try:
- Open the drawer (top-left menu icon) - shows your thread
- Tap "+" to start a new thread
- Scroll back through messages, telemetry footer is below each Claude response
- Hit the stop button mid-stream to cancel

## 5. Push to GitHub

Create a new GitHub repo at https://github.com/new called `strand-mobile`. Then:

```bash
cd ~/Desktop/strand-mobile
git init
git add -A
git commit -m "initial commit: react native version of strand"
git branch -M main
git remote add origin https://github.com/Rburra1/strand-mobile.git
git push -u origin main
```

## 6. Optional: build a standalone app

If you want a real `.ipa` (iOS) or `.apk` (Android) file you can install without Expo Go:

```bash
npm install -g eas-cli
eas login
eas build --profile preview --platform ios
```

This uses Expo's free build service. Takes 10-20 minutes. You get a download link for an installable build. Free tier covers ~30 builds/month.

For App Store / Play Store distribution, the same `eas build` command with `--profile production` works. But you don't need that for a portfolio piece.

## Common gotchas

- **"Network request failed"** when sending a message → most often a wrong/expired API key. Tap the key indicator in the drawer to update it.
- **Fonts look wrong** → setup.sh probably failed to download a font. Re-run it. If still broken, fonts are listed in `app/_layout.tsx` and you can grab them manually from Google Fonts.
- **Expo Go shows "Something went wrong"** → check your terminal for the actual error. Usually a TypeScript error or a missing dependency.
- **iOS Simulator won't open** → you need Xcode installed. Open Xcode once, accept the license. Or just use Expo Go on your phone instead.
