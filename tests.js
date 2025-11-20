// js/tests.js
// نظام الاختبارات والتقييم

class TestManager {
    constructor() {
        this.currentTest = null;
        this.questions = [];
        this.currentQuestionIndex = 0;
        this.userAnswers = [];
        this.startTime = null;
        this.timer = null;
        this.timeLeft = 0;
        this.lifelines = {
            skip: 2,
            eliminate: 1
        };
    }

    // تحميل الاختبار
    async loadTest(testId) {
        try {
            // محاكاة تحميل الأسئلة
            this.questions = await this.mockLoadQuestions(testId);
            this.currentTest = {
                id: testId,
                title: 'اختبار الحمام المائي',
                totalQuestions: this.questions.length,
                timeLimit: AppConfig.TESTS.TIME_LIMIT
            };
            
            this.resetTest();
            return this.currentTest;
            
        } catch (error) {
            console.error('Error loading test:', error);
            throw new Error('فشل في تحميل الاختبار');
        }
    }

    // بدء الاختبار
    startTest() {
        if (!this.currentTest || this.questions.length === 0) {
            throw new Error('لم يتم تحميل الاختبار');
        }

        this.startTime = new Date();
        this.timeLeft = this.currentTest.timeLimit;
        this.startTimer();
        
        return {
            test: this.currentTest,
            firstQuestion: this.getCurrentQuestion()
        };
    }

    // الحصول على السؤال الحالي
    getCurrentQuestion() {
        if (this.currentQuestionIndex >= this.questions.length) {
            return null;
        }
        
        const question = this.questions[this.currentQuestionIndex];
        return {
            number: this.currentQuestionIndex + 1,
            total: this.questions.length,
            ...question,
            userAnswer: this.userAnswers[this.currentQuestionIndex],
            timeSpent: this.calculateTimeSpent()
        };
    }

    // إجابة على السؤال
    answerQuestion(answerIndex) {
        if (this.currentQuestionIndex >= this.questions.length) {
            throw new Error('لا يوجد سؤال حالي');
        }

        this.userAnswers[this.currentQuestionIndex] = answerIndex;
        
        return {
            isCorrect: this.checkAnswer(this.currentQuestionIndex, answerIndex),
            correctAnswer: this.questions[this.currentQuestionIndex].correct,
            explanation: this.questions[this.currentQuestionIndex].explanation
        };
    }

    // الانتقال للسؤال التالي
    nextQuestion() {
        if (this.currentQuestionIndex < this.questions.length - 1) {
            this.currentQuestionIndex++;
            return this.getCurrentQuestion();
        }
        return null;
    }

    // الانتقال للسؤال السابق
    previousQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            return this.getCurrentQuestion();
        }
        return null;
    }

    // الانتقال لسؤال محدد
    goToQuestion(questionNumber) {
        if (questionNumber >= 1 && questionNumber <= this.questions.length) {
            this.currentQuestionIndex = questionNumber - 1;
            return this.getCurrentQuestion();
        }
        throw new Error('رقم السؤال غير صحيح');
    }

    // استخدام خاصية تخطي السؤال
    skipQuestion() {
        if (this.lifelines.skip > 0) {
            this.lifelines.skip--;
            this.userAnswers[this.currentQuestionIndex] = -1; // -1 يعني تم التخطي
            
            if (this.currentQuestionIndex < this.questions.length - 1) {
                this.currentQuestionIndex++;
                return this.getCurrentQuestion();
            }
        }
        throw new Error('لا توجد محاولات تخطي متاحة');
    }

    // استخدام خاصية حذف خيارين
    eliminateOptions() {
        if (this.lifelines.eliminate > 0) {
            this.lifelines.eliminate--;
            
            const currentQuestion = this.questions[this.currentQuestionIndex];
            const correctIndex = currentQuestion.correct;
            const optionsToEliminate = [];
            
            // اختيار خيارين خاطئين عشوائياً للحذف
            for (let i = 0; i < currentQuestion.options.length; i++) {
                if (i !== correctIndex && optionsToEliminate.length < 2) {
                    optionsToEliminate.push(i);
                }
            }
            
            return optionsToEliminate;
        }
        throw new Error('لا توجد محاولات حذف متاحة');
    }

    // إنهاء الاختبار
    finishTest() {
        this.stopTimer();
        const endTime = new Date();
        const timeTaken = Math.floor((endTime - this.startTime) / 1000);
        
        const results = this.calculateResults(timeTaken);
        this.saveTestResults(results);
        
        return results;
    }

    // حساب النتائج
    calculateResults(timeTaken) {
        let correctAnswers = 0;
        let skippedAnswers = 0;
        const questionResults = [];
        
        this.questions.forEach((question, index) => {
            const userAnswer = this.userAnswers[index];
            const isCorrect = this.checkAnswer(index, userAnswer);
            const isSkipped = userAnswer === -1;
            
            if (isCorrect) correctAnswers++;
            if (isSkipped) skippedAnswers++;
            
            questionResults.push({
                question: question.question,
                userAnswer: userAnswer,
                correctAnswer: question.correct,
                isCorrect: isCorrect,
                isSkipped: isSkipped,
                explanation: question.explanation
            });
        });
        
        const score = Math.round((correctAnswers / this.questions.length) * 100);
        const accuracy = Math.round((correctAnswers / (this.questions.length - skippedAnswers)) * 100) || 0;
        
        return {
            testId: this.currentTest.id,
            score: score,
            correctAnswers: correctAnswers,
            totalQuestions: this.questions.length,
            skippedQuestions: skippedAnswers,
            accuracy: accuracy,
            timeTaken: timeTaken,
            timePerQuestion: Math.round(timeTaken / this.questions.length),
            lifelinesUsed: {
                skip: 2 - this.lifelines.skip,
                eliminate: 1 - this.lifelines.eliminate
            },
            questionResults: questionResults,
            timestamp: new Date().toISOString(),
            passed: score >= AppConfig.TESTS.PASSING_SCORE
        };
    }

    // التحقق من الإجابة
    checkAnswer(questionIndex, userAnswer) {
        if (userAnswer === -1) return false; // تم تخطي السؤال
        return userAnswer === this.questions[questionIndex].correct;
    }

    // حساب الوقت المستغرق
    calculateTimeSpent() {
        if (!this.startTime) return 0;
        return Math.floor((new Date() - this.startTime) / 1000);
    }

    // بدء المؤقت
    startTimer() {
        this.stopTimer(); // إيقاف أي مؤقت سابق
        
        this.timer = setInterval(() => {
            this.timeLeft--;
            
            // إرسال حدث تحديث الوقت
            this.dispatchTimeUpdate();
            
            if (this.timeLeft <= 0) {
                this.stopTimer();
                this.dispatchTimeUp();
            }
        }, 1000);
    }

    // إيقاف المؤقت
    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    // إرسال حدث تحديث الوقت
    dispatchTimeUpdate() {
        const event = new CustomEvent('testTimeUpdate', {
            detail: {
                timeLeft: this.timeLeft,
                timeFormatted: this.formatTime(this.timeLeft)
            }
        });
        document.dispatchEvent(event);
    }

    // إرسال حدث انتهاء الوقت
    dispatchTimeUp() {
        const event = new CustomEvent('testTimeUp');
        document.dispatchEvent(event);
    }

    // تنسيق الوقت
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    // إعادة تعيين الاختبار
    resetTest() {
        this.currentQuestionIndex = 0;
        this.userAnswers = new Array(this.questions.length).fill(null);
        this.startTime = null;
        this.timeLeft = 0;
        this.lifelines = {
            skip: AppConfig.TESTS.LIFELINES.SKIP,
            eliminate: AppConfig.TESTS.LIFELINES.ELIMINATE
        };
        this.stopTimer();
    }

    // حفظ نتائج الاختبار
    saveTestResults(results) {
        if (progressManager) {
            progressManager.updateTestProgress(
                results.testId,
                results.score,
                results.timeTaken,
                results.totalQuestions,
                results.correctAnswers
            );
        }
        
        // حفظ محلي للنتائج
        const testResults = utils.getStorage('medbuild3d_test_results') || [];
        testResults.push(results);
        utils.setStorage('medbuild3d_test_results', testResults);
    }

    // الحصول على سجل الاختبارات
    getTestHistory() {
        return utils.getStorage('medbuild3d_test_results') || [];
    }

    // الحصول على إحصائيات الاختبارات
    getTestStats() {
        const history = this.getTestHistory();
        if (history.length === 0) return null;
        
        const totalTests = history.length;
        const averageScore = Math.round(history.reduce((sum, test) => sum + test.score, 0) / totalTests);
        const bestScore = Math.max(...history.map(test => test.score));
        const totalTime = history.reduce((sum, test) => sum + test.timeTaken, 0);
        const passedTests = history.filter(test => test.passed).length;
        
        return {
            totalTests: totalTests,
            averageScore: averageScore,
            bestScore: bestScore,
            totalTime: totalTime,
            passedTests: passedTests,
            successRate: Math.round((passedTests / totalTests) * 100)
        };
    }

    // محاكاة تحميل الأسئلة
    async mockLoadQuestions(testId) {
        // في التطبيق الحقيقي، سيتم تحميل الأسئلة من ملف JSON
        await utils.delay(500); // محاكاة وقت التحميل
        
        return [
            {
                id: 1,
                question: "ما هو الغرض الأساسي من الحمّام المائي في التطبيقات الطبية؟",
                options: [
                    "تبريد العينات",
                    "توفير بيئة تسخين مستقرة",
                    "تعقيم المعدات",
                    "خلط المواد الكيميائية"
                ],
                correct: 1,
                explanation: "الغرض الأساسي هو توفير بيئة تسخين مستقرة ومتحكم فيها للعينات الطبية والمخبرية.",
                difficulty: "easy",
                category: "الأساسيات"
            },
            {
                id: 2,
                question: "ما هو نطاق درجة الحرارة النموذجي للحمّام المائي؟",
                options: [
                    "0°C إلى 50°C",
                    "30°C إلى 100°C",
                    "50°C إلى 150°C",
                    "100°C إلى 200°C"
                ],
                correct: 1,
                explanation: "النطاق النموذجي هو من 30°C إلى 100°C حيث أن الماء يغلي عند 100°C.",
                difficulty: "easy",
                category: "المواصفات"
            },
            {
                id: 3,
                question: "ما هو السائل الذي يستخدم بشكل أساسي في الحمّام المائي؟",
                options: [
                    "الزيت",
                    "الكحول",
                    "الماء",
                    "الزئبق"
                ],
                correct: 2,
                explanation: "الماء هو السائل الأساسي المستخدم بسبب توافره وسهولة استخدامه وسلامته.",
                difficulty: "easy",
                category: "التشغيل"
            },
            {
                id: 4,
                question: "ما هو المكون الذي يتحكم في درجة الحرارة في الحمّام المائي؟",
                options: [
                    "مقياس الحرارة (الترمومتر)",
                    "السخان",
                    "المنظم الحراري (الترموستات)",
                    "المؤقت (التايمر)"
                ],
                correct: 2,
                explanation: "الترموستات هو المسؤول عن التحكم في درجة الحرارة والحفاظ عليها ثابتة.",
                difficulty: "medium",
                category: "المكونات"
            },
            {
                id: 5,
                question: "ما هو التطبيق الشائع للحمّام المائي؟",
                options: [
                    "طرد العينات مركزيًا (Centrifuging samples)",
                    "تسخين العينات بلطف",
                    "خلط المحاليل",
                    "قياس الأس الهيدروجيني (pH)"
                ],
                correct: 1,
                explanation: "التسخين اللطيف والمستقر للعينات هو التطبيق الأكثر شيوعاً في المختبرات.",
                difficulty: "easy",
                category: "التطبيقات"
            },
            {
                id: 6,
                question: "ما الذي يجب إضافته إلى الحمّام المائي لمنع نمو الميكروبات؟",
                options: [
                    "الكحول",
                    "المنظفات",
                    "عامل مضاد للفطريات",
                    "الملح"
                ],
                correct: 2,
                explanation: "يضاف عامل مضاد للفطريات لمنع نمو البكتيريا والطحالب في الماء الدافئ.",
                difficulty: "medium",
                category: "الصيانة"
            },
            {
                id: 7,
                question: "أي جزء من الحمّام المائي يمنع ارتفاع درجة الحرارة؟",
                options: [
                    "المنصهر (الفيوز)",
                    "لوحة التحكم",
                    "المنظم الحراري (الترموستات)",
                    "مستشعر مستوى الماء"
                ],
                correct: 2,
                explanation: "الترموستات يمنع ارتفاع درجة الحرارة عن طريق فصل التيار عن السخان عند الوصول للدرجة المطلوبة.",
                difficulty: "medium",
                category: "السلامة"
            },
            {
                id: 8,
                question: "ماذا يحدث إذا كان مستوى الماء في الحمّام منخفضًا جدًا؟",
                options: [
                    "تزداد درجة الحرارة",
                    "قد يتضرر السخان",
                    "يتوقف المنظم الحراري عن العمل",
                    "يتبخر الماء"
                ],
                correct: 1,
                explanation: "انخفاض مستوى الماء يعرض السخان للهواء مما قد يتسبب في تلفه بسبب الاحتراق الجاف.",
                difficulty: "medium",
                category: "المخاطر"
            },
            {
                id: 9,
                question: "ما هي وظيفة المؤقت (Timer) في الحمّام المائي؟",
                options: [
                    "تنظيم تدفق الماء",
                    "تحديد مدة التسخين",
                    "قياس درجة الحرارة",
                    "خلط العينات"
                ],
                correct: 1,
                explanation: "المؤقت يحدد مدة التسخين المطلوبة للعينة وينبه عند انتهاء الوقت.",
                difficulty: "easy",
                category: "الوظائف"
            },
            {
                id: 10,
                question: "ما هو نوع الماء الموصى باستخدامه في الحمّام المائي؟",
                options: [
                    "ماء الصنبور",
                    "الماء المقطر",
                    "الماء المالح",
                    "المياه المعدنية"
                ],
                correct: 1,
                explanation: "الماء المقطر يمنع تكون الترسبات المعدنية التي تضر بالجهاز وتقلل كفاءته.",
                difficulty: "easy",
                category: "الصيانة"
            },
            {
                id: 11,
                question: "ما هي الميزة الرئيسية لاستخدام الحمّام المائي بدلاً من التسخين المباشر؟",
                options: [
                    "يسخن بشكل أسرع",
                    "يوفر تسخينًا موحدًا (متجانسًا)",
                    "يستهلك طاقة أقل",
                    "أسهل في الصيانة"
                ],
                correct: 1,
                explanation: "الحمام المائي يوفر توزيعاً متجانساً للحرارة حول العينة مما يمنع الاحتراق الموضعي.",
                difficulty: "medium",
                category: "المميزات"
            },
            {
                id: 12,
                question: "كيف يتم ضمان استقرار درجة الحرارة في الحمّام المائي؟",
                options: [
                    "باستخدام سخان عالي الطاقة",
                    "بالحفاظ على مستوى ثابت للماء",
                    "باستخدام حجرة معزولة",
                    "عن طريق معايرة المنظم الحراري بانتظام"
                ],
                correct: 2,
                explanation: "العزل الحراري للحجرة يساعد في الحفاظ على استقرار درجة الحرارة ومنع فقدان الحرارة.",
                difficulty: "hard",
                category: "الأداء"
            },
            {
                id: 13,
                question: "ما هي الميزة التي تميز الحمّام المائي الاهتزازي (shaking water bath) عن الحمّام المائي العادي؟",
                options: [
                    "القدرة على الحفاظ على درجة حرارة أعلى",
                    "القدرة على تدوير الماء",
                    "القدرة على تحريك العينات (رجّها)",
                    "القدرة على قياس الأس الهيدروجيني (pH)"
                ],
                correct: 2,
                explanation: "الاهتزاز يساعد في خلط وتحريك العينات أثناء التسخين مما يحسن التفاعلات الكيميائية والبيولوجية.",
                difficulty: "medium",
                category: "الأنواع"
            },
            {
                id: 14,
                question: "لماذا يُفضل الماء المقطر في الحمّام المائي؟",
                options: [
                    "لديه نقطة غليان أعلى",
                    "يقلل من تكون القشور/الترسبات",
                    "يسخن أسرع من ماء الصنبور",
                    "يبرد العينات بفعالية"
                ],
                correct: 1,
                explanation: "الماء المقطر يمنع تراكم الأملاح والمعادن التي تتسبب في تكون القشور وتقلل من كفاءة الجهاز.",
                difficulty: "easy",
                category: "الصيانة"
            },
            {
                id: 15,
                question: "ما هي ميزة الأمان المدرجة في الحمّامات المائية الحديثة؟",
                options: [
                    "الإيقاف التلقائي في حالة ارتفاع درجة الحرارة",
                    "مقياس الضغط العالي",
                    "مستشعر الأس الهيدروجيني (pH)",
                    "جهاز مراقبة التوصيل الكهربائي"
                ],
                correct: 0,
                explanation: "نظام الإيقاف التلقائي يمنع ارتفاع درجة الحرارة الخطير ويحمي الجهاز والعينات.",
                difficulty: "medium",
                category: "السلامة"
            }
        ];
    }
}

// إنشاء instance من مدير الاختبارات
const testManager = new TestManager();