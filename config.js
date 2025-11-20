// js/config.js
// إعدادات التطبيق

const AppConfig = {
    // إعدادات التطبيق
    APP_NAME: 'MedBuild3D',
    VERSION: '1.0.0',
    DEVELOPER: 'Saad Zaki Ibrahim',
    
    // إعدادات المصادقة
    AUTH: {
        SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 ساعة
        VERIFICATION_CODE_LENGTH: 6,
        VERIFICATION_CODE_EXPIRY: 10 * 60 * 1000 // 10 دقائق
    },
    
    // إعدادات الدفع
    PAYMENT: {
        CURRENCY: 'USD',
        PRACTICE_ACCESS_PRICE: 25,
        SUPPORT_EMAIL: 'support@medbuild3d.com',
        SUPPORT_PHONE: '+9647734054850'
    },
    
    // إعدادات الاختبارات
    TESTS: {
        TIME_LIMIT: 20 * 60, // 20 دقيقة بالثواني
        PASSING_SCORE: 70,
        MAX_QUESTIONS: 15,
        LIFELINES: {
            SKIP: 2,
            ELIMINATE: 1
        }
    },
    
    // إعدادات الورشة
    WORKSHOP: {
        MAX_PARTS: 6,
        ASSEMBLY_TIME_LIMIT: 30 * 60 // 30 دقيقة
    },
    
    // إعدادات التخزين
    STORAGE_KEYS: {
        USER: 'medbuild3d_user',
        USERS: 'medbuild3d_users',
        PROGRESS: 'medbuild3d_progress',
        SETTINGS: 'medbuild3d_settings'
    },
    
    // الألوان
    COLORS: {
        PRIMARY: '#1a73e8',
        MEDICAL_BLUE: '#1e88e5',
        MEDICAL_GREEN: '#43a047',
        MEDICAL_TEAL: '#00acc1',
        DARK: '#2c387e'
    }
};

// تصدير الإعدادات
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AppConfig;
}