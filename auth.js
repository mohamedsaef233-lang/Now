// js/auth.js
// نظام المصادقة وإدارة المستخدمين

class AuthManager {
    constructor() {
        this.users = this.loadUsers();
    }

    // تحميل المستخدمين من localStorage
    loadUsers() {
        return JSON.parse(localStorage.getItem('medbuild3d_users') || '[]');
    }

    // حفظ المستخدمين في localStorage
    saveUsers() {
        localStorage.setItem('medbuild3d_users', JSON.stringify(this.users));
    }

    // تسجيل مستخدم جديد
    async register(userData) {
        const { email, phone, password, name } = userData;
        
        // التحقق من وجود المستخدم مسبقاً
        if (this.findUserByEmail(email) || this.findUserByPhone(phone)) {
            throw new Error('المستخدم مسجل مسبقاً');
        }

        // إنشاء مستخدم جديد
        const newUser = {
            id: this.generateUserId(),
            email,
            phone,
            password: this.hashPassword(password),
            name,
            subscription: 'free',
            createdAt: new Date().toISOString(),
            verified: false
        };

        this.users.push(newUser);
        this.saveUsers();

        // إرسال رمز التحقق
        await this.sendVerificationCode(newUser);

        return newUser;
    }

    // تسجيل الدخول
    login(identifier, password) {
        const user = this.findUserByIdentifier(identifier);
        
        if (!user || !this.verifyPassword(password, user.password)) {
            throw new Error('بيانات الدخول غير صحيحة');
        }

        if (!user.verified) {
            throw new Error('الحساب غير مفعل. الرجاء التحقق من بريدك الإلكتروني');
        }

        this.setCurrentUser(user);
        return user;
    }

    // إرسال رمز التحقق
    async sendVerificationCode(user) {
        const code = generateRandomCode(6);
        const verificationData = {
            userId: user.id,
            code,
            expiresAt: Date.now() + 10 * 60 * 1000 // 10 دقائق
        };

        localStorage.setItem(`verification_${user.id}`, JSON.stringify(verificationData));

        // محاكاة إرسال الرمز
        if (user.email) {
            await this.mockSendEmail(user.email, code);
        } else if (user.phone) {
            await this.mockSendSMS(user.phone, code);
        }
    }

    // التحقق من الرمز
    verifyCode(userId, code) {
        const verificationData = JSON.parse(localStorage.getItem(`verification_${userId}`));
        
        if (!verificationData || verificationData.expiresAt < Date.now()) {
            throw new Error('رمز التحقق منتهي الصلاحية');
        }

        if (verificationData.code !== code.toUpperCase()) {
            throw new Error('رمز التحقق غير صحيح');
        }

        // تفعيل الحساب
        const user = this.findUserById(userId);
        user.verified = true;
        this.saveUsers();

        // حذف بيانات التحقق
        localStorage.removeItem(`verification_${userId}`);

        return user;
    }

    // البحث عن مستخدم
    findUserByIdentifier(identifier) {
        return this.users.find(user => 
            user.email === identifier || user.phone === identifier
        );
    }

    findUserByEmail(email) {
        return this.users.find(user => user.email === email);
    }

    findUserByPhone(phone) {
        return this.users.find(user => user.phone === phone);
    }

    findUserById(id) {
        return this.users.find(user => user.id === id);
    }

    // تعيين المستخدم الحالي
    setCurrentUser(user) {
        localStorage.setItem('medbuild3d_user', JSON.stringify(user));
    }

    // تسجيل الخروج
    logout() {
        localStorage.removeItem('medbuild3d_user');
    }

    // توليد ID للمستخدم
    generateUserId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // تشفير كلمة المرور (محاكاة)
    hashPassword(password) {
        return btoa(password); // في التطبيق الحقيقي استخدم bcrypt
    }

    // التحقق من كلمة المرور
    verifyPassword(password, hash) {
        return atob(hash) === password;
    }

    // محاكاة إرسال البريد الإلكتروني
    async mockSendEmail(email, code) {
        console.log(`تم إرسال رمز التحقق ${code} إلى ${email}`);
        return new Promise(resolve => setTimeout(resolve, 1000));
    }

    // محاكاة إرسال SMS
    async mockSendSMS(phone, code) {
        console.log(`تم إرسال رمز التحقق ${code} إلى ${phone}`);
        return new Promise(resolve => setTimeout(resolve, 1000));
    }
}

// إنشاء instance من مدير المصادقة
const authManager = new AuthManager();