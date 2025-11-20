// js/progress.js
// نظام تتبع تقدم المستخدم

class ProgressManager {
    constructor() {
        this.userProgress = this.loadProgress();
    }

    // تحميل تقدم المستخدم
    loadProgress() {
        const user = authManager.getCurrentUser();
        if (!user) return null;

        const progress = utils.getStorage(`medbuild3d_progress_${user.id}`);
        return progress ? JSON.parse(JSON.stringify(progress)) : this.createNewProgress(user.id);
    }

    // إنشاء تقدم جديد
    createNewProgress(userId) {
        return {
            userId: userId,
            theory: {
                completedChapters: [],
                currentChapter: 1,
                quizScores: [],
                totalStudyTime: 0,
                lastActivity: null
            },
            practice: {
                completedDevices: [],
                currentDevice: 'water-bath',
                assemblyTimes: {},
                disassemblyTimes: {},
                totalPracticeTime: 0,
                bestTime: null,
                attempts: 0
            },
            tests: {
                completedTests: [],
                averageScore: 0,
                bestScore: 0,
                totalTestTime: 0,
                totalQuestions: 0,
                correctAnswers: 0
            },
            achievements: [],
            overallProgress: 0,
            lastActivity: new Date().toISOString(),
            totalPoints: 0,
            level: 1
        };
    }

    // تحديث تقدم النظرية
    updateTheoryProgress(chapterId, score = null, studyTime = 0) {
        if (!this.userProgress) return false;

        const theory = this.userProgress.theory;

        // إضافة الفصل المكتمل
        if (!theory.completedChapters.includes(chapterId)) {
            theory.completedChapters.push(chapterId);
        }

        // تحديث النقاط
        if (score !== null) {
            theory.quizScores.push({
                chapterId: chapterId,
                score: score,
                date: new Date().toISOString()
            });
        }

        // تحديث وقت الدراسة
        theory.totalStudyTime += studyTime;
        theory.lastActivity = new Date().toISOString();

        this.calculateOverallProgress();
        this.saveProgress();
        this.checkAchievements();

        return true;
    }

    // تحديث تقدم العملي
    updatePracticeProgress(deviceId, activity, timeTaken, success = true) {
        if (!this.userProgress) return false;

        const practice = this.userProgress.practice;

        if (activity === 'assembly' && success) {
            if (!practice.assemblyTimes[deviceId]) {
                practice.assemblyTimes[deviceId] = [];
            }
            practice.assemblyTimes[deviceId].push(timeTaken);

            // تحديث أفضل وقت
            const bestTime = Math.min(...practice.assemblyTimes[deviceId]);
            if (!practice.bestTime || timeTaken < practice.bestTime) {
                practice.bestTime = timeTaken;
            }

            // إضافة الجهاز للمكتمل
            if (!practice.completedDevices.includes(deviceId)) {
                practice.completedDevices.push(deviceId);
            }
        }

        if (activity === 'disassembly' && success) {
            if (!practice.disassemblyTimes[deviceId]) {
                practice.disassemblyTimes[deviceId] = [];
            }
            practice.disassemblyTimes[deviceId].push(timeTaken);
        }

        practice.totalPracticeTime += timeTaken;
        practice.attempts++;
        this.calculateOverallProgress();
        this.saveProgress();
        this.checkAchievements();

        return true;
    }

    // تحديث تقدم الاختبارات
    updateTestProgress(testId, score, timeTaken, totalQuestions, correctAnswers) {
        if (!this.userProgress) return false;

        const tests = this.userProgress.tests;

        tests.completedTests.push({
            testId: testId,
            score: score,
            timeTaken: timeTaken,
            totalQuestions: totalQuestions,
            correctAnswers: correctAnswers,
            date: new Date().toISOString()
        });

        // تحديث الإحصائيات
        tests.totalQuestions += totalQuestions;
        tests.correctAnswers += correctAnswers;
        tests.averageScore = this.calculateAverageScore();
        tests.bestScore = Math.max(tests.bestScore, score);
        tests.totalTestTime += timeTaken;

        this.calculateOverallProgress();
        this.saveProgress();
        this.checkAchievements();

        return true;
    }

    // حساب متوسط النقاط
    calculateAverageScore() {
        const tests = this.userProgress.tests.completedTests;
        if (tests.length === 0) return 0;

        const total = tests.reduce((sum, test) => sum + test.score, 0);
        return Math.round(total / tests.length);
    }

    // حساب التقدم العام
    calculateOverallProgress() {
        if (!this.userProgress) return 0;

        const theoryProgress = this.calculateTheoryProgress();
        const practiceProgress = this.calculatePracticeProgress();
        const testsProgress = this.calculateTestsProgress();

        // وزن النسب: النظرية 40%، العملي 35%، الاختبارات 25%
        const overall = (theoryProgress * 0.4) + (practiceProgress * 0.35) + (testsProgress * 0.25);
        this.userProgress.overallProgress = Math.round(overall);

        // حساب النقاط والمستوى
        this.calculatePointsAndLevel();

        return this.userProgress.overallProgress;
    }

    // حساب تقدم النظرية
    calculateTheoryProgress() {
        const theory = this.userProgress.theory;
        const totalChapters = 5; // إجمالي الفصول
        const completedChapters = theory.completedChapters.length;
        
        return (completedChapters / totalChapters) * 100;
    }

    // حساب تقدم العملي
    calculatePracticeProgress() {
        const practice = this.userProgress.practice;
        const totalDevices = 1; // حالياً جهاز واحد
        const completedDevices = practice.completedDevices.length;
        
        let progress = (completedDevices / totalDevices) * 100;
        
        // إضافة نقاط إضافية بناءً على عدد المحاولات والأوقات
        if (practice.attempts > 0) {
            progress += Math.min(20, practice.attempts * 2);
        }
        
        return Math.min(100, progress);
    }

    // حساب تقدم الاختبارات
    calculateTestsProgress() {
        const tests = this.userProgress.tests;
        if (tests.completedTests.length === 0) return 0;
        
        let progress = (tests.averageScore / 100) * 100;
        
        // نقاط إضافية للإتقان
        if (tests.bestScore >= 90) {
            progress += 10;
        }
        
        return Math.min(100, progress);
    }

    // حساب النقاط والمستوى
    calculatePointsAndLevel() {
        if (!this.userProgress) return;

        let points = 0;

        // نقاط النظرية
        points += this.userProgress.theory.completedChapters.length * 100;
        points += this.userProgress.theory.quizScores.reduce((sum, quiz) => sum + quiz.score, 0) * 0.5;

        // نقاط العملي
        points += this.userProgress.practice.completedDevices.length * 200;
        if (this.userProgress.practice.bestTime) {
            points += Math.max(0, 300 - this.userProgress.practice.bestTime);
        }

        // نقاط الاختبارات
        points += this.userProgress.tests.completedTests.length * 150;
        points += this.userProgress.tests.bestScore * 2;

        // نقاط الإنجازات
        points += this.userProgress.achievements.length * 500;

        this.userProgress.totalPoints = Math.round(points);
        this.userProgress.level = Math.floor(points / 1000) + 1;
    }

    // الحصول على إحصائيات المستخدم
    getUserStats() {
        if (!this.userProgress) return null;

        return {
            overallProgress: this.userProgress.overallProgress,
            level: this.userProgress.level,
            totalPoints: this.userProgress.totalPoints,
            theoryProgress: {
                completed: this.userProgress.theory.completedChapters.length,
                total: 5,
                averageScore: this.calculateTheoryAverage(),
                totalTime: this.userProgress.theory.totalStudyTime,
                lastActivity: this.userProgress.theory.lastActivity
            },
            practiceProgress: {
                completed: this.userProgress.practice.completedDevices.length,
                total: 1,
                bestTime: this.userProgress.practice.bestTime,
                totalTime: this.userProgress.practice.totalPracticeTime,
                attempts: this.userProgress.practice.attempts
            },
            testsProgress: {
                completed: this.userProgress.tests.completedTests.length,
                averageScore: this.userProgress.tests.averageScore,
                bestScore: this.userProgress.tests.bestScore,
                totalTime: this.userProgress.tests.totalTestTime,
                accuracy: this.userProgress.tests.totalQuestions > 0 ? 
                    Math.round((this.userProgress.tests.correctAnswers / this.userProgress.tests.totalQuestions) * 100) : 0
            },
            achievements: {
                unlocked: this.userProgress.achievements.length,
                total: 8
            },
            lastActivity: this.userProgress.lastActivity
        };
    }

    // حساب متوسط النظرية
    calculateTheoryAverage() {
        const scores = this.userProgress.theory.quizScores;
        if (scores.length === 0) return 0;

        const total = scores.reduce((sum, quiz) => sum + quiz.score, 0);
        return Math.round(total / scores.length);
    }

    // التحقق من الإنجازات
    checkAchievements() {
        const stats = this.getUserStats();
        if (!stats) return;

        const achievements = [];
        const unlockedAchievements = this.userProgress.achievements;

        // إنجاز إكمال النظرية
        if (stats.theoryProgress.completed >= stats.theoryProgress.total && !unlockedAchievements.includes('theory_master')) {
            achievements.push('theory_master');
        }

        // إنجاز التجميع السريع
        if (stats.practiceProgress.bestTime && stats.practiceProgress.bestTime < 600 && !unlockedAchievements.includes('speed_assembler')) {
            achievements.push('speed_assembler');
        }

        // إنجاز الاختبار الممتاز
        if (stats.testsProgress.bestScore >= 90 && !unlockedAchievements.includes('test_expert')) {
            achievements.push('test_expert');
        }

        // إنجاز التقدم العام
        if (stats.overallProgress >= 100 && !unlockedAchievements.includes('course_complete')) {
            achievements.push('course_complete');
        }

        // إنجاز المثابرة
        if (stats.practiceProgress.attempts >= 5 && !unlockedAchievements.includes('persistent_learner')) {
            achievements.push('persistent_learner');
        }

        // إنجاز الدقة
        if (stats.testsProgress.accuracy >= 95 && stats.testsProgress.completed >= 3 && !unlockedAchievements.includes('accuracy_master')) {
            achievements.push('accuracy_master');
        }

        // إنجاز المستوى
        if (stats.level >= 5 && !unlockedAchievements.includes('level_5')) {
            achievements.push('level_5');
        }

        // إنجاز الوقت
        if (stats.theoryProgress.totalTime + stats.practiceProgress.totalTime + stats.testsProgress.totalTime >= 3600 && 
            !unlockedAchievements.includes('time_investor')) {
            achievements.push('time_investor');
        }

        // إضافة الإنجازات الجديدة
        achievements.forEach(achievement => {
            if (!unlockedAchievements.includes(achievement)) {
                this.unlockAchievement(achievement);
            }
        });
    }

    // فتح إنجاز جديد
    unlockAchievement(achievementId) {
        this.userProgress.achievements.push(achievementId);
        this.saveProgress();

        const achievement = this.getAchievementInfo(achievementId);
        if (achievement) {
            notify.showAchievement(achievement.title, achievement.description);
        }
    }

    // معلومات الإنجازات
    getAchievementInfo(achievementId) {
        const achievements = {
            'theory_master': {
                title: 'سيد النظرية',
                description: 'أكملت جميع الفصول النظرية بنجاح!',
                icon: '📚',
                points: 500
            },
            'speed_assembler': {
                title: 'المجمع السريع',
                description: 'قمت بتجميع الجهاز في أقل من 10 دقائق!',
                icon: '⚡',
                points: 300
            },
            'test_expert': {
                title: 'خبير الاختبارات', 
                description: 'حصلت على 90% أو أكثر في أحد الاختبارات!',
                icon: '🏆',
                points: 400
            },
            'course_complete': {
                title: 'إكمال الدورة',
                description: 'أكملت الدورة التدريبية بنجاح!',
                icon: '🎓',
                points: 1000
            },
            'persistent_learner': {
                title: 'المتعلم المثابر',
                description: 'أكملت 5 محاولات عملية على الأقل!',
                icon: '💪',
                points: 200
            },
            'accuracy_master': {
                title: 'سيد الدقة',
                description: 'حققت دقة 95% في الاختبارات!',
                icon: '🎯',
                points: 350
            },
            'level_5': {
                title: 'المستوى الخامس',
                description: 'وصلت إلى المستوى الخامس!',
                icon: '⭐',
                points: 250
            },
            'time_investor': {
                title: 'مستثمر الوقت',
                description: 'قضيت ساعة على الأقل في التعلم!',
                icon: '⏰',
                points: 150
            }
        };

        return achievements[achievementId];
    }

    // الحصول على تقدم محدد
    getProgress() {
        return this.userProgress ? JSON.parse(JSON.stringify(this.userProgress)) : null;
    }

    // حفظ التقدم
    saveProgress() {
        if (!this.userProgress) return;

        this.userProgress.lastActivity = new Date().toISOString();
        const user = authManager.getCurrentUser();
        if (user) {
            utils.setStorage(`medbuild3d_progress_${user.id}`, this.userProgress);
        }
    }

    // تصدير التقدم
    exportProgress() {
        if (!this.userProgress) return null;

        return {
            progress: JSON.parse(JSON.stringify(this.userProgress)),
            stats: this.getUserStats(),
            exportDate: new Date().toISOString(),
            version: AppConfig.VERSION
        };
    }

    // استيراد التقدم
    importProgress(progressData) {
        if (progressData && progressData.progress) {
            this.userProgress = progressData.progress;
            this.saveProgress();
            return true;
        }
        return false;
    }

    // إعادة تعيين التقدم
    resetProgress() {
        const user = authManager.getCurrentUser();
        if (user) {
            this.userProgress = this.createNewProgress(user.id);
            this.saveProgress();
            return true;
        }
        return false;
    }

    // الحصول على رتبة المستخدم
    getUserRank() {
        if (!this.userProgress) return 'مبتدئ';

        const level = this.userProgress.level;
        const progress = this.userProgress.overallProgress;

        if (level >= 10 && progress >= 90) return 'خبير';
        if (level >= 7 && progress >= 75) return 'متقدم';
        if (level >= 5 && progress >= 60) return 'متوسط';
        if (level >= 3 && progress >= 40) return 'مبتدئ متقدم';
        return 'مبتدئ';
    }

    // تحديث النشاط
    updateActivity(section) {
        if (!this.userProgress) return;

        this.userProgress.lastActivity = new Date().toISOString();
        this.saveProgress();
    }
}

// إنشاء instance من مدير التقدم
const progressManager = new ProgressManager();