// js/main.js
// الدوال الرئيسية للتطبيق

class MedBuild3DApp {
    constructor() {
        this.currentUser = null;
        this.isInitialized = false;
        this.currentPage = '';
        this.init();
    }

    // تهيئة التطبيق
    async init() {
        try {
            // التحقق من حالة المصادقة
            this.currentUser = authManager.getCurrentUser();
            
            // إعداد واجهة المستخدم
            this.setupUI();
            
            // إعداد مستمعي الأحداث
            this.setupEventListeners();
            
            // تحميل البيانات الأساسية
            await this.loadInitialData();
            
            this.isInitialized = true;
            
            console.log('MedBuild3D App initialized successfully');
            
        } catch (error) {
            console.error('App initialization failed:', error);
            this.showError('فشل في تهيئة التطبيق');
        }
    }

    // إعداد واجهة المستخدم
    setupUI() {
        this.updateUserInterface();
        this.setupNavigation();
        this.setupProgressDisplay();
    }

    // تحديث واجهة المستخدم بناءً على حالة المستخدم
    updateUserInterface() {
        const user = this.currentUser;
        
        // تحديث معلومات المستخدم
        this.updateUserInfo(user);
        
        // تحديث حالة الأزرار
        this.updateAuthButtons(user);
        
        // تحديث التقدم
        this.updateProgressDisplay(user);
        
        // تحديث حالة الاشتراك
        this.updateSubscriptionStatus(user);
    }

    // تحديث معلومات المستخدم
    updateUserInfo(user) {
        const userElements = document.querySelectorAll('.user-name, .user-info');
        userElements.forEach(element => {
            if (user) {
                element.textContent = user.name || 'مستخدم MedBuild3D';
                element.style.display = 'block';
            } else {
                element.style.display = 'none';
            }
        });
    }

    // تحديث أزرار المصادقة
    updateAuthButtons(user) {
        const authButtons = document.querySelectorAll('.auth-btn, .auth-button');
        authButtons.forEach(button => {
            if (user) {
                button.innerHTML = '<i class="fas fa-sign-out-alt"></i>';
                button.onclick = () => this.logout();
            } else {
                button.innerHTML = '<i class="fas fa-user"></i>';
                button.onclick = () => this.navigateTo('login');
            }
        });
    }

    // تحديث عرض التقدم
    updateProgressDisplay(user) {
        const progressSection = document.querySelector('.user-welcome, .progress-section');
        const progressElements = document.querySelectorAll('.progress-display');
        
        if (user && progressManager) {
            const stats = progressManager.getUserStats();
            if (stats) {
                progressSection.style.display = 'block';
                
                progressElements.forEach(element => {
                    element.innerHTML = this.createProgressHTML(stats);
                });
            }
        } else {
            if (progressSection) progressSection.style.display = 'none';
        }
    }

    // إنشاء HTML لعرض التقدم
    createProgressHTML(stats) {
        return `
            <div class="progress-overview">
                <div class="progress-item">
                    <span>التقدم العام:</span>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${stats.overallProgress}%"></div>
                    </div>
                    <span class="progress-percent">${stats.overallProgress}%</span>
                </div>
                <div class="progress-details">
                    <div class="progress-category">
                        <span>النظري:</span>
                        <span>${stats.theoryProgress.completed}/${stats.theoryProgress.total}</span>
                    </div>
                    <div class="progress-category">
                        <span>العملي:</span>
                        <span>${stats.practiceProgress.completed}/${stats.practiceProgress.total}</span>
                    </div>
                    <div class="progress-category">
                        <span>الاختبارات:</span>
                        <span>${stats.testsProgress.completed}</span>
                    </div>
                </div>
            </div>
        `;
    }

    // تحديث حالة الاشتراك
    updateSubscriptionStatus(user) {
        const premiumElements = document.querySelectorAll('.premium-feature, .subscription-badge');
        premiumElements.forEach(element => {
            if (user && user.subscription === 'premium') {
                element.style.display = 'block';
                element.innerHTML = '<i class="fas fa-crown"></i> مميز';
            } else {
                element.style.display = 'none';
            }
        });
    }

    // إعداد التنقل
    setupNavigation() {
        // التنقل بين الأقسام الرئيسية
        document.addEventListener('click', (e) => {
            const card = e.target.closest('.feature-card');
            if (card) {
                const section = card.classList.contains('theory') ? 'theory' :
                              card.classList.contains('practice') ? 'practice' :
                              card.classList.contains('tests') ? 'tests' : '';
                if (section) {
                    this.navigateTo(section);
                }
            }
        });

        // أزرار الرجوع
        const backButtons = document.querySelectorAll('.back-btn');
        backButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                window.history.back();
            });
        });
    }

    // إعداد عرض التقدم
    setupProgressDisplay() {
        // تحديث التقدم تلقائياً
        setInterval(() => {
            if (this.currentUser) {
                this.updateProgressDisplay(this.currentUser);
            }
        }, 30000); // كل 30 ثانية
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // تحديث الواجهة عند تغيير حالة المستخدم
        window.addEventListener('storage', (e) => {
            if (e.key === AppConfig.STORAGE_KEYS.USER) {
                this.currentUser = authManager.getCurrentUser();
                this.updateUserInterface();
            }
        });

        // التعامل مع اتصال الإنترنت
        utils.onNetworkChange(() => {
            if (utils.isOnline()) {
                notify.success('تم استعادة الاتصال بالإنترنت');
            } else {
                notify.warning('فقدت الاتصال بالإنترنت - بعض الميزات قد لا تعمل');
            }
        });

        // منع إغلاق الصفحة إذا كان هناك تغييرات غير محفوظة
        window.addEventListener('beforeunload', (e) => {
            if (this.hasUnsavedChanges()) {
                e.preventDefault();
                e.returnValue = 'لديك تغييرات غير محفوظة. هل تريد المغادرة؟';
            }
        });

        // أحداث لوحة المفاتيح
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
    }

    // معالجة اختصارات لوحة المفاتيح
    handleKeyboardShortcuts(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case '1':
                    e.preventDefault();
                    this.navigateTo('theory');
                    break;
                case '2':
                    e.preventDefault();
                    this.navigateTo('practice');
                    break;
                case '3':
                    e.preventDefault();
                    this.navigateTo('tests');
                    break;
                case ',':
                case '؛': // للوحة المفاتيح العربية
                    e.preventDefault();
                    this.navigateTo('settings');
                    break;
            }
        }
        
        if (e.key === 'Escape') {
            this.closeModals();
        }
    }

    // إغلاق جميع النوافذ المنبثقة
    closeModals() {
        const modals = document.querySelectorAll('.payment-modal-overlay, .part-detail-modal');
        modals.forEach(modal => modal.remove());
    }

    // التنقل بين الصفحات
    navigateTo(section) {
        // التحقق من الصلاحيات
        if (!this.checkPermissions(section)) {
            return;
        }

        const pages = {
            'theory': 'theory.html',
            'practice': 'practice.html',
            'tests': 'tests.html',
            'settings': 'settings.html',
            'login': 'login.html',
            'home': 'index.html'
        };

        if (pages[section]) {
            this.currentPage = section;
            window.location.href = pages[section];
        }
    }

    // التحقق من الصلاحيات
    checkPermissions(section) {
        const user = this.currentUser;
        
        // الصفحات المتاحة للجميع
        const publicPages = ['theory', 'login', 'home'];
        if (publicPages.includes(section)) return true;
        
        // التحقق من تسجيل الدخول
        if (!user) {
            notify.warning('يجب تسجيل الدخول للوصول إلى هذا القسم');
            setTimeout(() => this.navigateTo('login'), 1500);
            return false;
        }
        
        // التحقق من الاشتراك للوصول للعملي
        if (section === 'practice' && user.subscription !== 'premium') {
            this.showPaymentRequiredModal();
            return false;
        }
        
        return true;
    }

    // عرض نافذة الدفع المطلوب
    showPaymentRequiredModal() {
        paymentManager.showPaymentModal()
            .then(result => {
                notify.success('تم الترقية بنجاح! يمكنك الآن الوصول إلى جميع الميزات');
                this.navigateTo('practice');
            })
            .catch(error => {
                if (error.message !== 'تم إلغاء العملية') {
                    notify.error(error.message);
                }
            });
    }

    // تسجيل الدخول
    async login(credentials) {
        try {
            const user = await authManager.login(credentials.identifier, credentials.password);
            this.currentUser = user;
            this.updateUserInterface();
            notify.success(`مرحباً بعودتك، ${user.name || 'مستخدم'}!`);
            return user;
        } catch (error) {
            throw error;
        }
    }

    // تسجيل الخروج
    logout() {
        if (confirm('هل أنت متأكد من تسجيل الخروج؟')) {
            authManager.logout();
            this.currentUser = null;
            this.updateUserInterface();
            notify.info('تم تسجيل الخروج بنجاح');
            this.navigateTo('home');
        }
    }

    // تحميل البيانات الأولية
    async loadInitialData() {
        try {
            // تحميل أسئلة الاختبارات
            if (typeof testManager !== 'undefined') {
                await testManager.mockLoadQuestions('water-bath');
            }
            
            // تحميل بيانات التقدم
            if (this.currentUser && progressManager) {
                progressManager.loadProgress();
            }
            
            console.log('Initial data loaded successfully');
            
        } catch (error) {
            console.error('Error loading initial data:', error);
        }
    }

    // التحقق من وجود تغييرات غير محفوظة
    hasUnsavedChanges() {
        // يمكن إضافة منطق للتحقق من التغييرات غير المحفوظة
        return false;
    }

    // حفظ التقدم
    saveProgress() {
        if (progressManager) {
            progressManager.saveProgress();
        }
    }

    // الحصول على إحصائيات التطبيق
    getAppStats() {
        const user = this.currentUser;
        const progress = progressManager ? progressManager.getUserStats() : null;
        const testStats = testManager ? testManager.getTestStats() : null;
        
        return {
            user: user ? {
                name: user.name,
                email: user.email,
                subscription: user.subscription,
                joined: user.createdAt
            } : null,
            progress: progress,
            tests: testStats,
            session: {
                startTime: this.sessionStartTime,
                currentPage: this.currentPage
            }
        };
    }

    // عرض رسالة ترحيب
    showWelcomeMessage() {
        if (this.currentUser) {
            setTimeout(() => {
                notify.success(`مرحباً بعودتك، ${this.currentUser.name || 'مستخدم'}!`, 'أهلاً وسهلاً');
            }, 1000);
        }
    }

    // التعامل مع الأخطاء
    showError(message) {
        notify.error(message, 'خطأ');
        console.error('App Error:', message);
    }

    // التعامل مع التحذيرات
    showWarning(message) {
        notify.warning(message, 'تحذير');
    }

    // التعامل مع المعلومات
    showInfo(message) {
        notify.info(message, 'معلومة');
    }

    // التعامل مع النجاح
    showSuccess(message) {
        notify.success(message, 'نجاح');
    }

    // فتح الإعدادات
    openSettings() {
        this.navigateTo('settings');
    }

    // فتح الملف الشخصي
    openProfile() {
        if (this.currentUser) {
            // عرض معلومات الملف الشخصي
            this.showProfileModal();
        } else {
            this.navigateTo('login');
        }
    }

    // عرض نافذة الملف الشخصي
    showProfileModal() {
        const modal = document.createElement('div');
        modal.className = 'profile-modal-overlay';
        modal.innerHTML = `
            <div class="profile-modal">
                <div class="modal-header">
                    <h3><i class="fas fa-user-circle"></i> الملف الشخصي</h3>
                    <button class="close-btn">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="profile-info">
                        <div class="avatar">
                            <i class="fas fa-user"></i>
                        </div>
                        <div class="details">
                            <h4>${this.currentUser.name}</h4>
                            <p>${this.currentUser.email}</p>
                            <div class="subscription-badge ${this.currentUser.subscription}">
                                ${this.currentUser.subscription === 'premium' ? 
                                    '<i class="fas fa-crown"></i> اشتراك مميز' : 
                                    '<i class="fas fa-user"></i> اشتراك مجاني'}
                            </div>
                        </div>
                    </div>
                    ${this.createProfileStatsHTML()}
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="app.logout()">
                        <i class="fas fa-sign-out-alt"></i> تسجيل الخروج
                    </button>
                    <button class="btn btn-primary" onclick="app.openSettings()">
                        <i class="fas fa-cog"></i> الإعدادات
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        this.setupModalEvents(modal);
    }

    // إنشاء HTML لإحصائيات الملف الشخصي
    createProfileStatsHTML() {
        const stats = progressManager ? progressManager.getUserStats() : null;
        if (!stats) return '';
        
        return `
            <div class="profile-stats">
                <h4>إحصائيات التعلم</h4>
                <div class="stats-grid">
                    <div class="stat-item">
                        <div class="stat-value">${stats.level}</div>
                        <div class="stat-label">المستوى</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${stats.totalPoints}</div>
                        <div class="stat-label">النقاط</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${stats.achievements.unlocked}</div>
                        <div class="stat-label">الإنجازات</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-value">${stats.overallProgress}%</div>
                        <div class="stat-label">التقدم</div>
                    </div>
                </div>
            </div>
        `;
    }

    // إعداد أحداث النوافذ المنبثقة
    setupModalEvents(modal) {
        const closeBtn = modal.querySelector('.close-btn');
        const closeModal = () => modal.remove();
        
        closeBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }

    // إعادة تعيين التقدم
    resetProgress() {
        if (confirm('هل أنت متأكد من إعادة تعيين التقدم؟ سيتم حذف جميع إنجازاتك وإحصائياتك.')) {
            if (progressManager) {
                progressManager.resetProgress();
                this.updateUserInterface();
                notify.info('تم إعادة تعيين التقدم بنجاح');
            }
        }
    }

    // تصدير البيانات
    exportData() {
        const data = {
            user: this.currentUser,
            progress: progressManager ? progressManager.exportProgress() : null,
            tests: testManager ? testManager.getTestHistory() : null,
            exportDate: new Date().toISOString(),
            version: AppConfig.VERSION
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `medbuild3d_backup_${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        notify.success('تم تصدير البيانات بنجاح');
    }

    // استيراد البيانات
    importData(file) {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (data.version !== AppConfig.VERSION) {
                    notify.warning('ملف الاستيراد قديم وقد لا يكون متوافقاً مع الإصدار الحالي');
                }
                
                if (progressManager && data.progress) {
                    progressManager.importProgress(data.progress);
                    this.updateUserInterface();
                    notify.success('تم استيراد البيانات بنجاح');
                }
                
            } catch (error) {
                notify.error('ملف الاستيراد غير صالح');
            }
        };
        
        reader.readAsText(file);
    }

    // الحصول على الإصدار
    getVersion() {
        return AppConfig.VERSION;
    }

    // التحقق من التحديثات
    async checkForUpdates() {
        try {
            // في التطبيق الحقيقي، سيتم التحقق من الخادم
            const response = await fetch('/api/version');
            const data = await response.json();
            
            if (data.version !== AppConfig.VERSION) {
                this.showUpdateAvailable(data.version);
            }
            
        } catch (error) {
            console.log('Cannot check for updates:', error);
        }
    }

    // عرض إشعار التحديث
    showUpdateAvailable(newVersion) {
        notify.info(
            `يتوفر تحديث جديد (${newVersion})`,
            'تحديث التطبيق',
            {
                duration: 0,
                action: {
                    buttons: [
                        {
                            text: 'تحديث الآن',
                            onClick: () => location.reload()
                        },
                        {
                            text: 'لاحقاً',
                            onClick: () => {}
                        }
                    ]
                }
            }
        );
    }
}

// إنشاء instance من التطبيق
const app = new MedBuild3DApp();

// دوال عامة للاستخدام في HTML
function navigateTo(section) {
    app.navigateTo(section);
}

function showPaymentModal() {
    paymentManager.showPaymentModal();
}

function logout() {
    app.logout();
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'exclamation-triangle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// تهيئة التطبيق عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    // عرض رسالة ترحيب
    setTimeout(() => {
        app.showWelcomeMessage();
    }, 2000);
    
    // التحقق من التحديثات (مرة واحدة يومياً)
    const lastUpdateCheck = utils.getStorage('last_update_check');
    const today = new Date().toDateString();
    
    if (!lastUpdateCheck || lastUpdateCheck !== today) {
        app.checkForUpdates();
        utils.setStorage('last_update_check', today);
    }
});

// التعامل مع أخطاء التطبيق غير الملتقطة
window.addEventListener('error', function(e) {
    console.error('Unhandled error:', e.error);
    app.showError('حدث خطأ غير متوقع في التطبيق');
});

// التعامل مع وعود مرفوضة غير معالجة
window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
    app.showError('حدث خطأ في معالجة البيانات');
});