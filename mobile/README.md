# Mobile app (React Native CLI)

The same social feed as the web app: sign up, log in, post text or photos, like,
comment, follow, search and browse with infinite scroll.

## Run on Android

Requires Node 22+, JDK 17 and the Android SDK ([setup guide](https://reactnative.dev/docs/set-up-your-environment)).
The first build downloads several GB of Android tooling.

1. Start the backend (`cd ../backend && npm run dev:memory`).
2. `npm install`
3. `npm start` (Metro bundler)
4. In a second terminal: `npm run android`

The API address is set in [src/config.js](src/config.js). The default works with
the Android emulator. On a physical phone over USB, run `adb reverse tcp:5000 tcp:5000`
and use `http://localhost:5000`.

## Release APK

Set `PRODUCTION_API_URL` in `src/config.js` to the deployed HTTPS backend
(release builds block plain HTTP), then:

```bash
cd android
./gradlew assembleRelease
```

The APK is written to `android/app/build/outputs/apk/release/`. It is signed with
the debug key, which is fine for sharing a demo but not for the Play Store.

## Checks

`npm test` and `npm run lint`

## Structure

```
App.js            navigation and providers
src/api           server calls and token storage
src/context       auth and theme state
src/hooks         cursor-paginated feed
src/components    reusable UI
src/screens       Auth, Feed, Profile
```
