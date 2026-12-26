import { Platform } from 'react-native';

// Set this to the deployed backend (for example the Render URL, with no trailing
// slash) before building a release APK.
const PRODUCTION_API_URL = 'https://threew-socialapp.onrender.com';

// During development the Android emulator reaches your computer on 10.0.2.2.
const LOCAL_API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:5000' : 'http://localhost:5000';

export const API_URL = PRODUCTION_API_URL || LOCAL_API_URL;
