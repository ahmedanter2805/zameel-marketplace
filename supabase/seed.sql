-- Zameel | زميل — Production Seed Data
-- Run after migrations 0001, 0002, and 0003.

-- 1. Universities & Faculties
INSERT INTO public.universities (id, slug, name_en, name_ar, city_en, city_ar) VALUES
  ('10000000-0000-0000-0000-000000000001', 'innovation-university', 'Innovation University (IU)', 'جامعة الابتكار', 'New Cairo', 'القاهرة الجديدة'),
  ('10000000-0000-0000-0000-000000000002', 'cairo-university', 'Cairo University', 'جامعة القاهرة', 'Giza', 'الجيزة'),
  ('10000000-0000-0000-0000-000000000003', 'ain-shams-university', 'Ain Shams University', 'جامعة عين شمس', 'Cairo', 'القاهرة'),
  ('10000000-0000-0000-0000-000000000004', 'alexandria-university', 'Alexandria University', 'جامعة الإسكندرية', 'Alexandria', 'الإسكندرية'),
  ('10000000-0000-0000-0000-000000000005', 'guc', 'German University in Cairo (GUC)', 'الجامعة الألمانية بالقاهرة', 'New Cairo', 'القاهرة الجديدة'),
  ('10000000-0000-0000-0000-000000000006', 'nile-university', 'Nile University', 'جامعة النيل', 'Sheikh Zayed', 'الشيخ زايد')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.faculties (university_id, name_en, name_ar) VALUES
  ('10000000-0000-0000-0000-000000000001', 'Faculty of Business Administration & Economics (BAE-IU)', 'كلية إدارة الأعمال والاقتصاد'),
  ('10000000-0000-0000-0000-000000000001', 'Faculty of Engineering & Technology', 'كلية الهندسة والتكنولوجيا'),
  ('10000000-0000-0000-0000-000000000002', 'Faculty of Engineering', 'كلية الهندسة'),
  ('10000000-0000-0000-0000-000000000002', 'Faculty of Computers & Artificial Intelligence', 'كلية الحاسبات والذكاء الاصطناعي'),
  ('10000000-0000-0000-0000-000000000003', 'Faculty of Engineering', 'كلية الهندسة'),
  ('10000000-0000-0000-0000-000000000004', 'Faculty of Science', 'كلية العلوم'),
  ('10000000-0000-0000-0000-000000000005', 'Media Engineering & Technology', 'هندسة وتكنولوجيا الإعلام'),
  ('10000000-0000-0000-0000-000000000006', 'School of Engineering & Applied Sciences', 'كلية الهندسة والعلوم التطبيقية');

-- 2. Categories (16 Shop Categories + Subcategories + 8 Rental Categories)
INSERT INTO public.categories (id, parent_id, scope, slug, name_en, name_ar, description_en, description_ar, image_url, sort_order) VALUES
  ('20000000-0000-0000-0000-000000000001', NULL, 'shop', 'electronic-components', 'Electronic Components', 'المكونات الإلكترونية', 'Resistors, capacitors, ICs, diodes, transistors, and breadboards.', 'مقاومات ومكثفات ودوائر متكاملة وترانزستورات.', 'https://upload.wikimedia.org/wikipedia/commons/a/ac/Resistor.JPG', 1),
  ('20000000-0000-0000-0000-000000000002', NULL, 'shop', 'arduino-development-boards', 'Arduino & Development Boards', 'لوحات أردوينو والتطوير', 'Arduino UNO, Mega, Nano, ESP32, STM32, and Raspberry Pi.', 'لوحات أردوينو وESP32 ورازبيري باي.', 'https://upload.wikimedia.org/wikipedia/commons/3/38/Arduino_Uno_-_R3.jpg', 2),
  ('20000000-0000-0000-0000-000000000003', NULL, 'shop', 'sensors-modules', 'Sensors & Modules', 'الحساسات والموديولات', 'Ultrasonic, IMU, gas, temperature, wireless, and relay modules.', 'حساسات مسافة وحركة وغاز وحرارة وبلوتوث.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/HC_SR04_Ultrasonic_Module.jpg/960px-HC_SR04_Ultrasonic_Module.jpg', 3),
  ('20000000-0000-0000-0000-000000000004', NULL, 'both', 'robotics', 'Robotics', 'الروبوتات', 'Chassis kits, robotic arms, Omni wheels, LiDAR, and controllers.', 'هياكل روبوتات وأذرع آلية وعجلات وتروس.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Obstacle_avoidance_robot_car.jpg/960px-Obstacle_avoidance_robot_car.jpg', 4),
  ('20000000-0000-0000-0000-000000000005', NULL, 'shop', 'motors-drivers', 'Motors & Drivers', 'المحركات والدرايفرات', 'DC geared motors, servos, NEMA steppers, and H-bridge drivers.', 'محركات تيار مستمر وسيرفو وستيبر ودرايفرات.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/28BYJ-48_unipolar_stepper_motor_with_ULN2003_driver.jpg/960px-28BYJ-48_unipolar_stepper_motor_with_ULN2003_driver.jpg', 5),
  ('20000000-0000-0000-0000-000000000006', NULL, 'shop', 'batteries-power-supplies', 'Batteries & Power Supplies', 'البطاريات ومصادر الطاقة', 'LiPo packs, 18650 cells, BMS boards, DC-DC buck/boost converters.', 'بطاريات ليثيوم وشواحن ومحولات جهد.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/18650%2C_AA%2C_and_AAA_battery_with_penny.jpg/960px-18650%2C_AA%2C_and_AAA_battery_with_penny.jpg', 6),
  ('20000000-0000-0000-0000-000000000007', NULL, 'shop', 'wires-connectors', 'Wires & Connectors', 'الأسلاك والموصلات', 'Jumper wires, JST, XT60, banana plugs, and heat shrink tubing.', 'أسلاك توصيل وموصلات وشرنك حراري.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Breadboard_with_circuit.jpg/960px-Breadboard_with_circuit.jpg', 7),
  ('20000000-0000-0000-0000-000000000008', NULL, 'both', 'tools-measuring-instruments', 'Tools & Measuring Instruments', 'الأدوات وأجهزة القياس', 'Multimeters, oscilloscopes, calipers, logic analyzers, and hand tools.', 'أفوميتر وأوسيلوسكوب وبوكليز وأدوات قياس.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/2017_Cyfrowy_miernik_uniwersalny.jpg/960px-2017_Cyfrowy_miernik_uniwersalny.jpg', 8),
  ('20000000-0000-0000-0000-000000000009', NULL, 'both', 'soldering-equipment', 'Soldering Equipment', 'معدات اللحام', 'Soldering irons, hot air stations, lead-free solder, flux, and mats.', 'مكواة لحام ومحطات هواء ساخن وقصدير وفلاكس.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Accta_301_Soldering_Station.png/960px-Accta_301_Soldering_Station.png', 9),
  ('20000000-0000-0000-0000-000000000010', NULL, 'both', '3d-printing-materials', '3D Printing Materials', 'خامات ومعدات الطباعة ثلاثية الأبعاد', 'PLA+, PETG, ABS filaments, nozzles, build plates, and 3D printers.', 'خيوط طباعة PLA وPETG وفوهات وطابعات ثلاثية الأبعاد.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/1_kg_petg_filament_in_packaging.jpg/960px-1_kg_petg_filament_in_packaging.jpg', 10),
  ('20000000-0000-0000-0000-000000000011', NULL, 'shop', 'cnc-mechanical-parts', 'CNC & Mechanical Parts', 'قطع الـ CNC والميكانيكا', 'Aluminum extrusions, linear rails, couplings, GT2 belts, and bearings.', 'بروفيلات ألومنيوم ورولمان بلي وسيور وجلب.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/DMS_CNC_router_at_SITU_Fabrication_%2812480%29.jpg/960px-DMS_CNC_router_at_SITU_Fabrication_%2812480%29.jpg', 11),
  ('20000000-0000-0000-0000-000000000012', NULL, 'both', 'engineering-project-supplies', 'Engineering Project Supplies', 'مستلزمات مشاريع الهندسة', 'Project enclosures, DIN rails, switches, and graduation project bundles.', 'علب مشاريع ومفاتيح وحزم مشاريع التخرج.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Arduino_UNO_compatible_board%2C_CNC_shield_stepper_motor_controller%2C_and_a_NEMA_17_stepper_motor.jpg/960px-Arduino_UNO_compatible_board%2C_CNC_shield_stepper_motor_controller%2C_and_a_NEMA_17_stepper_motor.jpg', 12),
  ('20000000-0000-0000-0000-000000000013', NULL, 'both', 'experiment-tools', 'Experiment & Lab Tools', 'أدوات التجارب والمعمل', 'Bench power supplies, function generators, and lab glassware kits.', 'أجهزة تغذية معملية ومولدات إشارة وأدوات تجارب.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Bench_power_supply.jpg/960px-Bench_power_supply.jpg', 13),
  ('20000000-0000-0000-0000-000000000014', NULL, 'shop', 'prototyping-materials', 'Prototyping Materials', 'خامات النماذج الأولية', 'Breadboards, perfboards, copper clad boards, and PCB etching kits.', 'بريدبورد ولوحات مثقبة وخامات تصنيع الدوائر.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/Breadboard_in_electronics.jpg/960px-Breadboard_in_electronics.jpg', 14),
  ('20000000-0000-0000-0000-000000000015', NULL, 'shop', 'models-building-materials', 'Models & Building Materials', 'خامات الماكيت والمجسمات', 'Acrylic sheets, foam board, balsa wood, architectural scale tools.', 'ألواح أكريليك وفوم وخشب بالسا وأدوات ماكيت.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Laser_cutter_at_work_%288504235333%29.jpg/960px-Laser_cutter_at_work_%288504235333%29.jpg', 15),
  ('20000000-0000-0000-0000-000000000016', NULL, 'shop', 'other-project-supplies', 'Other Project Supplies', 'مستلزمات مشاريع أخرى', 'Magnets, adhesives, safety goggles, cable ties, and organizers.', 'مغناطيس ونظارات حماية ومنظمات قطع.', 'https://upload.wikimedia.org/wikipedia/commons/a/a2/Electronics_Laboratory.jpg', 16),
  -- Rental-focused categories
  ('20000000-0000-0000-0000-000000000017', NULL, 'rental', 'photography-equipment', 'Photography & Media Equipment', 'معدات التصوير والميديا', 'DSLR cameras, tripods, studio lighting, and wireless microphones.', 'كاميرات وحوامل وإضاءة استوديو وميكروفونات.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/2018_04_EOS_M50_IMG_4611b.jpg/960px-2018_04_EOS_M50_IMG_4611b.jpg', 17),
  ('20000000-0000-0000-0000-000000000018', NULL, 'rental', 'workshop-tools', 'Workshop & Power Tools', 'أدوات الورشة والمعدات الكهربائية', 'Cordless drills, Dremel rotary tools, heat guns, and laser levels.', 'شنيور ودريميل ومسدس هواء ساخن وميزان ليزر.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Bosch_GBH2-26_professional_Rotary_Hammer_Drill_PICT4578.jpg/960px-Bosch_GBH2-26_professional_Rotary_Hammer_Drill_PICT4578.jpg', 18),
  -- Subcategories examples
  ('20000000-0000-0000-0000-000000000101', '20000000-0000-0000-0000-000000000002', 'shop', 'arduino-boards', 'Arduino Boards', 'لوحات أردوينو', 'Official and compatible Arduino boards.', 'لوحات أردوينو الأصلية والمتوافقة.', 'https://upload.wikimedia.org/wikipedia/commons/3/38/Arduino_Uno_-_R3.jpg', 1),
  ('20000000-0000-0000-0000-000000000102', '20000000-0000-0000-0000-000000000002', 'shop', 'wifi-iot-boards', 'Wi-Fi & IoT Boards', 'لوحات الواي فاي وإنترنت الأشياء', 'ESP32, ESP8266, and Pico W.', 'لوحات ESP32 وESP8266 وإنترنت الأشياء.', 'https://upload.wikimedia.org/wikipedia/commons/3/38/Arduino_Uno_-_R3.jpg', 2),
  ('20000000-0000-0000-0000-000000000103', '20000000-0000-0000-0000-000000000003', 'shop', 'environmental-sensors', 'Environmental Sensors', 'حساسات البيئة', 'Temperature, humidity, gas, and soil moisture.', 'حساسات الحرارة والرطوبة والغاز.', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/HC_SR04_Ultrasonic_Module.jpg/960px-HC_SR04_Ultrasonic_Module.jpg', 1)
ON CONFLICT (slug) DO NOTHING;

-- 3. Brands
INSERT INTO public.brands (id, slug, name_en, name_ar) VALUES
  ('30000000-0000-0000-0000-000000000001', 'arduino', 'Arduino', 'أردوينو'),
  ('30000000-0000-0000-0000-000000000002', 'espressif', 'Espressif', 'إسبريسيف'),
  ('30000000-0000-0000-0000-000000000003', 'raspberry-pi', 'Raspberry Pi', 'رازبيري باي'),
  ('30000000-0000-0000-0000-000000000004', 'uni-t', 'UNI-T', 'يوني تي'),
  ('30000000-0000-0000-0000-000000000005', 'esun', 'eSUN', 'إي صن'),
  ('30000000-0000-0000-0000-000000000006', 'hakko', 'Hakko', 'هاكو'),
  ('30000000-0000-0000-0000-000000000007', 'creality', 'Creality', 'كرياليتي'),
  ('30000000-0000-0000-0000-000000000008', 'zameel-lab', 'Zameel Lab', 'مختبر زميل')
ON CONFLICT (slug) DO NOTHING;

-- 4. Store Products (Prices in integer piasters: 100 piasters = 1 EGP)
INSERT INTO public.products (
  id, category_id, brand_id, sku, slug, name_en, name_ar,
  short_desc_en, short_desc_ar, description_en, description_ar,
  price_piasters, compare_at_piasters, specs, features_en, features_ar,
  delivery_info_en, delivery_info_ar, is_featured, rating_avg, rating_count, sales_count
) VALUES
  (
    '40000000-0000-0000-0000-000000000001',
    '20000000-0000-0000-0000-000000000101',
    '30000000-0000-0000-0000-000000000001',
    'ZML-ARD-UNO-R3',
    'arduino-uno-r3-usb-cable',
    'Arduino UNO R3 (ATmega328P) + USB Cable',
    'لوحة أردوينو أونو R3 مع كابل USB',
    'Classic ATmega328P microcontroller board for university labs and robotics.',
    'لوحة التحكم الأشهر لمشاريع الجامعات والروبوتات بمعالج ATmega328P.',
    'Reliable Arduino UNO R3 compatible board featuring 14 digital I/O pins, 6 analog inputs, 16 MHz crystal oscillator, and included USB-B data cable.',
    'لوحة أردوينو أونو R3 مزودة بـ 14 منفذ رقمي و6 مداخل تناظرية وكريستالة 16 ميجاهرتز مع كابل USB مرفق.',
    34500, 41000,
    '{"voltage":"5V (Input 7-12V)","current":"40mA per I/O pin","dimensions":"68.6 × 53.4 mm","material":"FR-4 PCB","compatibility":"Arduino IDE, PlatformIO","model_number":"A000066-COMP"}'::JSONB,
    ARRAY['14 Digital I/O Pins (6 PWM)', '6 Analog Inputs', 'Includes 30cm USB Cable', 'Pre-loaded Optiboot Bootloader'],
    ARRAY['14 منفذ إدخال/إخراج رقمي', '6 مداخل تناظرية', 'كابل USB مرفق', 'جاهزة للبرمجة مباشرة'],
    'Same-day campus pickup or 24-48h Cairo/Giza delivery.',
    'استلام في نفس اليوم من الحرم الجامعي أو توصيل خلال 24-48 ساعة.',
    TRUE, 4.90, 28, 145
  ),
  (
    '40000000-0000-0000-0000-000000000002',
    '20000000-0000-0000-0000-000000000102',
    '30000000-0000-0000-0000-000000000002',
    'ZML-ESP32-WROOM',
    'esp32-devkit-v1-wifi-ble',
    'ESP32 DevKit V1 Wi-Fi + Bluetooth Dual-Core',
    'لوحة ESP32 DevKit V1 واي فاي وبلوتوث',
    'Dual-core 240MHz IoT microcontroller with built-in Wi-Fi and BLE.',
    'متحكم إنترنت الأشياء ثنائي النواة بتردد 240 ميجاهرتز مع واي فاي وبلوتوث.',
    'Ideal for smart campus, telemetry, and IoT graduation projects. Features CP2102 USB-UART bridge and 30 GPIO pins.',
    'مثالية لمشاريع إنترنت الأشياء والتحكم عن بعد، تدعم الواي فاي والبلوتوث ومنخفضة الاستهلاك للطاقة.',
    27500, 32000,
    '{"voltage":"3.3V Logic (5V Micro-USB)","current":"240mA Peak Wi-Fi TX","dimensions":"51.5 × 28.3 mm","material":"FR-4 PCB","compatibility":"Arduino IDE, ESP-IDF, MicroPython","model_number":"ESP-WROOM-32"}'::JSONB,
    ARRAY['240MHz Dual-Core Tensilica LX6', '802.11 b/g/n Wi-Fi & BLE 4.2', 'Ultra-low deep sleep current'],
    ARRAY['معالج ثنائي النواة 240 ميجاهرتز', 'واي فاي وبلوتوث مدمج', 'دعم MicroPython وArduino IDE'],
    'Campus pickup available; 24-48h nationwide shipping.',
    'متاح الاستلام الجامعي أو الشحن لجميع المحافظات.',
    TRUE, 4.85, 34, 210
  ),
  (
    '40000000-0000-0000-0000-000000000003',
    '20000000-0000-0000-0000-000000000003',
    '30000000-0000-0000-0000-000000000008',
    'ZML-SNS-HCSR04',
    'hc-sr04-ultrasonic-distance-sensor',
    'HC-SR04 Ultrasonic Distance Sensor',
    'حساس قياس المسافة بالموجات فوق الصوتية HC-SR04',
    'Non-contact 2cm–400cm ultrasonic ranging module for robotics.',
    'حساس مسافة دقيق من 2 سم إلى 4 متر لمشاريع الروبوتات وتجنب العوائق.',
    'Accurate acoustic ranging sensor with 3mm resolution, ideal for obstacle-avoidance robots, smart parking, and tank level systems.',
    'حساس قياس مسافة بدقة 3 ملم مناسب للروبوتات وأنظمة الركن الذكي وقياس المستويات.',
    5500, NULL,
    '{"voltage":"5V DC","current":"15mA","dimensions":"45 × 20 × 15 mm","material":"PCB + Aluminum Transducers","compatibility":"Arduino, ESP32, Raspberry Pi","model_number":"HC-SR04"}'::JSONB,
    ARRAY['Range: 2cm to 400cm', '15-degree measuring angle', 'TTL Trigger/Echo interface'],
    ARRAY['مدى قياس من 2 إلى 400 سم', 'زاوية قياس 15 درجة', 'توصيل سهل بـ 4 أطراف'],
    'In stock for immediate dispatch.',
    'متوفر للشحن الفوري.',
    TRUE, 4.75, 19, 320
  ),
  (
    '40000000-0000-0000-0000-000000000004',
    '20000000-0000-0000-0000-000000000005',
    '30000000-0000-0000-0000-000000000008',
    'ZML-MTR-L298N',
    'l298n-dual-h-bridge-motor-driver',
    'L298N Dual H-Bridge Motor Driver Module',
    'درايفر محركات مزدوج L298N H-Bridge',
    'Controls speed and direction of 2 DC motors or 1 stepper motor.',
    'وحدة تحكم في سرعة واتجاه محركين تيار مستمر أو محرك ستيبر واحد.',
    'Heavy-duty L298N motor driver with onboard 5V regulator, heatsink, and screw terminals for robotics drivetrains.',
    'درايفر L298N مزود بمشتت حراري ومنظم جهد 5 فولت مدمج لقيادة محركات الروبوتات.',
    11500, 14000,
    '{"voltage":"5V–35V Motor Supply","current":"2A per channel (3A peak)","dimensions":"43 × 43 × 27 mm","material":"PCB + Aluminum Heatsink","compatibility":"5V / 3.3V Logic","model_number":"L298N-MOD"}'::JSONB,
    ARRAY['Dual full H-bridge channels', 'Built-in 78M05 5V regulator', 'Large aluminum heatsink'],
    ARRAY['قناتان مستقلتان للتحكم في المحركات', 'منظم جهد 5 فولت مدمج', 'مشتت حراري لتحمل التيار العالي'],
    'In stock — ships within 24h.',
    'متوفر — يشحن خلال 24 ساعة.',
    TRUE, 4.80, 22, 180
  ),
  (
    '40000000-0000-0000-0000-000000000005',
    '20000000-0000-0000-0000-000000000008',
    '30000000-0000-0000-0000-000000000004',
    'ZML-TLS-UT33D',
    'uni-t-ut33d-plus-digital-multimeter',
    'UNI-T UT33D+ Palm Digital Multimeter',
    'جهاز قياس أفوميتر رقمي UNI-T UT33D+',
    'Compact True-RMS palm multimeter with NCV non-contact voltage detection.',
    'أفوميتر رقمي مدمج مع كاشف جهد لا تلامسي وشاشة بإضاءة خلفية.',
    'Essential student bench multimeter measuring AC/DC voltage, DC current, resistance, continuity buzzer, and NCV safety alerts.',
    'جهاز أفوميتر أساسي لطلاب الهندسة لقياس الجهد والتيار والمقاومة وفحص التوصيل مع جرس إنذار.',
    69000, 78000,
    '{"voltage":"Up to 600V AC/DC","current":"Up to 10A DC","dimensions":"134 × 77 × 47 mm","material":"ABS + Protective Holster","compatibility":"CAT II 600V","model_number":"UT33D+"}'::JSONB,
    ARRAY['Non-Contact Voltage (NCV) test', 'Backlit LCD & Data Hold', '2m Drop-proof ergonomic holster'],
    ARRAY['اختبار الجهد بدون تلامس NCV', 'شاشة LCD بإضاءة خلفية', 'جراب حماية مقاوم للصدمات'],
    'Includes test leads and 2x AAA batteries.',
    'يشمل مجسات القياس والبطاريات.',
    TRUE, 4.95, 41, 95
  ),
  (
    '40000000-0000-0000-0000-000000000006',
    '20000000-0000-0000-0000-000000000010',
    '30000000-0000-0000-0000-000000000005',
    'ZML-3DP-PLA-1KG',
    'esun-pla-plus-filament-1kg-175mm',
    'eSUN PLA+ 3D Printer Filament 1.75mm (1 KG)',
    'خيط طباعة ثلاثية الأبعاد eSUN PLA+ وزن 1 كجم',
    'High-toughness eco-friendly PLA+ filament for crisp mechanical prototypes.',
    'خيط طباعة PLA+ عالي المتانة لنماذج مشاريع التخرج والقطع الميكانيكية.',
    'Precision +/- 0.03mm diameter tolerance PLA+ spool, vacuum-sealed with desiccant for smooth warping-free 3D printing.',
    'بكرة خيط PLA+ بقطر 1.75 ملم بدقة عالية، مغلفة حرارياً لمنع الرطوبة وضمان طباعة ناعمة.',
    89000, 99000,
    '{"voltage":"N/A","current":"N/A","dimensions":"1.75mm × ~330m (1KG Spool)","material":"Modified Polylactic Acid (PLA+)","compatibility":"All 1.75mm FDM 3D Printers","model_number":"ESUN-PLA-PLUS"}'::JSONB,
    ARRAY['10x Tougher than standard PLA', 'Print Temp: 205–225°C', 'Tangle-free precision winding'],
    ARRAY['أمتن 10 مرات من الـ PLA العادي', 'درجة حرارة الطباعة 205-225 مئوية', 'لف منتظم بدون تشابك'],
    'Choose color variant before adding to cart.',
    'اختر اللون المناسب قبل الإضافة للسلة.',
    TRUE, 4.88, 27, 112
  ),
  (
    '40000000-0000-0000-0000-000000000007',
    '20000000-0000-0000-0000-000000000009',
    '30000000-0000-0000-0000-000000000006',
    'ZML-SLD-60W-KIT',
    'temperature-controlled-soldering-iron-kit-60w',
    '60W Adjustable Temperature Soldering Iron Kit',
    'طقم مكواة لحام 60 وات بتحكم في الحرارة',
    '200°C–450°C adjustable soldering iron with stand, 5 tips, solder wire & pump.',
    'مكواة لحام 60 وات مع حامل و5 سنون وشفاط قصدير وبكرة قصدير.',
    'Complete student soldering starter kit featuring ceramic fast-heating element, ESD-safe grip, desoldering pump, and brass sponge stand.',
    'طقم لحام متكامل للطلاب بسخان سيراميك سريع و5 سنون متنوعة وشفاط قصدير.',
    46000, 54000,
    '{"voltage":"220V AC","current":"60W","dimensions":"240 mm Iron Length","material":"Stainless Steel + Silicone Grip","compatibility":"900M Series Tips","model_number":"ZML-SLD-60"}'::JSONB,
    ARRAY['200°C–450°C dial control', '5 interchangeable 900M tips', 'Includes desoldering pump & solder'],
    ARRAY['تحكم حراري من 200 إلى 450 درجة', '5 رؤوس لحام قابلة للتبديل', 'يشمل شفاط وقصدير وحامل'],
    'Available for campus pickup or delivery.',
    'متاح للاستلام الجامعي أو التوصيل.',
    TRUE, 4.70, 16, 84
  ),
  (
    '40000000-0000-0000-0000-000000000008',
    '20000000-0000-0000-0000-000000000014',
    '30000000-0000-0000-0000-000000000008',
    'ZML-PRT-BB830-SET',
    'mb102-830-breadboard-jumper-bundle',
    '830-Point Breadboard + 65 Jumper Wires + Power Module',
    'بريدبورد 830 نقطة مع 65 سلك توصيل ووحدة تغذية',
    'Complete solderless prototyping pack with 3.3V/5V breadboard power supply.',
    'حزمة تجارب متكاملة بدون لحام تشمل بريدبورد وأسلاك ومصدر طاقة 3.3/5 فولت.',
    'High-grip phosphor bronze contact breadboard (830 tie-points) bundled with 65 male-to-male jumper wires and an MB102 dual-rail 3.3V/5V regulator.',
    'لوحة تجارب 830 نقطة عالية الجودة مع 65 سلك توصيل ووحدة تغذية مزدوجة 3.3 و5 فولت.',
    19500, 23500,
    '{"voltage":"3.3V / 5V Regulated Output","current":"Max 700mA","dimensions":"165 × 55 × 10 mm","material":"ABS + Phosphor Bronze","compatibility":"20–29 AWG Wires","model_number":"MB102-KIT"}'::JSONB,
    ARRAY['830 Tie-Points with adhesive back', 'Dual 3.3V/5V power supply module', '65 assorted-length jumper wires'],
    ARRAY['830 نقطة توصيل بجودة عالية', 'وحدة تغذية 3.3 و5 فولت', '65 سلك توصيل بأطوال مختلفة'],
    'Student favorite bundle.',
    'الحزمة الأكثر طلباً لطلاب الكليات العملية.',
    TRUE, 4.92, 53, 275
  ),
  (
    '40000000-0000-0000-0000-000000000009',
    '20000000-0000-0000-0000-000000000006',
    '30000000-0000-0000-0000-000000000008',
    'ZML-PWR-LM2596',
    'lm2596-dc-dc-buck-converter-led',
    'LM2596 DC-DC Step-Down Buck Converter with Voltmeter',
    'محول خافض للجهد LM2596 بشاشة قياس فولت',
    'Adjustable 4V–40V input to 1.25V–37V output step-down regulator.',
    'منظم جهد خافض من 4-40 فولت إلى 1.25-37 فولت مع شاشة رقمية.',
    'Efficient switching buck converter with onboard 7-segment voltmeter display and multi-turn potentiometer for precise calibration.',
    'محول جهد رقمي بكفاءة عالية ومقاومة متغيرة دقيقة لضبط الجهد المطلوب.',
    9500, NULL,
    '{"voltage":"In: 4–40V DC / Out: 1.25–37V DC","current":"2A Continuous (3A Peak)","dimensions":"66 × 36 × 14 mm","material":"FR-4 PCB","compatibility":"LiPo / Adapter / Solar","model_number":"LM2596-VOLT"}'::JSONB,
    ARRAY['Toggleable Input/Output voltage display', 'Up to 92% efficiency', 'Thermal shutdown protection'],
    ARRAY['عرض جهد الدخل والخرج على الشاشة', 'كفاءة تحويل تصل إلى 92%', 'حماية من الحرارة الزائدة'],
    'Ships same day before 3 PM.',
    'شحن في نفس اليوم للطلبات قبل 3 عصراً.',
    FALSE, 4.78, 14, 130
  ),
  (
    '40000000-0000-0000-0000-000000000010',
    '20000000-0000-0000-0000-000000000004',
    '30000000-0000-0000-0000-000000000008',
    'ZML-ROB-4WD-CHASSIS',
    '4wd-smart-robot-car-chassis-kit',
    '4WD Aluminum/Acrylic Smart Robot Car Chassis Kit',
    'هيكل سيارة روبوت ذكية رباعية الدفع 4WD',
    'Complete 4-motor robot chassis with speed encoders and battery holder.',
    'هيكل روبوت رباعي الدفع كامل مع 4 محركات وعجلات ومشفر سرعة.',
    'Modular 4WD robot chassis with 4 TT geared motors, 65mm rubber tires, encoder discs, and pre-drilled acrylic deck for Arduino/ESP32.',
    'شاسيه روبوت 4WD مزود بـ 4 محركات وعجلات مطاطية وأقراص قياس سرعة ومساحة تثبيت للأردوينو.',
    42000, 49000,
    '{"voltage":"3V–6V Motors","current":"250mA per motor","dimensions":"255 × 150 × 65 mm","material":"3mm Acrylic + ABS Wheels","compatibility":"Arduino, ESP32, Raspberry Pi","model_number":"ZML-4WD-V2"}'::JSONB,
    ARRAY['4x DC Geared TT Motors', 'Speed encoder discs included', '4x AA battery holder & switch'],
    ARRAY['4 محركات تيار مستمر مع جيربوكس', 'أقراص مشفر لقياس السرعة', 'حامل بطاريات ومفتاح تشغيل'],
    'Great base for autonomous navigation projects.',
    'أساس ممتاز لمشاريع السيارات الذاتية القيادة.',
    TRUE, 4.82, 21, 77
  ),
  (
    '40000000-0000-0000-0000-000000000011',
    '20000000-0000-0000-0000-000000000012',
    '30000000-0000-0000-0000-000000000008',
    'ZML-KIT-GRAD-IOT',
    'zameel-iot-graduation-starter-pack',
    'Zameel Graduation Project IoT Starter Bundle',
    'باقة زميل الشاملة لمشاريع التخرج (IoT)',
    'ESP32 + DHT22 + OLED + Relay + Breadboard + Jumper Pack.',
    'حزمة متكاملة لمشاريع إنترنت الأشياء تشمل ESP32 وشاشة OLED وحساسات.',
    'Curated by Zameel engineers to jumpstart smart agriculture, smart home, and energy monitoring graduation projects at a student bundle discount.',
    'باقة مجمعة خصيصاً لطلاب مشاريع التخرج لتوفير الوقت والتكلفة.',
    78000, 95000,
    '{"voltage":"3.3V / 5V","current":"500mA USB","dimensions":"Organizer Box 220 × 150 × 55 mm","material":"Mixed Electronics + Storage Case","compatibility":"Arduino IDE / Blynk / MQTT","model_number":"ZML-IOT-PACK"}'::JSONB,
    ARRAY['ESP32 DevKit + 0.96" OLED Display', 'DHT22 Temp/Humidity + Ultrasonic', '2-Channel Relay + Storage Box'],
    ARRAY['لوحة ESP32 مع شاشة OLED 0.96 بوصة', 'حساس حرارة ورطوبة DHT22 ومسافة', 'ريلاي قناتين وصندوق تنظيم'],
    'Free campus pickup included.',
    'شامل استلام مجاني من الحرم الجامعي.',
    TRUE, 4.96, 18, 63
  ),
  (
    '40000000-0000-0000-0000-000000000012',
    '20000000-0000-0000-0000-000000000015',
    '30000000-0000-0000-0000-000000000008',
    'ZML-MOD-ACRYLIC-A3',
    'clear-cast-acrylic-sheet-a3-3mm',
    'Clear Cast Acrylic Sheet A3 (3mm Laser-Cut Ready)',
    'لوح أكريليك شفاف مقاس A3 سمك 3 ملم',
    'Optical-grade cast acrylic ideal for laser cutting enclosures and models.',
    'أكريليك صب عالي النقاء جاهز للقص بالليزر لعمل المجسمات وعلب المشاريع.',
    'Protected on both sides with peel-off kraft/film masking; cuts cleanly on CO2 laser cutters without melting edges.',
    'مغلف بطبقة حماية من الجهتين ومناسب تماماً لماكينات قص الليزر.',
    14500, NULL,
    '{"voltage":"N/A","current":"N/A","dimensions":"420 × 297 × 3 mm (A3)","material":"Cast PMMA Acrylic","compatibility":"CO2 Laser / CNC Router","model_number":"ACR-A3-3MM"}'::JSONB,
    ARRAY['Exact A3 size (420 × 297 mm)', 'Protective film on both sides', 'Crack-resistant cast grade'],
    ARRAY['مقاس A3 قياسي (420×297 ملم)', 'طبقة حماية على الوجهين', 'مقاوم للكسر ومناسب لليزر'],
    'Packed flat in protective cardboard.',
    'يغلف بشكل مسطح للحماية أثناء الشحن.',
    FALSE, 4.68, 11, 89
  )
ON CONFLICT (slug) DO NOTHING;

-- Product Variants (e.g. eSUN PLA+ filament colors, Arduino cable options)
INSERT INTO public.product_variants (id, product_id, sku, title_en, title_ar, attributes, price_piasters, compare_at_piasters) VALUES
  ('41000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000006', 'ZML-3DP-PLA-BLK', 'Matte Black (1 KG)', 'أسود مطفي (1 كجم)', '{"color":"Black","weight":"1KG"}'::JSONB, 89000, 99000),
  ('41000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000006', 'ZML-3DP-PLA-WHT', 'Cold White (1 KG)', 'أبيض ناصع (1 كجم)', '{"color":"White","weight":"1KG"}'::JSONB, 89000, 99000),
  ('41000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000006', 'ZML-3DP-PLA-GRY', 'Industrial Grey (1 KG)', 'رمادي هندسي (1 كجم)', '{"color":"Grey","weight":"1KG"}'::JSONB, 91000, 99000)
ON CONFLICT (sku) DO NOTHING;

-- Inventory for base products & variants
INSERT INTO public.inventory (product_id, variant_id, quantity_on_hand, low_stock_threshold) VALUES
  ('40000000-0000-0000-0000-000000000001', NULL, 42, 5),
  ('40000000-0000-0000-0000-000000000002', NULL, 55, 8),
  ('40000000-0000-0000-0000-000000000003', NULL, 120, 15),
  ('40000000-0000-0000-0000-000000000004', NULL, 38, 5),
  ('40000000-0000-0000-0000-000000000005', NULL, 19, 4),
  ('40000000-0000-0000-0000-000000000006', '41000000-0000-0000-0000-000000000001', 18, 3),
  ('40000000-0000-0000-0000-000000000006', '41000000-0000-0000-0000-000000000002', 14, 3),
  ('40000000-0000-0000-0000-000000000006', '41000000-0000-0000-0000-000000000003', 9, 3),
  ('40000000-0000-0000-0000-000000000007', NULL, 24, 5),
  ('40000000-0000-0000-0000-000000000008', NULL, 65, 10),
  ('40000000-0000-0000-0000-000000000009', NULL, 47, 8),
  ('40000000-0000-0000-0000-000000000010', NULL, 16, 4),
  ('40000000-0000-0000-0000-000000000011', NULL, 22, 5),
  ('40000000-0000-0000-0000-000000000012', NULL, 34, 5)
ON CONFLICT DO NOTHING;

-- Product Images
INSERT INTO public.product_images (product_id, url, alt_en, alt_ar, sort_order, is_primary) VALUES
  ('40000000-0000-0000-0000-000000000001', 'https://upload.wikimedia.org/wikipedia/commons/3/38/Arduino_Uno_-_R3.jpg', 'Arduino UNO R3 Board', 'لوحة أردوينو أونو R3', 0, TRUE),
  ('40000000-0000-0000-0000-000000000002', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/ESP32-C3_RISC-V_NodeMCU_board.jpg/960px-ESP32-C3_RISC-V_NodeMCU_board.jpg', 'ESP32 DevKit V1', 'لوحة ESP32', 0, TRUE),
  ('40000000-0000-0000-0000-000000000003', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/HC_SR04_Ultrasonic_Module.jpg/960px-HC_SR04_Ultrasonic_Module.jpg', 'HC-SR04 Ultrasonic Sensor', 'حساس المسافة HC-SR04', 0, TRUE),
  ('40000000-0000-0000-0000-000000000004', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/28BYJ-48_unipolar_stepper_motor_with_ULN2003_driver.jpg/960px-28BYJ-48_unipolar_stepper_motor_with_ULN2003_driver.jpg', 'L298N Motor Driver', 'درايفر محركات L298N', 0, TRUE),
  ('40000000-0000-0000-0000-000000000005', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/2017_Cyfrowy_miernik_uniwersalny.jpg/960px-2017_Cyfrowy_miernik_uniwersalny.jpg', 'UNI-T UT33D+ Multimeter', 'أفوميتر UNI-T', 0, TRUE),
  ('40000000-0000-0000-0000-000000000006', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/1_kg_petg_filament_in_packaging.jpg/960px-1_kg_petg_filament_in_packaging.jpg', 'eSUN PLA+ Filament', 'خيط طباعة ثلاثية الأبعاد', 0, TRUE),
  ('40000000-0000-0000-0000-000000000007', 'https://upload.wikimedia.org/wikipedia/commons/8/87/Electric_soldering_iron.jpg', '60W Soldering Iron Kit', 'طقم مكواة لحام 60 وات', 0, TRUE),
  ('40000000-0000-0000-0000-000000000008', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Breadboard_with_circuit.jpg/960px-Breadboard_with_circuit.jpg', '830-Point Breadboard Kit', 'بريدبورد 830 نقطة', 0, TRUE),
  ('40000000-0000-0000-0000-000000000009', 'https://upload.wikimedia.org/wikipedia/commons/a/ac/Resistor.JPG', 'LM2596 Buck Converter', 'محول جهد LM2596', 0, TRUE),
  ('40000000-0000-0000-0000-000000000010', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/Obstacle_avoidance_robot_car.jpg/960px-Obstacle_avoidance_robot_car.jpg', '4WD Smart Robot Chassis', 'هيكل روبوت رباعي الدفع', 0, TRUE),
  ('40000000-0000-0000-0000-000000000011', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Arduino_UNO_compatible_board%2C_CNC_shield_stepper_motor_controller%2C_and_a_NEMA_17_stepper_motor.jpg/960px-Arduino_UNO_compatible_board%2C_CNC_shield_stepper_motor_controller%2C_and_a_NEMA_17_stepper_motor.jpg', 'Zameel IoT Starter Bundle', 'باقة زميل لمشاريع التخرج', 0, TRUE),
  ('40000000-0000-0000-0000-000000000012', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/09/Laser_cutter_at_work_%288504235333%29.jpg/960px-Laser_cutter_at_work_%288504235333%29.jpg', 'Clear Cast Acrylic Sheet A3', 'لوح أكريليك شفاف A3', 0, TRUE);

-- 5. Platform-Owned Rental Equipment
INSERT INTO public.equipment (
  id, owner_id, owner_type, category_id, slug, name_en, name_ar,
  description_en, description_ar, specs, daily_rate_piasters, hourly_rate_piasters,
  deposit_piasters, condition_status, verification_status,
  pickup_location_en, pickup_location_ar, rental_conditions_en, rental_conditions_ar,
  min_rental_days, max_rental_days, is_available, rating_avg, rating_count
) VALUES
  (
    '50000000-0000-0000-0000-000000000001', NULL, 'platform', '20000000-0000-0000-0000-000000000008',
    'rigol-ds1054z-digital-oscilloscope',
    'Rigol DS1054Z 4-Channel 50MHz Digital Oscilloscope',
    'أوسيلوسكوب رقمي Rigol DS1054Z أربع قنوات 50 ميجاهرتز',
    '4-channel digital storage oscilloscope with 1 GSa/s sampling rate and 4 passive probes included.',
    'جهاز راسم إشارة رقمي 4 قنوات بسرعة 1 جيجا عينة/ثانية مع 4 مجسات قياس، مثالي لتشخيص دوائر التخرج.',
    '{"bandwidth":"50 MHz","channels":"4 Analog Channels","sample_rate":"1 GSa/s","memory_depth":"24 Mpts","probes":"4x RP2200 150MHz Probes"}'::JSONB,
    25000, 5000, 150000, 'like_new', 'verified',
    'Zameel Hub — Innovation University Gate 2', 'مركز زميل — جامعة الابتكار بوابة 2',
    'Valid university ID required at pickup. Probe tips and power cord inspected on handover and return.',
    'يشترط إبراز الكارنيه الجامعي عند الاستلام. يتم فحص المجسات وكابل الطاقة عند التسليم والإرجاع.',
    1, 14, TRUE, 4.94, 17
  ),
  (
    '50000000-0000-0000-0000-000000000002', NULL, 'platform', '20000000-0000-0000-0000-000000000010',
    'creality-ender-3-v3-se-3d-printer',
    'Creality Ender-3 V3 SE High-Speed 3D Printer',
    'طابعة ثلاثية الأبعاد Creality Ender-3 V3 SE عالية السرعة',
    '250mm/s auto-leveling FDM 3D printer ready for rapid prototyping of gears, enclosures, and mounts.',
    'طابعة ثلاثية الأبعاد بمعايرة تلقائية وسرعة 250 ملم/ثانية لطباعة المجسمات وعلب المشاريع.',
    '{"build_volume":"220 × 220 × 250 mm","max_speed":"250 mm/s","leveling":"CR Touch Auto-Leveling","nozzle":"0.4mm Brass","filament":"1.75mm PLA / PETG / TPU"}'::JSONB,
    30000, NULL, 200000, 'like_new', 'verified',
    'Zameel Makerspace — Nasr City / New Cairo', 'ورشة زميل — مدينة نصر / القاهرة الجديدة',
    'Renter brings own 1.75mm filament (or purchases from Zameel Shop). Clean PEI plate before return.',
    'يوفر المستأجر خيط الطباعة 1.75 ملم (أو يطلبه من متجر زميل) مع الحفاظ على نظافة سطح الطباعة.',
    2, 21, TRUE, 4.89, 23
  ),
  (
    '50000000-0000-0000-0000-000000000003', NULL, 'platform', '20000000-0000-0000-0000-000000000013',
    'korad-ka3005d-dc-bench-power-supply',
    'KORAD KA3005D 30V 5A Programmable DC Power Supply',
    'مصدر تغذية معملي قابل للبرمجة KORAD 30V 5A',
    'Precision regulated linear DC bench power supply with OCP/OVP protection and dual 4-digit LED readout.',
    'باور سبلاي معملي خطي دقيق 30 فولت 5 أمبير بحماية ضد القصر وتجاوز الجهد.',
    '{"voltage_range":"0–30V DC","current_range":"0–5A DC","resolution":"10mV / 1mA","protection":"OCP / OVP / Thermal","accessories":"Banana-to-Alligator Leads"}'::JSONB,
    14000, 3000, 80000, 'like_new', 'verified',
    'Zameel Hub — Giza / Dokki Pickup Point', 'نقطة استلام زميل — الدقي / الجيزة',
    'Do not short terminals at max current continuously. Return with banana leads.',
    'يرجى عدم عمل قصر مستمر على الأقطاب وإرجاع وصلات التمساح كاملة.',
    1, 14, TRUE, 4.85, 13
  ),
  (
    '50000000-0000-0000-0000-000000000004', NULL, 'platform', '20000000-0000-0000-0000-000000000017',
    'canon-eos-m50-mark-ii-project-media-kit',
    'Canon EOS M50 Mark II + 15-45mm Lens + Tripod Media Kit',
    'كاميرا Canon EOS M50 Mark II مع عدسة وحامل للتصوير',
    '4K mirrorless camera kit for graduation project demos, architectural models, and team presentations.',
    'كاميرا احترافية مع عدسة وحامل ثلاثي لتصوير عروض مشاريع التخرج والنماذج المعمارية.',
    '{"sensor":"24.1MP APS-C CMOS","video":"4K UHD / 1080p60","lens":"EF-M 15-45mm f/3.5-6.3 IS STM","included":"2 Batteries, Charger, 64GB SD, Tripod"}'::JSONB,
    35000, 7500, 250000, 'like_new', 'verified',
    'Zameel Hub — Innovation University Gate 2', 'مركز زميل — جامعة الابتكار بوابة 2',
    'Format personal footage before return. Lens cap and strap must remain attached.',
    'يرجى نقل الملفات الخاصة قبل الإرجاع والحفاظ على غطاء العدسة والحقيبة.',
    1, 7, TRUE, 4.91, 11
  ),
  (
    '50000000-0000-0000-0000-000000000005', NULL, 'platform', '20000000-0000-0000-0000-000000000009',
    'yihua-853d-hot-air-rework-soldering-station',
    'YIHUA 853D 3-in-1 Hot Air Rework, Soldering & 15V PSU Station',
    'محطة لحام وهواء ساخن وباور سبلاي YIHUA 853D',
    'SMD rework station with digital hot air gun, soldering iron, and built-in 15V 2A DC supply.',
    'محطة لحام متكاملة لصيانة وفك وتركيب القطع السطحية SMD مع مسدس هواء ساخن.',
    '{"power":"800W Total","hot_air_temp":"100°C–480°C","iron_temp":"200°C–480°C","dc_supply":"0–15V 2A Built-in","nozzles":"4 Hot Air Nozzles"}'::JSONB,
    18000, 4000, 100000, 'good', 'verified',
    'Zameel Hub — Nasr City / New Cairo', 'مركز زميل — مدينة نصر / القاهرة الجديدة',
    'Allow hot air gun to cool in cradle before switching off main power.',
    'يجب ترك مسدس الهواء الساخن ليبرد تلقائياً على الحامل قبل فصل الكهرباء.',
    1, 10, TRUE, 4.80, 9
  ),
  (
    '50000000-0000-0000-0000-000000000006', NULL, 'platform', '20000000-0000-0000-0000-000000000018',
    'bosch-gsr-120-li-cordless-drill-driver-kit',
    'Bosch GSR 120-LI 12V Cordless Drill + 23-Piece Bit Set',
    'شنيور لاسلكي بوش 12 فولت مع طقم بنط كامل',
    'Compact 2-speed cordless drill/driver with two 2.0Ah batteries and full metal/wood bit set.',
    'شنيور لاسلكي خفيف وقوي بسرعتين وبطاريتين وطقم بنط للخشب والمعادن والأكريليك.',
    '{"voltage":"12V Li-Ion","torque":"30 Nm Max","batteries":"2x 2.0Ah + GAL 1210 Charger","bits":"23-Piece Drill & Screwdriver Bits"}'::JSONB,
    15000, 3500, 75000, 'like_new', 'verified',
    'Zameel Hub — Giza / Dokki Pickup Point', 'نقطة استلام زميل — الدقي / الجيزة',
    'Wear safety goggles during drilling. Return all 23 bits in case.',
    'يرجى ارتداء نظارة الحماية أثناء العمل وإعادة جميع البنط في الصندوق.',
    1, 14, TRUE, 4.87, 15
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.equipment_images (equipment_id, url, alt_en, alt_ar, sort_order, is_primary) VALUES
  ('50000000-0000-0000-0000-000000000001', 'https://upload.wikimedia.org/wikipedia/commons/7/79/Tektronix_475A_oscilloscope.jpg', 'Rigol DS1054Z Oscilloscope', 'أوسيلوسكوب Rigol', 0, TRUE),
  ('50000000-0000-0000-0000-000000000002', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/3D_Printer_1256.jpg/960px-3D_Printer_1256.jpg', 'Creality Ender-3 V3 SE', 'طابعة ثلاثية الأبعاد', 0, TRUE),
  ('50000000-0000-0000-0000-000000000003', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Bench_power_supply.jpg/960px-Bench_power_supply.jpg', 'KORAD DC Bench Power Supply', 'مصدر تغذية معملي', 0, TRUE),
  ('50000000-0000-0000-0000-000000000004', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/2018_04_EOS_M50_IMG_4611b.jpg/960px-2018_04_EOS_M50_IMG_4611b.jpg', 'Canon EOS M50 Media Kit', 'كاميرا Canon M50', 0, TRUE),
  ('50000000-0000-0000-0000-000000000005', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Accta_301_Soldering_Station.png/960px-Accta_301_Soldering_Station.png', 'YIHUA 853D Station', 'محطة لحام YIHUA', 0, TRUE),
  ('50000000-0000-0000-0000-000000000006', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Bosch_GBH2-26_professional_Rotary_Hammer_Drill_PICT4578.jpg/960px-Bosch_GBH2-26_professional_Rotary_Hammer_Drill_PICT4578.jpg', 'Bosch Cordless Drill Kit', 'شنيور بوش لاسلكي', 0, TRUE);

-- 6. Coupons
INSERT INTO public.coupons (code, description_en, description_ar, discount_type, discount_value, min_order_piasters, max_discount_piasters, is_active) VALUES
  ('ZAMEEL10', '10% student welcome discount (up to 150 EGP)', 'خصم 10% للطلاب (حتى 150 جنيه)', 'percentage', 10, 20000, 15000, TRUE),
  ('GRAD50', '50 EGP off graduation project orders over 600 EGP', 'خصم 50 جنيه على طلبات مشاريع التخرج فوق 600 جنيه', 'fixed_piasters', 5000, 60000, NULL, TRUE)
ON CONFLICT (code) DO NOTHING;

-- 7. Site Settings (Admin-manageable CMS, Homepage, Delivery, Payments, Rental Rules)
INSERT INTO public.site_settings (key, value) VALUES
  ('announcement_bar', '{
    "enabled": true,
    "text_en": "Free campus pickup at Innovation University & Cairo University Hubs — Use code ZAMEEL10 for 10% off your first order!",
    "text_ar": "استلام مجاني من نقاط الحرم الجامعي بجامعة الابتكار وجامعة القاهرة — استخدم كود ZAMEEL10 لخصم 10% على طلبك الأول!",
    "link_url": "/shop"
  }'::JSONB),
  ('homepage_config', '{
    "hero_title_en": "Everything Your Project Needs. All in One Place.",
    "hero_title_ar": "كل احتياجات مشروعك في مكان واحد.",
    "hero_subtitle_en": "Buy what you need, rent what you don’t, and share equipment with your university community.",
    "hero_subtitle_ar": "اشترِ ما تحتاجه، واستأجر ما لا تملكه، وشارك المعدات مع مجتمعك الجامعي بكل أمان.",
    "special_offers": [
      {
        "id": "offer-iot",
        "badge_en": "Save 18%",
        "badge_ar": "وفر 18%",
        "title_en": "Graduation Project IoT Starter Bundle",
        "title_ar": "باقة مشاريع التخرج لإنترنت الأشياء",
        "desc_en": "ESP32 + OLED + Sensors + Relay + Case ready for demos.",
        "desc_ar": "لوحة ESP32 وشاشة OLED وحساسات وريلاي في صندوق منظم.",
        "cta_url": "/product/zameel-iot-graduation-starter-pack"
      },
      {
        "id": "offer-rental",
        "badge_en": "Weekly Rate",
        "badge_ar": "سعر أسبوعي",
        "title_en": "Rent Lab Instruments Instead of Buying",
        "title_ar": "استأجر أجهزة القياس بدلاً من شرائها",
        "desc_en": "Oscilloscopes, 3D printers, and bench supplies verified for student teams.",
        "desc_ar": "أوسيلوسكوب وطابعات 3D وباور سبلاي مفحوصة لفرق الطلاب.",
        "cta_url": "/rentals"
      }
    ]
  }'::JSONB),
  ('delivery_rules', '{
    "campus_pickup_piasters": 0,
    "cairo_giza_piasters": 4500,
    "other_governorates_piasters": 7500,
    "free_shipping_threshold_piasters": 150000
  }'::JSONB),
  ('payment_methods', '{
    "cod_enabled": true,
    "manual_transfer_enabled": true,
    "manual_transfer_instructions_en": "Transfer via InstaPay / Vodafone Cash after placing order and upload reference in support or reply to confirmation.",
    "manual_transfer_instructions_ar": "حوّل عبر إنستاباي أو فودافون كاش بعد تأكيد الطلب وأرسل رقم المرجع.",
    "online_gateway_configured": false,
    "online_gateway_status": "pending_integration"
  }'::JSONB),
  ('rental_rules', '{
    "platform_service_fee_percent": 5,
    "late_fee_percent_per_day": 150,
    "free_cancellation_hours": 24
  }'::JSONB),
  ('contact_info', '{
    "email": "support@zameel.edu.eg",
    "phone": "+20 100 000 0000",
    "whatsapp": "https://wa.me/201000000000",
    "address_en": "Innovation University Hub, New Cairo & Dokki Logistics Desk, Giza, Egypt",
    "address_ar": "مركز جامعة الابتكار، القاهرة الجديدة ومكتب الدقي، الجيزة، مصر"
  }'::JSONB)
ON CONFLICT (key) DO NOTHING;

-- 8. Policies (Editable by Admin)
INSERT INTO public.policies (slug, title_en, title_ar, content_en, content_ar) VALUES
  ('terms', 'Terms and Conditions', 'الشروط والأحكام',
   'Zameel (زميل) operates as a university-focused electronics store and peer-assisted equipment rental marketplace. By creating an account, you agree to provide accurate university verification details, treat rented equipment with care, and follow campus handover procedures. Platform fees, delivery charges, and cancellation schedules are configurable and displayed transparently prior to checkout or booking confirmation.',
   'تعمل منصة زميل كمتجر جامعي لمستلزمات المشاريع وسوق لتأجير ومشاركة المعدات بين الطلاب. بإنشائك حساباً على المنصة، فإنك توافق على تقديم بيانات جامعية صحيحة، والحفاظ على المعدات المستأجرة، والالتزام بإجراءات التسليم والاستلام.'),
  ('privacy', 'Privacy Policy', 'سياسة الخصوصية',
   'We collect only the profile, university verification, address, and transaction records required to fulfill orders, verify campus eligibility, and protect equipment owners. Your Student ID and verification documents are strictly private and never displayed publicly on product or equipment listings.',
   'نجمع فقط البيانات اللازمة لتنفيذ الطلبات والتحقق من الهوية الجامعية وحماية أطراف التأجير. الرقم الجامعي ومستندات التحقق تظل سرية تماماً ولا تُعرض للعامة مطلقاً.'),
  ('rental-policy', 'Rental, Deposit & Damage Policy', 'سياسة التأجير والتأمين والأضرار',
   'Every rental booking displays the daily rate, refundable security deposit (when applicable), pickup location, and owner conditions before submission. Deposits are held against safe, on-time return. Late returns may incur the configurable daily late rate. Equipment damage beyond normal wear is assessed using handover/return condition logs and handled through Zameel dispute resolution.',
   'يوضح كل حجز السعر اليومي ومبلغ التأمين القابل للاسترداد ومكان الاستلام وشروط المالك قبل التأكيد. يُرد التأمين عند إعادة المعدة سليمة وفي الموعد المحدد، وفي حال التأخير أو التلف يتم التقييم بناءً على محضر الاستلام والإرجاع.'),
  ('return-refund', 'Return and Refund Policy', 'سياسة الاسترجاع والاسترداد',
   'Unopened electronic components and tools may be returned within 7 days of delivery if seals and anti-static packaging remain intact. Burned ICs, cut wires, or soldered pins cannot be returned unless defective on arrival. Rental cancellations made before the configured cutoff window receive full deposit and fee refunds.',
   'يمكن استرجاع المكونات الإلكترونية والأدوات غير المستخدمة خلال 7 أيام بشرط سلامة التغليف. لا تُقبل القطع التي تم لحامها أو تعرضت لحرق كهربائي إلا إذا ثبت وجود عيب صناعة عند الاستلام.'),
  ('safety-verification', 'Safety, Verification & Prohibited Listings Policy', 'سياسة الأمان والتحقق والمحظورات',
   'Student equipment owners must pass university verification and admin listing review before equipment appears publicly. Prohibited items include hazardous chemicals, high-voltage mains equipment without insulation certification, weapons, pirated software, and unverified medical devices.',
   'يجب أن يجتاز الطلاب التحقق الجامعي ومراجعة الإدارة قبل نشر معداتهم للعامة. يُحظر عرض المواد الكيميائية الخطرة أو الأجهزة غير الآمنة أو أي معدات مخالفة للوائح الجامعية.')
ON CONFLICT (slug) DO NOTHING;

-- 9. FAQs
INSERT INTO public.faqs (category, question_en, question_ar, answer_en, answer_ar, sort_order) VALUES
  ('general', 'How does Zameel combine buying and renting?', 'كيف تجمع منصة زميل بين الشراء والتأجير؟',
   'You can buy consumables like resistors, Arduino boards, and jumper wires from our store, while renting expensive instruments like oscilloscopes, 3D printers, or cameras from Zameel Hubs or verified peers for just the days you need.',
   'يمكنك شراء القطع الاستهلاكية كالمقاومات والأسلاك ولوحات الأردوينو من المتجر، وتأجير الأجهزة المكلفة كالأوسيلوسكوب والطابعات ثلاثية الأبعاد للمدة التي تحتاجها فقط.', 1),
  ('rental', 'How are rental deposits protected?', 'كيف يتم حماية مبلغ التأمين عند التأجير؟',
   'Handover and return conditions are documented on every booking. If the equipment is returned on time in the agreed condition, the deposit is marked for full refund. Disputes are reviewed by Zameel admins using recorded condition logs.',
   'يتم توثيق حالة الجهاز عند التسليم وعند الإرجاع. عند إعادة الجهاز سليماً في الموعد، يُعتمد استرداد التأمين بالكامل، وفي حال وجود خلاف تتدخل إدارة زميل لحل النزاع بناءً على التوثيق.', 2),
  ('marketplace', 'How do I list my own equipment on Zameel?', 'كيف أعرض معداتي الخاصة للتأجير على زميل؟',
   'Sign in, complete your university verification, and submit the equipment form from Dashboard → My Listings. Once an admin reviews and approves your listing, it becomes visible in the Student Marketplace.',
   'سجّل الدخول وأكمل توثيق حسابك الجامعي، ثم أضف بيانات الجهاز من لوحة التحكم ← إعلاناتي. بعد مراجعة الإدارة وموافقتها يظهر الإعلان للطلاب.', 3),
  ('orders', 'What payment methods are currently active?', 'ما طرق الدفع المتاحة حالياً؟',
   'Cash on Delivery (COD) and Manual Transfer (InstaPay / Vodafone Cash verification) are active. Online card gateway integration is prepared in the backend and clearly labeled pending until gateway credentials are configured.',
   'الدفع عند الاستلام والتحويل اليدوي (إنستاباي / فودافون كاش) متاحان حالياً. بوابة الدفع الإلكتروني بالبطاقات مجهزة برمجياً وتظهر بوضوح كقيد التفعيل حتى ربط بيانات البوابة.', 4);
