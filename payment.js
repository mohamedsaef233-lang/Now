// js/payment.js
// نظام الدفع الإلكتروني

class PaymentManager {
    constructor() {
        this.paymentMethods = ['mastercard', 'visa'];
        this.currentMethod = 'mastercard';
        this.transactions = this.loadTransactions();
    }

    // تحميل المعاملات
    loadTransactions() {
        return utils.getStorage('medbuild3d_transactions') || [];
    }

    // حفظ المعاملات
    saveTransactions() {
        utils.setStorage('medbuild3d_transactions', this.transactions);
    }

    // معالجة الدفع
    async processPayment(amount, paymentData) {
        try {
            // التحقق من صحة البيانات
            this.validatePaymentData(paymentData);

            // محاكاة عملية الدفع
            const paymentResult = await this.mockPaymentGateway(amount, paymentData);

            if (paymentResult.success) {
                await this.updateUserSubscription();
                this.recordTransaction(paymentResult);
                
                // تحديث التقدم
                const stats = progressManager.getUserStats();
                if (stats) {
                    notify.success(`تم الدفع بنجاح! ${stats.level > 1 ? 'تمت ترقيتك إلى اشتراك مميز.' : 'مرحباً بك في العضوية المميزة!'}`);
                }
                
                return paymentResult;
            } else {
                throw new Error(paymentResult.message || 'فشل في عملية الدفع');
            }

        } catch (error) {
            console.error('Payment error:', error);
            throw error;
        }
    }

    // التحقق من بيانات الدفع
    validatePaymentData(paymentData) {
        const { cardNumber, expiryDate, cvv, cardHolder } = paymentData;

        if (!cardNumber || !this.validateCardNumber(cardNumber)) {
            throw new Error('رقم البطاقة غير صحيح');
        }

        if (!expiryDate || !this.validateExpiryDate(expiryDate)) {
            throw new Error('تاريخ الانتهاء غير صحيح');
        }

        if (!cvv || !this.validateCVV(cvv)) {
            throw new Error('رمز CVV غير صحيح');
        }

        if (!cardHolder || cardHolder.trim().length < 3) {
            throw new Error('اسم حامل البطاقة غير صحيح');
        }
    }

    // التحقق من رقم البطاقة
    validateCardNumber(cardNumber) {
        const cleaned = cardNumber.replace(/\s+/g, '');
        return /^\d{16}$/.test(cleaned) && this.luhnCheck(cleaned);
    }

    // خوارزمية Luhn للتحقق من رقم البطاقة
    luhnCheck(cardNumber) {
        let sum = 0;
        let isEven = false;

        for (let i = cardNumber.length - 1; i >= 0; i--) {
            let digit = parseInt(cardNumber[i]);

            if (isEven) {
                digit *= 2;
                if (digit > 9) {
                    digit -= 9;
                }
            }

            sum += digit;
            isEven = !isEven;
        }

        return sum % 10 === 0;
    }

    // التحقق من تاريخ الانتهاء
    validateExpiryDate(expiryDate) {
        const [month, year] = expiryDate.split('/');
        if (!month || !year) return false;

        const now = new Date();
        const currentYear = now.getFullYear() % 100;
        const currentMonth = now.getMonth() + 1;

        const expMonth = parseInt(month);
        const expYear = parseInt(year);

        if (expYear < currentYear || (expYear === currentYear && expMonth < currentMonth)) {
            return false;
        }

        return expMonth >= 1 && expMonth <= 12;
    }

    // التحقق من رمز CVV
    validateCVV(cvv) {
        return /^\d{3,4}$/.test(cvv);
    }

    // محاكاة بوابة الدفع
    async mockPaymentGateway(amount, paymentData) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // محاكاة نجاح الدفع بنسبة 85%
                const success = Math.random() < 0.85;

                if (success) {
                    resolve({
                        success: true,
                        transactionId: 'TXN_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
                        amount: amount,
                        currency: 'USD',
                        timestamp: new Date().toISOString(),
                        paymentMethod: this.currentMethod,
                        cardLast4: paymentData.cardNumber.slice(-4)
                    });
                } else {
                    resolve({
                        success: false,
                        message: 'رفضت العملية من قبل البنك. الرجاء التحقق من بيانات البطاقة أو استخدام بطاقة أخرى.'
                    });
                }
            }, 3000);
        });
    }

    // تحديث اشتراك المستخدم
    async updateUserSubscription() {
        const user = authManager.getCurrentUser();
        if (user) {
            user.subscription = 'premium';
            user.subscriptionDate = new Date().toISOString();
            user.subscriptionExpiry = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(); // سنة واحدة
            
            authManager.updateUser(user.id, user);
            
            // تحديث التخزين المحلي
            utils.setStorage(AppConfig.STORAGE_KEYS.USER, user);
        }
    }

    // تسجيل المعاملة
    recordTransaction(transaction) {
        this.transactions.push(transaction);
        this.saveTransactions();
    }

    // الحصول على تاريخ انتهاء الاشتراك
    getSubscriptionExpiry() {
        const user = authManager.getCurrentUser();
        if (user && user.subscriptionExpiry) {
            return new Date(user.subscriptionExpiry);
        }
        return null;
    }

    // التحقق من صلاحية الاشتراك
    isSubscriptionActive() {
        const expiry = this.getSubscriptionExpiry();
        if (!expiry) return false;
        
        return new Date() < expiry;
    }

    // الحصول على أيام متبقية
    getDaysRemaining() {
        const expiry = this.getSubscriptionExpiry();
        if (!expiry) return 0;
        
        const now = new Date();
        const diffTime = expiry - now;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        return Math.max(0, diffDays);
    }

    // عرض واجهة الدفع
    showPaymentModal(amount = AppConfig.PAYMENT.PRACTICE_ACCESS_PRICE) {
        return new Promise((resolve, reject) => {
            const modal = document.createElement('div');
            modal.className = 'payment-modal-overlay';
            modal.innerHTML = `
                <div class="payment-modal">
                    <div class="modal-header">
                        <h3><i class="fas fa-crown"></i> ترقية إلى العضوية المميزة</h3>
                        <button class="close-btn">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="amount-display">
                            <span>المبلغ:</span>
                            <strong>$${amount}</strong>
                        </div>
                        
                        <div class="benefits-list">
                            <div class="benefit-item">
                                <i class="fas fa-check"></i>
                                <span>وصول كامل إلى الورشة التفاعلية</span>
                            </div>
                            <div class="benefit-item">
                                <i class="fas fa-check"></i>
                                <span>تدريب عملي على تفكيك وتجميع الأجهزة</span>
                            </div>
                            <div class="benefit-item">
                                <i class="fas fa-check"></i>
                                <span>نماذج ثلاثية الأبعاد تفاعلية</span>
                            </div>
                            <div class="benefit-item">
                                <i class="fas fa-check"></i>
                                <span>دعم فني متميز</span>
                            </div>
                        </div>
                        
                        <div class="payment-methods">
                            <label class="payment-method active" data-method="mastercard">
                                <input type="radio" name="paymentMethod" value="mastercard" checked>
                                <i class="fab fa-cc-mastercard"></i>
                                <span>ماستركارد</span>
                            </label>
                            <label class="payment-method" data-method="visa">
                                <input type="radio" name="paymentMethod" value="visa">
                                <i class="fab fa-cc-visa"></i>
                                <span>فيزا</span>
                            </label>
                        </div>

                        <form id="paymentForm" class="payment-form">
                            <div class="form-group">
                                <label>اسم حامل البطاقة</label>
                                <input type="text" id="cardHolder" placeholder="اسم حامل البطاقة" required>
                            </div>
                            
                            <div class="form-group">
                                <label>رقم البطاقة</label>
                                <input type="text" id="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19" required>
                            </div>
                            
                            <div class="form-row">
                                <div class="form-group">
                                    <label>تاريخ الانتهاء</label>
                                    <input type="text" id="expiryDate" placeholder="MM/YY" maxlength="5" required>
                                </div>
                                
                                <div class="form-group">
                                    <label>CVV</label>
                                    <input type="password" id="cvv" placeholder="123" maxlength="4" required>
                                </div>
                            </div>
                            
                            <button type="submit" class="btn btn-primary payment-submit">
                                <i class="fas fa-lock"></i>
                                دفع $${amount}
                            </button>
                        </form>
                    </div>
                </div>
            `;

            document.body.appendChild(modal);
            this.addPaymentModalStyles();
            this.setupPaymentModalEvents(modal, amount, resolve, reject);
        });
    }

    // إضافة تنسيقات نافذة الدفع
    addPaymentModalStyles() {
        if (!document.getElementById('payment-modal-styles')) {
            const styles = document.createElement('style');
            styles.id = 'payment-modal-styles';
            styles.textContent = `
                .payment-modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0,0,0,0.7);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 10000;
                    animation: fadeIn 0.3s ease;
                }
                .payment-modal {
                    background: white;
                    border-radius: 20px;
                    width: 90%;
                    max-width: 420px;
                    box-shadow: 0 25px 50px rgba(0,0,0,0.3);
                    animation: slideUp 0.3s ease;
                    overflow: hidden;
                }
                .modal-header {
                    padding: 25px;
                    border-bottom: 1px solid #e2e8f0;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                }
                .modal-header h3 {
                    margin: 0;
                    font-size: 1.3rem;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                .close-btn {
                    background: rgba(255, 255, 255, 0.2);
                    border: none;
                    color: white;
                    font-size: 1.5rem;
                    cursor: pointer;
                    width: 35px;
                    height: 35px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all 0.3s ease;
                }
                .close-btn:hover {
                    background: rgba(255, 255, 255, 0.3);
                    transform: scale(1.1);
                }
                .modal-body {
                    padding: 25px;
                }
                .amount-display {
                    display: flex;
                    justify-content: space-between;
                    background: #f8fafc;
                    padding: 20px;
                    border-radius: 12px;
                    margin-bottom: 20px;
                    font-size: 1.1rem;
                    font-weight: 600;
                }
                .benefits-list {
                    margin-bottom: 25px;
                }
                .benefit-item {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 10px 0;
                    color: #374151;
                }
                .benefit-item i {
                    color: #10b981;
                    font-size: 1.1rem;
                }
                .payment-methods {
                    display: flex;
                    gap: 12px;
                    margin-bottom: 25px;
                }
                .payment-method {
                    flex: 1;
                    padding: 15px;
                    border: 2px solid #e2e8f0;
                    border-radius: 12px;
                    text-align: center;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    background: #f8fafc;
                }
                .payment-method.active {
                    border-color: ${AppConfig.COLORS.MEDICAL_BLUE};
                    background: #e3f2fd;
                }
                .payment-method input {
                    display: none;
                }
                .payment-method i {
                    font-size: 2rem;
                    color: ${AppConfig.COLORS.MEDICAL_BLUE};
                    margin-bottom: 8px;
                    display: block;
                }
                .payment-form .form-group {
                    margin-bottom: 20px;
                }
                .payment-form label {
                    display: block;
                    margin-bottom: 8px;
                    font-weight: 600;
                    color: #374151;
                    font-size: 0.95rem;
                }
                .payment-form input {
                    width: 100%;
                    padding: 15px;
                    border: 2px solid #e2e8f0;
                    border-radius: 10px;
                    font-size: 1rem;
                    transition: all 0.3s ease;
                    background: #f8fafc;
                }
                .payment-form input:focus {
                    border-color: ${AppConfig.COLORS.MEDICAL_BLUE};
                    background: white;
                    outline: none;
                    box-shadow: 0 0 0 3px rgba(30, 136, 229, 0.1);
                }
                .form-row {
                    display: flex;
                    gap: 15px;
                }
                .payment-submit {
                    width: 100%;
                    padding: 18px;
                    margin-top: 10px;
                    font-size: 1.1rem;
                    background: linear-gradient(135deg, ${AppConfig.COLORS.MEDICAL_BLUE}, #1565c0);
                }
                .payment-submit:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 10px 25px rgba(30, 136, 229, 0.3);
                }
                .payment-submit:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                    transform: none;
                }
            `;
            document.head.appendChild(styles);
        }
    }

    // إعداد أحداث نافذة الدفع
    setupPaymentModalEvents(modal, amount, resolve, reject) {
        // إغلاق النافذة
        const closeBtn = modal.querySelector('.close-btn');
        const closeModal = () => {
            modal.remove();
            reject(new Error('تم إلغاء العملية'));
        };
        
        closeBtn.addEventListener('click', closeModal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        // تغيير طريقة الدفع
        modal.querySelectorAll('.payment-method').forEach(method => {
            method.addEventListener('click', () => {
                modal.querySelectorAll('.payment-method').forEach(m => m.classList.remove('active'));
                method.classList.add('active');
                this.currentMethod = method.dataset.method;
            });
        });

        // تنسيق رقم البطاقة
        const cardNumberInput = modal.querySelector('#cardNumber');
        cardNumberInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\s+/g, '').replace(/\D/g, '');
            value = value.replace(/(\d{4})/g, '$1 ').trim();
            e.target.value = value.substring(0, 19);
        });

        // تنسيق تاريخ الانتهاء
        const expiryInput = modal.querySelector('#expiryDate');
        expiryInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            e.target.value = value.substring(0, 5);
        });

        // إرسال النموذج
        modal.querySelector('#paymentForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = modal.querySelector('.payment-submit');
            const originalText = submitBtn.innerHTML;
            
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري المعالجة...';

            try {
                const paymentData = {
                    cardNumber: cardNumberInput.value.replace(/\s+/g, ''),
                    expiryDate: expiryInput.value,
                    cvv: modal.querySelector('#cvv').value,
                    cardHolder: modal.querySelector('#cardHolder').value.trim()
                };

                const result = await this.processPayment(amount, paymentData);
                
                modal.remove();
                resolve(result);

            } catch (error) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalText;
                notify.error(error.message);
            }
        });
    }

    // الحصول على سجل المعاملات
    getTransactionHistory() {
        return this.transactions.slice().reverse(); // أحدث المعاملات أولاً
    }

    // التحقق من وجود معاملات سابقة
    hasPreviousTransactions() {
        return this.transactions.length > 0;
    }
}

// إنشاء instance من مدير الدفع
const paymentManager = new PaymentManager();