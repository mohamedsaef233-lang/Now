// js/init.js
// تهيئة التطبيق

class AppInitializer {
    constructor() {
        this.isInitialized = false;
        this.loadingSteps = [];
    }

    // تهيئة التطبيق
    async initialize() {
        if (this.isInitialized) return;

        try {
            this.showLoadingScreen('جاري تحميل MedBuild3D...');
            
            // 1. تهيئة الأساسيات
            await this.initFoundation();
            
            // 2. تهيئة الأنظمة
            await this.initSystems();
            
            // 3. تحميل البيانات
            await this.loadData();
            
            // 4. إعداد الواجهة
            await this.setupUI();
            
            // 5. إعداد الأحداث
            await this.setupEvents();
            
            this.isInitialized = true;
            this.hideLoadingScreen();
            
            console.log('MedBuild3D fully initialized');
            
        } catch (error) {
            console.error('Initialization failed:', error);
            this.showErrorScreen(error);
        }
    }

    // تهيئة الأساسيات
    async initFoundation() {
        this.updateLoadingStep('جاري التحقق من المتصفح...');
        
        // التحقق من دعم المتصفح
        if (!this.checkBrowserSupport()) {
            throw new Error('المتصفح غير مدعوم. يرجى استخدام متصفح حديث.');
        }
        
        // التحقق من دعم الميزات
        const features = utils.checkFeatures();
        if (!features.localStorage) {
            throw new Error('التخزين المحلي غير مدعوم. بعض الميزات قد لا تعمل.');
        }
        
        this.updateLoadingStep('جاري تهيئة الأنظمة...');
    }

    // تهيئة الأنظمة
    async initSystems() {
        // تهيئة نظام المصادقة
        if (typeof authManager !== 'undefined') {
            await this.delay(100);
        }
        
        // تهيئة نظام الإشعارات
        if (typeof notificationManager !== 'undefined') {
            await this.delay(100);
        }
        
        // تهيئة نظام التقدم
        if (typeof progressManager !== 'undefined') {
            await this.delay(100);
        }
        
        // تهيئة نظام الدفع
        if (typeof paymentManager !== 'undefined') {
            await this.delay(100);
        }
        
        // تهيئة نظام الاختبارات
        if (typeof testManager !== 'undefined') {
            await this.delay(100);
        }
        
        this.updateLoadingStep('جاري تحميل البيانات...');
    }

    // تحميل البيانات
    async loadData() {
        // تحميل بيانات المستخدم
        const user = authManager.getCurrentUser();
        if (user) {
            await this.delay(200);
        }
        
        // تحميل بيانات التقدم
        if (progressManager && user) {
            progressManager.loadProgress();
            await this.delay(200);
        }
        
        // تحميل الأسئلة
        if (testManager) {
            await testManager.mockLoadQuestions('water-bath');
            await this.delay(300);
        }
        
        this.updateLoadingStep('جاري إعداد الواجهة...');
    }

    // إعداد الواجهة
    async setupUI() {
        // تحديث واجهة المستخدم
        if (typeof app !== 'undefined') {
            app.setupUI();
            await this.delay(200);
        }
        
        // إعداد التنسيقات الديناميكية
        this.setupDynamicStyles();
        
        this.updateLoadingStep('جاري الإعداد النهائي...');
    }

    // إعداد الأحداث
    async setupEvents() {
        // إعداد مستمعي الأحداث العالمية
        this.setupGlobalEvents();
        
        // إعداد اختصارات لوحة المفاتيح
        this.setupKeyboardShortcuts();
        
        // إعداد خدمة العمل
        this.setupServiceWorker();
        
        await this.delay(100);
    }

    // التحقق من دعم المتصفح
    checkBrowserSupport() {
        const requiredFeatures = [
            'Promise',
            'fetch',
            'localStorage',
            'sessionStorage',
            'JSON'
        ];
        
        for (const feature of requiredFeatures) {
            if (!window[feature]) {
                return false;
            }
        }
        
        return true;
    }

    // إعداد التنسيقات الديناميكية
    setupDynamicStyles() {
        // إضافة تنسيقات للوضع المظلم
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            document.documentElement.setAttribute('data-theme', 'dark');
        }
        
        // إضافة تنسيقات للتقليل من الحركة
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            document.documentElement.setAttribute('data-reduced-motion', 'true');
        }
    }

    // إعداد الأحداث العالمية
    setupGlobalEvents() {
        // تحديث الواجهة عند تغيير حالة المستخدم
        window.addEventListener('storage', this.handleStorageChange.bind(this));
        
        // التعامل مع اتصال الإنترنت
        window.addEventListener('online', this.handleOnlineStatus.bind(this));
        window.addEventListener('offline', this.handleOnlineStatus.bind(this));
        
        // التعامل مع إغلاق الصفحة
        window.addEventListener('beforeunload', this.handleBeforeUnload.bind(this));
        
        // التعامل مع الأخطاء
        window.addEventListener('error', this.handleGlobalError.bind(this));
        window.addEventListener('unhandledrejection', this.handlePromiseRejection.bind(this));
    }

    // التعامل مع تغيير التخزين
    handleStorageChange(e) {
        if (e.key === AppConfig.STORAGE_KEYS.USER) {
            // تحديث واجهة المستخدم عند تغيير حالة المستخدم
            if (typeof app !== 'undefined') {
                app.currentUser = authManager.getCurrentUser();
                app.updateUserInterface();
            }
        }
    }

    // التعامل مع حالة الاتصال
    handleOnlineStatus() {
        const isOnline = utils.isOnline();
        
        if (isOnline) {
            notify.success('تم استعادة الاتصال بالإنترنت');
            // مزامنة البيانات إذا لزم الأمر
            this.syncData();
        } else {
            notify.warning('فقدت الاتصال بالإنترنت - بعض الميزات قد لا تعمل');
        }
    }

    // مزامنة البيانات
    async syncData() {
        // في التطبيق الحقيقي، سيتم مزامنة البيانات مع الخادم
        console.log('Syncing data...');
    }

    // التعامل مع إغلاق الصفحة
    handleBeforeUnload(e) {
        // التحقق من وجود تغييرات غير محفوظة
        if (typeof app !== 'undefined' && app.hasUnsavedChanges()) {
            e.preventDefault();
            e.returnValue = 'لديك تغييرات غير محفوظة. هل تريد المغادرة؟';
        }
    }

    // التعامل مع الأخطاء العالمية
    handleGlobalError(e) {
        console.error('Global error:', e.error);
        
        // إرسال تقرير الخطأ
        this.reportError(e.error);
        
        // عرض رسالة خطأ مناسبة للمستخدم
        if (typeof app !== 'undefined') {
            app.showError('حدث خطأ غير متوقع. يرجى تحديث الصفحة.');
        }
    }

    // التعامل مع الوعود المرفوضة
    handlePromiseRejection(e) {
        console.error('Unhandled promise rejection:', e.reason);
        this.reportError(e.reason);
    }

    // إرسال تقرير خطأ
    reportError(error) {
        // في التطبيق الحقيقي، سيتم إرسال تقرير الخطأ إلى الخادم
        const errorReport = {
            message: error.message,
            stack: error.stack,
            url: window.location.href,
            userAgent: navigator.userAgent,
            timestamp: new Date().toISOString(),
            version: AppConfig.VERSION
        };
        
        console.log('Error report:', errorReport);
    }

    // إعداد اختصارات لوحة المفاتيح
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + ? لعرض المساعدة
            if ((e.ctrlKey || e.metaKey) && e.key === '؟') {
                e.preventDefault();
                this.showHelpModal();
            }
            
            // F1 للمساعدة
            if (e.key === 'F1') {
                e.preventDefault();
                this.showHelpModal();
            }
        });
    }

    // عرض نافذة المساعدة
    showHelpModal() {
        const modal = document.createElement('div');
        modal.className = 'help-modal-overlay';
        modal.innerHTML = `
            <div class="help-modal">
                <div class="modal-header">
                    <h3><i class="fas fa-question-circle"></i> المساعدة واختصارات لوحة المفاتيح</h3>
                    <button class="close-btn">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="shortcuts-list">
                        <div class="shortcut-item">
                            <kbd>Ctrl/Cmd + 1</kbd>
                            <span>الانتقال للنظري</span>
                        </div>
                        <div class="shortcut-item">
                            <kbd>Ctrl/Cmd + 2</kbd>
                            <span>الانتقال للعملي</span>
                        </div>
                        <div class="shortcut-item">
                            <kbd>Ctrl/Cmd + 3</kbd>
                            <span>الانتقال للاختبارات</span>
                        </div>
                        <div class="shortcut-item">
                            <kbd>Ctrl/Cmd + ,</kbd>
                            <span>فتح الإعدادات</span>
                        </div>
                        <div class="shortcut-item">
                            <kbd>F1</kbd>
                            <span>عرض هذه المساعدة</span>
                        </div>
                        <div class="shortcut-item">
                            <kbd>Esc</kbd>
                            <span>إغلاق النوافذ المنبثقة</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        this.setupModalEvents(modal);
    }

    // إعداد خدمة العمل
    setupServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('Service Worker registered:', registration);
                })
                .catch(error => {
                    console.log('Service Worker registration failed:', error);
                });
        }
    }

    // عرض شاشة التحميل
    showLoadingScreen(message = 'جاري التحميل...') {
        const loadingScreen = document.createElement('div');
        loadingScreen.id = 'app-loading-screen';
        loadingScreen.innerHTML = `
            <div class="loading-content">
                <div class="loading-logo">
                    <i class="fas fa-stethoscope"></i>
                </div>
                <h2>MedBuild3D</h2>
                <div class="loading-progress">
                    <div class="loading-spinner"></div>
                    <p class="loading-message">${message}</p>
                    <div class="loading-steps">
                        <div class="step active" data-step="browser">التحقق من المتصفح</div>
                        <div class="step" data-step="systems">تهيئة الأنظمة</div>
                        <div class="step" data-step="data">تحميل البيانات</div>
                        <div class="step" data-step="ui">إعداد الواجهة</div>
                        <div class="step" data-step="final">الإعداد النهائي</div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(loadingScreen);
        this.addLoadingScreenStyles();
    }

    // تحديث خطوة التحميل
    updateLoadingStep(message) {
        const messageElement = document.querySelector('.loading-message');
        if (messageElement) {
            messageElement.textContent = message;
        }
        
        // تحديث خطوات التقدم
        const steps = document.querySelectorAll('.loading-steps .step');
        let foundActive = false;
        
        steps.forEach(step => {
            if (foundActive) {
                step.classList.remove('active');
            } else if (step.classList.contains('active')) {
                foundActive = true;
            }
        });
    }

    // إخفاء شاشة التحميل
    hideLoadingScreen() {
        const loadingScreen = document.getElementById('app-loading-screen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.remove();
            }, 500);
        }
    }

    // إضافة تنسيقات شاشة التحميل
    addLoadingScreenStyles() {
        if (!document.getElementById('loading-screen-styles')) {
            const styles = document.createElement('style');
            styles.id = 'loading-screen-styles';
            styles.textContent = `
                #app-loading-screen {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 9999;
                    color: white;
                    transition: opacity 0.5s ease;
                }
                .loading-content {
                    text-align: center;
                    max-width: 500px;
                    padding: 40px;
                }
                .loading-logo {
                    width: 80px;
                    height: 80px;
                    background: rgba(255, 255, 255, 0.2);
                    border-radius: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 20px;
                    font-size: 2.5rem;
                }
                .loading-content h2 {
                    font-size: 2.5rem;
                    margin-bottom: 30px;
                    font-weight: 800;
                }
                .loading-progress {
                    margin-top: 30px;
                }
                .loading-spinner {
                    width: 50px;
                    height: 50px;
                    border: 4px solid rgba(255, 255, 255, 0.3);
                    border-top: 4px solid white;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin: 0 auto 20px;
                }
                .loading-message {
                    font-size: 1.1rem;
                    margin-bottom: 30px;
                    opacity: 0.9;
                }
                .loading-steps {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    max-width: 300px;
                    margin: 0 auto;
                }
                .loading-steps .step {
                    padding: 10px 15px;
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 8px;
                    font-size: 0.9rem;
                    transition: all 0.3s ease;
                }
                .loading-steps .step.active {