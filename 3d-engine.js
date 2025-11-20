// js/3d-engine.js
// محرك ثلاثي الأبعاد للورشة التفاعلية

class ThreeDEngine {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.objects = new Map();
        this.selectedObject = null;
        this.isInitialized = false;
        this.animationId = null;
        
        // حالات الأجزاء
        this.partStates = new Map();
        this.originalPositions = new Map();
    }

    // تهيئة المحرك
    async init() {
        try {
            // التحقق من دعم WebGL
            if (!this.checkWebGLSupport()) {
                this.showFallbackView();
                return;
            }

            // إنشاء المشهد
            this.scene = new THREE.Scene();
            this.scene.background = new THREE.Color(0xf8fafc);
            this.scene.fog = new THREE.Fog(0xf8fafc, 10, 25);

            // إنشاء الكاميرا
            this.camera = new THREE.PerspectiveCamera(
                75, 
                this.container.clientWidth / this.container.clientHeight, 
                0.1, 
                1000
            );
            this.camera.position.set(8, 8, 8);
            this.camera.lookAt(0, 0, 0);

            // إنشاء العارض
            this.renderer = new THREE.WebGLRenderer({ 
                antialias: true,
                alpha: true,
                powerPreference: "high-performance"
            });
            this.renderer.setSize(
                this.container.clientWidth, 
                this.container.clientHeight
            );
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

            this.container.appendChild(this.renderer.domElement);

            // إضافة عناصر التحكم
            this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.05;
            this.controls.minDistance = 3;
            this.controls.maxDistance = 20;
            this.controls.enablePan = true;

            // إضاءة المشهد
            this.setupLighting();

            // إضافة البيئة
            this.setupEnvironment();

            // تحميل نموذج الحمام المائي
            await this.loadWaterBathModel();

            this.isInitialized = true;
            this.animate();

            // إضافة مستمعي الأحداث
            this.setupEventListeners();

            console.log('3D Engine initialized successfully');

        } catch (error) {
            console.error('Error initializing 3D engine:', error);
            this.showFallbackView();
        }
    }

    // التحقق من دعم WebGL
    checkWebGLSupport() {
        try {
            const canvas = document.createElement('canvas');
            return !!(window.WebGLRenderingContext && 
                (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
        } catch (e) {
            return false;
        }
    }

    // إعداد الإضاءة
    setupLighting() {
        // ضوء اتجاهي رئيسي
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
        directionalLight.position.set(10, 15, 10);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 50;
        directionalLight.shadow.camera.left = -20;
        directionalLight.shadow.camera.right = 20;
        directionalLight.shadow.camera.top = 20;
        directionalLight.shadow.camera.bottom = -20;
        this.scene.add(directionalLight);

        // ضوء محيط
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);

        // ضوء مساعد
        const fillLight = new THREE.DirectionalLight(0xffffff, 0.4);
        fillLight.position.set(-10, 5, -10);
        this.scene.add(fillLight);

        // ضوء خلفي
        const backLight = new THREE.DirectionalLight(0xffffff, 0.3);
        backLight.position.set(0, 5, -15);
        this.scene.add(backLight);
    }

    // إعداد البيئة
    setupEnvironment() {
        // الشبكة الأرضية
        const gridHelper = new THREE.GridHelper(20, 20, 0x000000, 0x000000);
        gridHelper.material.opacity = 0.1;
        gridHelper.material.transparent = true;
        gridHelper.position.y = -2;
        this.scene.add(gridHelper);

        // محاور الإحداثيات
        const axesHelper = new THREE.AxesHelper(5);
        this.scene.add(axesHelper);
    }

    // تحميل نموذج الحمام المائي
    async loadWaterBathModel() {
        // إنشاء نموذج أساسي (بدلاً من تحميل ملف .glb)
        this.createBasicWaterBath();
    }

    // إنشاء نموذج أساسي للحمام المائي
    createBasicWaterBath() {
        // الحوض الرئيسي
        const tankGeometry = new THREE.BoxGeometry(4, 2, 3);
        const tankMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x1e88e5,
            transparent: true,
            opacity: 0.8,
            shininess: 100
        });
        const tank = new THREE.Mesh(tankGeometry, tankMaterial);
        tank.position.y = 1;
        tank.castShadow = true;
        tank.receiveShadow = true;
        tank.userData = { 
            type: 'tank', 
            name: 'الحوض الرئيسي',
            description: 'الحوض المصنوع من الفولاذ المقاوم للصدأ - يحفظ الماء والعينات'
        };
        this.scene.add(tank);
        this.objects.set('tank', tank);
        this.originalPositions.set('tank', tank.position.clone());

        // الغطاء
        const lidGeometry = new THREE.BoxGeometry(4.1, 0.15, 3.1);
        const lidMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x666666,
            shininess: 50
        });
        const lid = new THREE.Mesh(lidGeometry, lidMaterial);
        lid.position.y = 2.075;
        lid.castShadow = true;
        lid.userData = { 
            type: 'lid', 
            name: 'الغطاء',
            description: 'غطاء عازل للحرارة - يمنع تبخر الماء ويحافظ على درجة الحرارة'
        };
        this.scene.add(lid);
        this.objects.set('lid', lid);
        this.originalPositions.set('lid', lid.position.clone());

        // لوحة التحكم
        const controlPanelGeometry = new THREE.BoxGeometry(1.5, 1, 0.1);
        const controlPanelMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x333333,
            shininess: 30
        });
        const controlPanel = new THREE.Mesh(controlPanelGeometry, controlPanelMaterial);
        controlPanel.position.set(0, 1.5, -1.55);
        controlPanel.castShadow = true;
        controlPanel.userData = { 
            type: 'controlPanel', 
            name: 'لوحة التحكم',
            description: 'تحتوي على المنظم الحراري وضوابط التشغيل والإعدادات'
        };
        this.scene.add(controlPanel);
        this.objects.set('controlPanel', controlPanel);
        this.originalPositions.set('controlPanel', controlPanel.position.clone());

        // السخان
        const heaterGeometry = new THREE.CylinderGeometry(0.15, 0.15, 1.2, 16);
        const heaterMaterial = new THREE.MeshPhongMaterial({ 
            color: 0xff6b35,
            emissive: 0xff4500,
            emissiveIntensity: 0.2
        });
        const heater = new THREE.Mesh(heaterGeometry, heaterMaterial);
        heater.position.set(-1.2, 0.6, 0);
        heater.castShadow = true;
        heater.userData = { 
            type: 'heater', 
            name: 'السخان',
            description: 'عنصر التسخين الكهربائي - مسؤول عن تسخين الماء إلى الدرجة المطلوبة'
        };
        this.scene.add(heater);
        this.objects.set('heater', heater);
        this.originalPositions.set('heater', heater.position.clone());

        // مقياس الحرارة
        const thermometerGeometry = new THREE.CylinderGeometry(0.06, 0.06, 0.8, 12);
        const thermometerMaterial = new THREE.MeshPhongMaterial({ 
            color: 0xff0000,
            shininess: 100
        });
        const thermometer = new THREE.Mesh(thermometerGeometry, thermometerMaterial);
        thermometer.position.set(1.2, 1.4, 0);
        thermometer.castShadow = true;
        thermometer.userData = { 
            type: 'thermometer', 
            name: 'مقياس الحرارة',
            description: 'يعرض درجة حرارة الماء الحالية - يمكن أن يكون مدمجاً أو منفصلاً'
        };
        this.scene.add(thermometer);
        this.objects.set('thermometer', thermometer);
        this.originalPositions.set('thermometer', thermometer.position.clone());

        // منظم الحرارة (الثرموستات)
        const thermostatGeometry = new THREE.BoxGeometry(0.3, 0.3, 0.3);
        const thermostatMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x4caf50,
            shininess: 80
        });
        const thermostat = new THREE.Mesh(thermostatGeometry, thermostatMaterial);
        thermostat.position.set(0.8, 1.5, -1.3);
        thermostat.castShadow = true;
        thermostat.userData = { 
            type: 'thermostat', 
            name: 'المنظم الحراري',
            description: 'يحافظ على درجة حرارة ثابتة - ينظم تشغيل وإيقاف السخان'
        };
        this.scene.add(thermostat);
        this.objects.set('thermostat', thermostat);
        this.originalPositions.set('thermostat', thermostat.position.clone());

        // إضافة تفاعل للأجزاء
        this.makeObjectsInteractive();
    }

    // جعل الأجزاء قابلة للتفاعل
    makeObjectsInteractive() {
        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();
        const hoveredObjects = new Set();

        // حدث تحريك الماوس
        this.renderer.domElement.addEventListener('mousemove', (event) => {
            const rect = this.renderer.domElement.getBoundingClientRect();
            mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(mouse, this.camera);
            const intersects = raycaster.intersectObjects(this.scene.children);

            // إزالة تأثير Hover من جميع الكائنات
            hoveredObjects.forEach(obj => {
                if (obj.userData.type && obj !== this.selectedObject) {
                    obj.material.emissive.setHex(0x000000);
                }
            });
            hoveredObjects.clear();

            // تطبيق تأثير Hover على الكائنات التي يتم التمرير فوقها
            if (intersects.length > 0) {
                const object = intersects[0].object;
                if (object.userData.type && object !== this.selectedObject) {
                    object.material.emissive.setHex(0x333333);
                    hoveredObjects.add(object);
                    this.renderer.domElement.style.cursor = 'pointer';
                } else {
                    this.renderer.domElement.style.cursor = 'default';
                }
            } else {
                this.renderer.domElement.style.cursor = 'default';
            }
        });

        // حدث النقر
        this.renderer.domElement.addEventListener('click', (event) => {
            const rect = this.renderer.domElement.getBoundingClientRect();
            mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(mouse, this.camera);
            const intersects = raycaster.intersectObjects(this.scene.children);

            if (intersects.length > 0) {
                const object = intersects[0].object;
                if (object.userData.type) {
                    this.selectObject(object);
                }
            } else {
                this.deselectObject();
            }
        });
    }

    // تحديد جزء
    selectObject(object) {
        this.deselectObject();
        
        this.selectedObject = object;
        
        // إضافة تأثير التحديد
        object.material.emissive.setHex(0x666666);
        
        // تأثير النبض
        this.animateSelection(object);
        
        // عرض معلومات الجزء
        this.showPartInfo(object.userData);
        
        // تأثير اهتزاز
        utils.vibrate([50]);
    }

    // إلغاء تحديد جزء
    deselectObject() {
        if (this.selectedObject) {
            this.selectedObject.material.emissive.setHex(0x000000);
            this.selectedObject.scale.set(1, 1, 1);
            this.selectedObject = null;
        }
        this.hidePartInfo();
    }

    // تأثير اختيار متحرك
    animateSelection(object) {
        const initialScale = 1;
        let scale = initialScale;
        let growing = true;
        
        const animate = () => {
            if (this.selectedObject !== object) return;
            
            if (growing) {
                scale += 0.02;
                if (scale >= initialScale * 1.1) growing = false;
            } else {
                scale -= 0.02;
                if (scale <= initialScale) growing = true;
            }
            
            object.scale.set(scale, scale, scale);
            
            requestAnimationFrame(animate);
        };
        
        animate();
    }

    // عرض معلومات الجزء
    showPartInfo(partData) {
        let infoDiv = document.getElementById('part-info');
        if (!infoDiv) {
            infoDiv = document.createElement('div');
            infoDiv.id = 'part-info';
            infoDiv.style.cssText = `
                position: absolute;
                top: 20px;
                left: 20px;
                background: rgba(255,255,255,0.95);
                padding: 20px;
                border-radius: 15px;
                border: 2px solid #1e88e5;
                max-width: 320px;
                z-index: 1000;
                box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                backdrop-filter: blur(10px);
                animation: slideIn 0.3s ease;
            `;
            this.container.appendChild(infoDiv);
        }

        const partDescriptions = {
            'tank': 'الحوض الرئيسي المصنوع من الفولاذ المقاوم للصدأ المعزول. يحفظ الماء والعينات ويوفر بيئة تسخين مستقرة.',
            'lid': 'الغطاء العازل للحرارة. يمنع تبخر الماء ويحافظ على درجة الحرارة، ويوفر كفاءة طاقة أفضل.',
            'controlPanel': 'لوحة التحكم الرئيسية. تحتوي على المنظم الحراري، مؤقت التشغيل، وضوابط درجة الحرارة.',
            'heater': 'عنصر التسخين الكهربائي. يقوم بتسخين الماء إلى الدرجة المطلوبة مع نظام أمان لمنع ارتفاع الحرارة.',
            'thermometer': 'مقياس الحرارة الرقمي. يعرض درجة الحرارة الحالية بدقة عالية ويمكن معايرته.',
            'thermostat': 'المنظم الحراري الذكي. يحافظ على درجة حرارة ثابتة وينظم تشغيل السخان تلقائياً.'
        };

        const partFunctions = {
            'tank': 'احتواء الماء والعينات',
            'lid': 'منع تبخر الماء والحفاظ على الحرارة',
            'controlPanel': 'التحكم في إعدادات التشغيل',
            'heater': 'تسخين الماء',
            'thermometer': 'قياس درجة الحرارة',
            'thermostat': 'تنظيم درجة الحرارة'
        };

        infoDiv.innerHTML = `
            <div style="margin-bottom: 15px;">
                <h3 style="margin: 0 0 8px 0; color: #1e88e5; font-size: 1.2rem;">${partData.name}</h3>
                <div style="font-size: 0.9rem; color: #666; margin-bottom: 10px;">${partFunctions[partData.type]}</div>
                <p style="margin: 0; color: #333; line-height: 1.5; font-size: 0.9rem;">${partDescriptions[partData.type]}</p>
            </div>
            <div style="display: flex; gap: 10px;">
                <button onclick="threeDEngine.disassemblePart('${partData.type}')" 
                        style="flex: 1; padding: 10px; background: #e53935; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                    <i class="fas fa-puzzle-piece"></i> تفكيك
                </button>
                <button onclick="threeDEngine.showPartDetails('${partData.type}')" 
                        style="flex: 1; padding: 10px; background: #1e88e5; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                    <i class="fas fa-info-circle"></i> تفاصيل
                </button>
            </div>
        `;

        // إضافة تأثيرات للأزرار
        setTimeout(() => {
            const buttons = infoDiv.querySelectorAll('button');
            buttons.forEach(btn => {
                btn.addEventListener('mouseenter', () => {
                    btn.style.transform = 'translateY(-2px)';
                    btn.style.boxShadow = '0 5px 15px rgba(0,0,0,0.2)';
                });
                btn.addEventListener('mouseleave', () => {
                    btn.style.transform = 'translateY(0)';
                    btn.style.boxShadow = 'none';
                });
            });
        }, 100);
    }

    // إخفاء معلومات الجزء
    hidePartInfo() {
        const infoDiv = document.getElementById('part-info');
        if (infoDiv) {
            infoDiv.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => {
                if (infoDiv.parentNode) {
                    infoDiv.parentNode.removeChild(infoDiv);
                }
            }, 300);
        }
    }

    // تفكيك جزء
    disassemblePart(partType) {
        const part = this.objects.get(partType);
        if (part && !this.partStates.get(partType)?.disassembled) {
            // تحريك الجزء بعيداً
            const targetPosition = this.getDisassemblyPosition(partType);
            
            // تأثير التحريك
            new TWEEN.Tween(part.position)
                .to(targetPosition, 800)
                .easing(TWEEN.Easing.Back.Out)
                .start();

            // تأثير الدوران
            new TWEEN.Tween(part.rotation)
                .to({ y: part.rotation.y + Math.PI / 4 }, 800)
                .easing(TWEEN.Easing.Cubic.Out)
                .start();

            // تحديث حالة الجزء
            this.partStates.set(partType, { disassembled: true, position: targetPosition });

            // إضافة إلى قائمة الأجزاء المفككة
            this.addToDisassembledList(part.userData);

            // تأثير صوتي
            this.playSoundEffect('disassemble');

            notify.success(`تم تفكيك ${part.userData.name}`, 'عملية ناجحة');
        }
    }

    // تجميع جزء
    assemblePart(partType) {
        const part = this.objects.get(partType);
        const originalPosition = this.originalPositions.get(partType);
        
        if (part && this.partStates.get(partType)?.disassembled) {
            // إرجاع الجزء إلى موضعه الأصلي
            new TWEEN.Tween(part.position)
                .to(originalPosition, 800)
                .easing(TWEEN.Easing.Back.Out)
                .start();

            // إعادة الدوران
            new TWEEN.Tween(part.rotation)
                .to({ x: 0, y: 0, z: 0 }, 800)
                .easing(TWEEN.Easing.Cubic.Out)
                .start();

            // تحديث حالة الجزء
            this.partStates.set(partType, { disassembled: false, position: originalPosition });

            // إزالة من قائمة الأجزاء المفككة
            this.removeFromDisassembledList(partType);

            // تأثير صوتي
            this.playSoundEffect('assemble');

            notify.success(`تم تجميع ${part.userData.name}`, 'عملية ناجحة');
        }
    }

    // الحصول على موضع التفكيك
    getDisassemblyPosition(partType) {
        const positions = {
            'lid': { x: 0, y: 4, z: 2 },
            'controlPanel': { x: -3, y: 1.5, z: -3 },
            'heater': { x: -4, y: 0.6, z: 2 },
            'thermometer': { x: 4, y: 1.4, z: 2 },
            'thermostat': { x: 3, y: 1.5, z: -2 }
        };
        return positions[partType] || { x: 0, y: 3, z: 0 };
    }

    // إضافة إلى قائمة الأجزاء المفككة
    addToDisassembledList(partData) {
        const partsList = document.getElementById('disassembled-parts');
        if (partsList) {
            const partElement = document.createElement('div');
            partElement.className = 'disassembled-part';
            partElement.innerHTML = `
                <div style="display: flex; align-items: center; gap: 10px; padding: 12px; background: #f8fafc; border-radius: 10px; border: 2px solid #e2e8f0;">
                    <div style="width: 40px; height: 40px; background: #1e88e5; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: white;">
                        <i class="fas fa-puzzle-piece"></i>
                    </div>
                    <div style="flex: 1;">
                        <div style="font-weight: 600; color: #1e293b;">${partData.name}</div>
                        <div style="font-size: 0.8rem; color: #64748b;">جاهز للتجميع</div>
                    </div>
                    <button onclick="threeDEngine.assemblePart('${partData.type}')" 
                            style="padding: 8px 12px; background: #43a047; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 0.8rem;">
                        تجميع
                    </button>
                </div>
            `;
            partsList.appendChild(partElement);
        }
    }

    // إزالة من قائمة الأجزاء المفككة
    removeFromDisassembledList(partType) {
        const partElement = document.querySelector(`.disassembled-part button[onclick="threeDEngine.assemblePart('${partType}')"]`);
        if (partElement) {
            partElement.closest('.disassembled-part').remove();
        }
    }

    // عرض تفاصيل الجزء
    showPartDetails(partType) {
        const part = this.objects.get(partType);
        if (part) {
            const detailModal = document.createElement('div');
            detailModal.className = 'part-detail-modal';
            detailModal.innerHTML = `
                <div class="modal-content">
                    <h3>${part.userData.name}</h3>
                    <p>${part.userData.description}</p>
                    <div class="part-specs">
                        <h4>المواصفات:</h4>
                        <ul>
                            <li>المادة: ${this.getPartMaterial(partType)}</li>
                            <li>الوظيفة: ${this.getPartFunction(partType)}</li>
                            <li>درجة الحرارة: ${this.getPartTemperature(partType)}</li>
                            <li>مستوى الأمان: ${this.getPartSafety(partType)}</li>
                        </ul>
                    </div>
                    <button onclick="this.closest('.part-detail-modal').remove()" class="close-btn">إغلاق</button>
                </div>
            `;
            document.body.appendChild(detailModal);
        }
    }

    // الحصول على مادة الجزء
    getPartMaterial(partType) {
        const materials = {
            'tank': 'فولاذ مقاوم للصدأ 304',
            'lid': 'بلاستيك مقاوم للحرارة',
            'controlPanel': 'بلاستيك ABS',
            'heater': 'سبيكة نيكل-كروم',
            'thermometer': 'زجاج وزئبق',
            'thermostat': 'دوائر إلكترونية'
        };
        return materials[partType] || 'غير معروف';
    }

    // الحصول على وظيفة الجزء
    getPartFunction(partType) {
        const functions = {
            'tank': 'احتواء وسيط التسخين',
            'lid': 'عزل حراري',
            'controlPanel': 'واجهة تحكم',
            'heater': 'توليد الحرارة',
            'thermometer': 'قياس درجة الحرارة',
            'thermostat': 'تنظيم الحرارة'
        };
        return functions[partType] || 'غير معروف';
    }

    // الحصول على درجة حرارة الجزء
    getPartTemperature(partType) {
        const temperatures = {
            'tank': '30°C - 100°C',
            'lid': '30°C - 80°C',
            'controlPanel': '20°C - 50°C',
            'heater': 'حتى 300°C',
            'thermometer': '0°C - 150°C',
            'thermostat': '-10°C - 110°C'
        };
        return temperatures[partType] || 'غير معروف';
    }

    // الحصول على مستوى أمان الجزء
    getPartSafety(partType) {
        const safetyLevels = {
            'tank': 'منخفض',
            'lid': 'منخفض',
            'controlPanel': 'متوسط',
            'heater': 'عالي',
            'thermometer': 'متوسط',
            'thermostat': 'عالي'
        };
        return safetyLevels[partType] || 'غير معروف';
    }

    // تشغيل تأثير صوتي
    playSoundEffect(type) {
        // في التطبيق الحقيقي، سيتم تشغيل ملفات صوتية
        const sounds = {
            'disassemble': () => utils.vibrate([100, 50, 100]),
            'assemble': () => utils.vibrate([50, 30, 50]),
            'select': () => utils.vibrate([30])
        };
        
        if (sounds[type]) {
            sounds[type]();
        }
    }

    // إعادة تعيين جميع الأجزاء
    resetAllParts() {
        this.objects.forEach((part, partType) => {
            if (this.partStates.get(partType)?.disassembled) {
                this.assemblePart(partType);
            }
        });
        
        // إخفاء معلومات الجزء
        this.deselectObject();
        
        notify.info('تم إعادة تعيين جميع الأجزاء', 'إعادة التعيين');
    }

    // دورة التصيير
    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        
        TWEEN.update();
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        window.addEventListener('resize', () => this.onWindowResize());
        
        // أحداث لوحة المفاتيح
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                this.deselectObject();
            } else if (event.key === 'r' || event.key === 'R') {
                this.resetAllParts();
            }
        });
    }

    // عند تغيير حجم النافذة
    onWindowResize() {
        if (this.camera && this.renderer) {
            this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        }
    }

    // عرض واجهة بديلة في حالة الخطأ
    showFallbackView() {
        this.container.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #666; background: #f8fafc; border-radius: 15px; height: 100%; display: flex; flex-direction: column; justify-content: center;">
                <i class="fas fa-exclamation-triangle" style="font-size: 4rem; margin-bottom: 20px; color: #ffb300;"></i>
                <h3 style="margin-bottom: 15px; color: #333;">عذراً، لا يمكن تحميل العرض ثلاثي الأبعاد</h3>
                <p style="margin-bottom: 25px; line-height: 1.6;">قد يكون هذا بسبب عدم دعم متصفحك للرسومات ثلاثية الأبعاد أو وجود مشكلة في تحميل المكتبات المطلوبة.</p>
                <div style="display: flex; gap: 10px; justify-content: center;">
                    <button onclick="switchToBasicMode()" style="padding: 12px 24px; background: #1e88e5; color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                        <i class="fas fa-desktop"></i> الوضع الأساسي
                    </button>
                    <button onclick="location.reload()" style="padding: 12px 24px; background: #f1f5f9; color: #333; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s ease;">
                        <i class="fas fa-redo"></i> إعادة تحميل
                    </button>
                </div>
            </div>
        `;
    }

    // تنظيف الموارد
    dispose() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        if (this.renderer) {
            this.renderer.dispose();
        }
        
        if (this.controls) {
            this.controls.dispose();
        }
        
        this.objects.clear();
        this.partStates.clear();
        this.originalPositions.clear();
    }
}

// إنشاء instance من المحرك
const threeDEngine = new ThreeDEngine('workshop-canvas');

// دالة للتبديل للوضع الأساسي
function switchToBasicMode() {
    document.getElementById('workshop-canvas').innerHTML = `
        <div style="text-align: center; padding: 40px; background: #f8fafc; border-radius: 15px; height: 100%; display: flex; flex-direction: column; justify-content: center;">
            <i class="fas fa-tools" style="font-size: 4rem; margin-bottom: 20px; color: #1e88e5;"></i>
            <h3 style="margin-bottom: 15px; color: #333;">الوضع التفاعلي الأساسي</h3>
            <p style="margin-bottom: 25px; line-height: 1.6;">استخدم الواجهة الأساسية للتدرب على تفكيك وتجميع الأجزاء</p>
            <div id="basic-workshop-interface">
                <!-- سيتم إضافة الواجهة الأساسية هنا -->
            </div>
        </div>
    `;
    initializeBasicWorkshop();
}

// تهيئة الورشة الأساسية
function initializeBasicWorkshop() {
    // تنفيذ الواجهة الأساسية للورشة
    const interfaceDiv = document.getElementById('basic-workshop-interface');
    
    interfaceDiv.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
            <div class="basic-part" data-part="lid">
                <i class="fas fa-square" style="font-size: 2rem; color: #666;"></i>
                <span>الغطاء</span>
            </div>
            <div class="basic-part" data-part="controlPanel">
                <i class="fas fa-sliders-h" style="font-size: 2rem; color: #333;"></i>
                <span>لوحة التحكم</span>
            </div>
            <div class="basic-part" data-part="heater">
                <i class="fas fa-fire" style="font-size: 2rem; color: #ff6b35;"></i>
                <span>السخان</span>
            </div>
            <div class="basic-part" data-part="thermometer">
                <i class="fas fa-thermometer-half" style="font-size: 2rem; color: #ff0000;"></i>
                <span>مقياس الحرارة</span>
            </div>
        </div>
        <div style="background: #e2e8f0; height: 200px; border-radius: 10px; display: flex; align-items: center; justify-content: center; margin-bottom: 20px; position: relative;">
            <div id="assembly-area" style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 10px; padding: 20px;">
                <div style="text-align: center; color: #64748b;">
                    <i class="fas fa-arrow-down" style="font-size: 2rem; margin-bottom: 10px;"></i>
                    <div>اسحب الأجزاء هنا للتجميع</div>
                </div>
            </div>
        </div>
        <div style="display: flex; gap: 10px;">
            <button onclick="resetBasicWorkshop()" style="flex: 1; padding: 12px; background: #f1f5f9; color: #333; border: none; border-radius: 8px; cursor: pointer;">
                إعادة التعيين
            </button>
            <button onclick="checkBasicAssembly()" style="flex: 1; padding: 12px; background: #1e88e5; color: white; border: none; border-radius: 8px; cursor: pointer;">
                التحقق من التجميع
            </button>
        </div>
    `;

    // إضافة تفاعل السحب والإفلات
    initializeBasicDragAndDrop();
}

// تفعيل السحب والإفلات في الوضع الأساسي
function initializeBasicDragAndDrop() {
    // سيتم تنفيذ منطق السحب والإفلات الأساسي
}

// إعادة تعيين الورشة الأساسية
function resetBasicWorkshop() {
    // سيتم تنفيذ منطق إعادة التعيين
}

// التحقق من التجميع في الوضع الأساسي
function checkBasicAssembly() {
    // سيتم تنفيذ منطق التحقق من التجميع
}