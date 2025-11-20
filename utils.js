// js/utils.js
// دوال مساعدة عامة

class Utils {
    // تنسيق الوقت
    static formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    // تنسيق التاريخ
    static formatDate(date) {
        return new Date(date).toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    // توليد رمز عشوائي
    static generateRandomCode(length = 6) {
        const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        let result = '';
        for (let i = 0; i < length; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }

    // التحقق من البريد الإلكتروني
    static validateEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    // التحقق من رقم الهاتف
    static validatePhone(phone) {
        const regex = /^[\+]?[1-9][\d]{0,15}$/;
        return regex.test(phone.replace(/\s/g, ''));
    }

    // نسخ النصوص
    static copyToClipboard(text) {
        if (navigator.clipboard) {
            return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
        } else {
            // طريقة بديلة
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            const result = document.execCommand('copy');
            document.body.removeChild(textArea);
            return Promise.resolve(result);
        }
    }

    // تحميل ملف JSON
    static async loadJSON(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error('Network response was not ok');
            return await response.json();
        } catch (error) {
            console.error('Error loading JSON:', error);
            return null;
        }
    }

    // حفظ في localStorage
    static setLocalStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            return false;
        }
    }

    // القراءة من localStorage
    static getLocalStorage(key) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return null;
        }
    }

    // تأثير الاهتزاز
    static vibrate(pattern = [100, 50, 100]) {
        if ('vibrate' in navigator) {
            navigator.vibrate(pattern);
        }
    }

    // التحقق من اتصال الإنترنت
    static checkOnlineStatus() {
        return navigator.onLine;
    }

    // إضافة مستمع لاتصال الإنترنت
    static addOnlineListener(callback) {
        window.addEventListener('online', callback);
        window.addEventListener('offline', callback);
    }

    // تأخير
    static delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // تحميل الصور
    static loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }

    // تحميل السكريبت ديناميكياً
    static loadScript(src) {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    // إنشاء عنصر DOM
    static createElement(tag, attributes = {}, children = []) {
        const element = document.createElement(tag);
        
        // إضافة السمات
        Object.keys(attributes).forEach(key => {
            if (key === 'className') {
                element.className = attributes[key];
            } else if (key === 'textContent') {
                element.textContent = attributes[key];
            } else if (key === 'innerHTML') {
                element.innerHTML = attributes[key];
            } else {
                element.setAttribute(key, attributes[key]);
            }
        });
        
        // إضافة العناصر الفرعية
        children.forEach(child => {
            if (typeof child === 'string') {
                element.appendChild(document.createTextNode(child));
            } else {
                element.appendChild(child);
            }
        });
        
        return element;
    }

    // إضافة تأثير النقر
    static addClickEffect(element) {
        element.addEventListener('click', function(e) {
            this.classList.add('click-effect');
            setTimeout(() => this.classList.remove('click-effect'), 300);
        });
    }

    // التحقق من دعم الميزات
    static checkFeatureSupport() {
        const features = {
            localStorage: !!window.localStorage,
            sessionStorage: !!window.sessionStorage,
            serviceWorker: 'serviceWorker' in navigator,
            webGL: (function() {
                try {
                    const canvas = document.createElement('canvas');
                    return !!(window.WebGLRenderingContext && 
                        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
                } catch (e) {
                    return false;
                }
            })(),
            touch: 'ontouchstart' in window || navigator.maxTouchPoints > 0
        };
        
        return features;
    }

    // تنسيق الأرقام
    static formatNumber(number, decimals = 0) {
        return new Intl.NumberFormat('ar-EG', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(number);
    }

    // الحصول على حجم الملف
    static formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // إزالة علامات HTML
    static stripHtml(html) {
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || '';
    }

    // تقليم النص
    static truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substr(0, maxLength) + '...';
    }

    // إنشاء معرف فريد
    static generateId(prefix = '') {
        return prefix + Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    }

    // التحقق من كائن فارغ
    static isEmpty(obj) {
        return Object.keys(obj).length === 0;
    }

    // دمج الكائنات
    static mergeObjects(...objects) {
        return objects.reduce((acc, obj) => ({ ...acc, ...obj }), {});
    }

    // إزالة القيم الفارغة
    static removeEmptyValues(obj) {
        return Object.fromEntries(
            Object.entries(obj).filter(([_, value]) => 
                value !== null && value !== undefined && value !== ''
            )
        );
    }
}

// دوال مختصرة للاستخدام السريع
const utils = {
    formatTime: Utils.formatTime,
    formatDate: Utils.formatDate,
    randomCode: Utils.generateRandomCode,
    validateEmail: Utils.validateEmail,
    validatePhone: Utils.validatePhone,
    copyText: Utils.copyToClipboard,
    loadJSON: Utils.loadJSON,
    setStorage: Utils.setLocalStorage,
    getStorage: Utils.getLocalStorage,
    vibrate: Utils.vibrate,
    isOnline: Utils.checkOnlineStatus,
    onNetworkChange: Utils.addOnlineListener,
    delay: Utils.delay,
    loadImage: Utils.loadImage,
    loadScript: Utils.loadScript,
    createElement: Utils.createElement,
    addClickEffect: Utils.addClickEffect,
    checkFeatures: Utils.checkFeatureSupport,
    formatNumber: Utils.formatNumber,
    formatFileSize: Utils.formatFileSize,
    stripHtml: Utils.stripHtml,
    truncateText: Utils.truncateText,
    generateId: Utils.generateId,
    isEmpty: Utils.isEmpty,
    mergeObjects: Utils.mergeObjects,
    removeEmpty: Utils.removeEmptyValues
};

// التصدير للاستخدام في الملفات الأخرى
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Utils, utils };
}