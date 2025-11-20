// js/notifications.js
// نظام الإشعارات والتنبيهات

class NotificationManager {
    constructor() {
        this.notifications = [];
        this.container = null;
        this.init();
    }

    // التهيئة
    init() {
        this.createContainer();
        this.setupStyles();
    }

    // إنشاء حاوية الإشعارات
    createContainer() {
        this.container = document.createElement('div');
        this.container.id = 'notifications-container';
        this.container.style.cssText = `
            position: fixed;
            top: 20px;
            left: 20px;
            z-index: 10000;
            display: flex;
            flex-direction: column;
            gap: 10px;
            max-width: 400px;
        `;
        document.body.appendChild(this.container);
    }

    // إضافة التنسيقات
    setupStyles() {
        if (!document.getElementById('notification-styles')) {
            const styles = document.createElement('style');
            styles.id = 'notification-styles';
            styles.textContent = `
                .notification {
                    padding: 15px 20px;
                    border-radius: 12px;
                    color: white;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
                    animation: notificationSlideIn 0.3s ease;
                    position: relative;
                    overflow: hidden;
                    max-width: 400px;
                }
                
                .notification::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    right: 0;
                    width: 4px;
                    height: 100%;
                }
                
                .notification.success {
                    background: ${AppConfig.COLORS.MEDICAL_GREEN};
                }
                .notification.success::before {
                    background: #2e7d32;
                }
                
                .notification.error {
                    background: #e53935;
                }
                .notification.error::before {
                    background: #c62828;
                }
                
                .notification.warning {
                    background: #ffb300;
                    color: #333;
                }
                .notification.warning::before {
                    background: #ff8f00;
                }
                
                .notification.info {
                    background: ${AppConfig.COLORS.MEDICAL_BLUE};
                }
                .notification.info::before {
                    background: #1565c0;
                }
                
                .notification-icon {
                    font-size: 1.2rem;
                    flex-shrink: 0;
                }
                
                .notification-content {
                    flex: 1;
                }
                
                .notification-title {
                    font-weight: 600;
                    margin-bottom: 4px;
                    font-size: 0.95rem;
                }
                
                .notification-message {
                    font-size: 0.9rem;
                    opacity: 0.9;
                    line-height: 1.4;
                }
                
                .notification-close {
                    background: none;
                    border: none;
                    color: inherit;
                    cursor: pointer;
                    font-size: 1.1rem;
                    opacity: 0.7;
                    transition: opacity 0.3s ease;
                    flex-shrink: 0;
                    padding: 0;
                    width: 20px;
                    height: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .notification-close:hover {
                    opacity: 1;
                }
                
                .notification-progress {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    height: 3px;
                    background: rgba(255, 255, 255, 0.3);
                    width: 100%;
                    overflow: hidden;
                }
                
                .notification-progress-bar {
                    height: 100%;
                    background: rgba(255, 255, 255, 0.7);
                    width: 100%;
                    animation: progressShrink linear forwards;
                }
                
                @keyframes notificationSlideIn {
                    from {
                        transform: translateX(-100%);
                        opacity: 0;
                    }
                    to {
                        transform: translateX(0);
                        opacity: 1;
                    }
                }
                
                @keyframes notificationSlideOut {
                    from {
                        transform: translateX(0);
                        opacity: 1;
                    }
                    to {
                        transform: translateX(-100%);
                        opacity: 0;
                    }
                }
                
                @keyframes progressShrink {
                    from { width: 100%; }
                    to { width: 0%; }
                }
                
                /* إشعارات الإجراءات */
                .notification-actions {
                    display: flex;
                    gap: 8px;
                    margin-top: 10px;
                }
                
                .action-btn {
                    padding: 6px 12px;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 0.8rem;
                    font-weight: 600;
                    transition: all 0.3s ease;
                }
                
                .notification.success .action-btn {
                    background: rgba(255, 255, 255, 0.2);
                    color: white;
                }
                
                .notification.error .action-btn {
                    background: rgba(255, 255, 255, 0.2);
                    color: white;
                }
                
                .notification.warning .action-btn {
                    background: rgba(0, 0, 0, 0.1);
                    color: #333;
                }
                
                .notification.info .action-btn {
                    background: rgba(255, 255, 255, 0.2);
                    color: white;
                }
                
                .action-btn:hover {
                    transform: translateY(-1px);
                }
            `;
            document.head.appendChild(styles);
        }
    }

    // عرض إشعار
    show(options) {
        const {
            title,
            message,
            type = 'info',
            duration = 5000,
            action = null,
            icon = null
        } = options;

        const notification = {
            id: utils.generateId('notif_'),
            title,
            message,
            type,
            duration,
            action,
            icon,
            timestamp: Date.now()
        };

        this.notifications.push(notification);
        this.renderNotification(notification);

        return notification.id;
    }

    // عرض إشعار نجاح
    success(message, title = 'نجاح', duration = 5000) {
        return this.show({
            title,
            message,
            type: 'success',
            duration,
            icon: 'check-circle'
        });
    }

    // عرض إشعار خطأ
    error(message, title = 'خطأ', duration = 5000) {
        return this.show({
            title,
            message,
            type: 'error',
            duration,
            icon: 'exclamation-triangle'
        });
    }

    // عرض إشعار تحذير
    warning(message, title = 'تحذير', duration = 5000) {
        return this.show({
            title,
            message,
            type: 'warning',
            duration,
            icon: 'exclamation-circle'
        });
    }

    // عرض إشعار معلومات
    info(message, title = 'معلومة', duration = 5000) {
        return this.show({
            title,
            message,
            type: 'info',
            duration,
            icon: 'info-circle'
        });
    }

    // عرض إشعار تقدم
    progress(message, title = 'جاري المعالجة') {
        return this.show({
            title,
            message,
            type: 'info',
            duration: 0,
            icon: 'spinner'
        });
    }

    // تحديث إشعار التقدم
    updateProgress(notificationId, message, title = null) {
        const notificationElement = document.querySelector(`[data-notification-id="${notificationId}"]`);
        if (notificationElement) {
            if (title) {
                const titleElement = notificationElement.querySelector('.notification-title');
                if (titleElement) titleElement.textContent = title;
            }
            
            const messageElement = notificationElement.querySelector('.notification-message');
            if (messageElement) messageElement.textContent = message;
        }
    }

    // إكمال إشعار التقدم
    completeProgress(notificationId, message, type = 'success') {
        this.removeNotification(notificationId);
        return this[type](message, type === 'success' ? 'تم بنجاح' : 'انتهى');
    }

    // عرض إشعار بإجراء
    showAction(options) {
        return this.show({
            ...options,
            duration: 0
        });
    }

    // عرض إشعار تأكيد
    confirm(options) {
        return new Promise((resolve) => {
            const notificationId = this.show({
                title: options.title || 'تأكيد',
                message: options.message,
                type: 'info',
                duration: 0,
                action: {
                    buttons: [
                        {
                            text: options.confirmText || 'نعم',
                            style: 'primary',
                            onClick: () => {
                                this.removeNotification(notificationId);
                                resolve(true);
                            }
                        },
                        {
                            text: options.cancelText || 'إلغاء',
                            style: 'secondary',
                            onClick: () => {
                                this.removeNotification(notificationId);
                                resolve(false);
                            }
                        }
                    ]
                }
            });
        });
    }

    // عرض إشعار بإدخال
    prompt(options) {
        return new Promise((resolve) => {
            const notificationId = this.show({
                title: options.title || 'إدخال',
                message: options.message,
                type: 'info',
                duration: 0,
                action: {
                    input: {
                        placeholder: options.placeholder || 'أدخل النص...',
                        type: options.inputType || 'text',
                        value: options.defaultValue || ''
                    },
                    buttons: [
                        {
                            text: options.confirmText || 'موافق',
                            style: 'primary',
                            onClick: (inputValue) => {
                                this.removeNotification(notificationId);
                                resolve(inputValue);
                            }
                        },
                        {
                            text: options.cancelText || 'إلغاء',
                            style: 'secondary',
                            onClick: () => {
                                this.removeNotification(notificationId);
                                resolve(null);
                            }
                        }
                    ]
                }
            });
        });
    }

    // عرض الإشعار في الواجهة
    renderNotification(notification) {
        const notificationElement = document.createElement('div');
        notificationElement.className = `notification ${notification.type}`;
        notificationElement.dataset.notificationId = notification.id;

        const icon = notification.icon || this.getIconForType(notification.type);
        const iconElement = icon === 'spinner' 
            ? '<i class="fas fa-spinner fa-spin notification-icon"></i>'
            : `<i class="fas fa-${icon} notification-icon"></i>`;

        let actionHTML = '';
        if (notification.action) {
            if (notification.action.buttons) {
                actionHTML = `
                    <div class="notification-actions">
                        ${notification.action.buttons.map(button => `
                            <button class="action-btn" data-action="${button.text}">
                                ${button.text}
                            </button>
                        `).join('')}
                    </div>
                `;
            }
        }

        notificationElement.innerHTML = `
            ${iconElement}
            <div class="notification-content">
                ${notification.title ? `<div class="notification-title">${notification.title}</div>` : ''}
                <div class="notification-message">${notification.message}</div>
                ${actionHTML}
            </div>
            <button class="notification-close" title="إغلاق">
                &times;
            </button>
            ${notification.duration > 0 ? `
                <div class="notification-progress">
                    <div class="notification-progress-bar" style="animation-duration: ${notification.duration}ms"></div>
                </div>
            ` : ''}
        `;

        this.container.appendChild(notificationElement);

        // إعداد مستمعي الأحداث
        this.setupNotificationEvents(notificationElement, notification);

        // إزالة تلقائية بعد المدة
        if (notification.duration > 0) {
            setTimeout(() => {
                this.removeNotification(notification.id);
            }, notification.duration);
        }
    }

    // الحصول على الأيقونة المناسبة للنوع
    getIconForType(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-triangle',
            warning: 'exclamation-circle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    // إعداد أحداث الإشعار
    setupNotificationEvents(element, notification) {
        // زر الإغلاق
        const closeBtn = element.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            this.removeNotification(notification.id);
        });

        // أزرار الإجراءات
        if (notification.action && notification.action.buttons) {
            const actionBtns = element.querySelectorAll('.action-btn');
            actionBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const buttonText = btn.dataset.action;
                    const button = notification.action.buttons.find(b => b.text === buttonText);
                    if (button && button.onClick) {
                        button.onClick();
                    }
                });
            });
        }
    }

    // إزالة إشعار
    removeNotification(notificationId) {
        const notificationElement = document.querySelector(`[data-notification-id="${notificationId}"]`);
        if (notificationElement) {
            notificationElement.style.animation = 'notificationSlideOut 0.3s ease forwards';
            setTimeout(() => {
                if (notificationElement.parentNode) {
                    notificationElement.parentNode.removeChild(notificationElement);
                }
            }, 300);
        }

        this.notifications = this.notifications.filter(n => n.id !== notificationId);
    }

    // إزالة جميع الإشعارات
    clearAll() {
        this.notifications.forEach(notification => {
            this.removeNotification(notification.id);
        });
    }

    // الحصول على عدد الإشعارات النشطة
    getActiveCount() {
        return this.notifications.length;
    }

    // إشعار الترحيب
    showWelcomeMessage(userName = 'مستخدم') {
        return this.success(`مرحباً بعودتك، ${userName}!`, 'أهلاً وسهلاً');
    }

    // إشعار الإنجاز
    showAchievement(title, description) {
        return this.success(description, `إنجاز: ${title}`, 6000);
    }
}

// إنشاء instance من مدير الإشعارات
const notificationManager = new NotificationManager();

// دوال مختصرة للاستخدام السريع
const notify = {
    success: (message, title) => notificationManager.success(message, title),
    error: (message, title) => notificationManager.error(message, title),
    warning: (message, title) => notificationManager.warning(message, title),
    info: (message, title) => notificationManager.info(message, title),
    confirm: (options) => notificationManager.confirm(options),
    prompt: (options) => notificationManager.prompt(options),
    progress: (message, title) => notificationManager.progress(message, title),
    updateProgress: (id, message, title) => notificationManager.updateProgress(id, message, title),
    completeProgress: (id, message, type) => notificationManager.completeProgress(id, message, type)
};