import 'dotenv/config';

export default {
    expo: {
        name: 'lyrics-lib',
        slug: 'lyrics-lib',
        version: '1.0.0',
        orientation: 'portrait',
        icon: './assets/icon.png',
        userInterfaceStyle: 'automatic',
        splash: {
            image: './assets/splash.png',
            resizeMode: 'contain',
            backgroundColor: '#ffffff'
        },
        assetBundlePatterns: ['**/*'],
        ios: {
            supportsTablet: true
        },
        android: {
            package: "roque.fy",
            adaptiveIcon: {
                foregroundImage: './assets/adaptive-icon.png',
                backgroundColor: '#FFFFFF'
            }
        },
        web: {
            favicon: './assets/favicon.png'
        },
        extra: {
            YOUTUBE_API_KEY: process.env.YOUTUBE_API_KEY,
            GENIUS_API_KEY: process.env.GENIUS_API_KEY,
            eas: {
                projectId: "40d166c1-5f5b-49d5-8c31-ca272a2bdae1"
            }
        }
    }
};
