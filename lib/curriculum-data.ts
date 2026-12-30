import type {
  BilingualText,
  CurriculumDay,
  RobotComponentSpec,
  VrEnvironmentSpec,
} from './types';

export const BADGE_CATALOG: Record<
  string,
  { id: string; name: BilingualText; description: BilingualText; color: string }
> = {
  ai_pioneer: {
    id: 'ai_pioneer',
    name: { ar: 'رائد الذكاء الاصطناعي', en: 'AI Explorer Pioneer' },
    description: {
      ar: 'أتممت اليوم الأول وفهمت الفرق بين الإنسان والروبوت',
      en: 'Completed Day 1 and mastered Human vs. Robot thinking',
    },
    color: '#1D4ED8',
  },
  vision_master: {
    id: 'vision_master',
    name: { ar: 'خبير الرؤية الحاسوبية', en: 'Computer Vision Master' },
    description: {
      ar: 'دربت الروبوت على التمييز البصري للأشياء والألوان',
      en: 'Trained a robot vision model to recognize objects and colors',
    },
    color: '#0284C7',
  },
  robot_creator: {
    id: 'robot_creator',
    name: { ar: 'مبتكر الروبوتات', en: 'Virtual Robot Creator' },
    description: {
      ar: 'صممت وحفظت روبوتك الافتراضي الخاص في مختبر الإبداع',
      en: 'Designed and saved your custom robot in the Creativity Lab',
    },
    color: '#EAB308',
  },
  team_innovator: {
    id: 'team_innovator',
    name: { ar: 'مبتكر العمل الجماعي', en: 'Team Innovation Leader' },
    description: {
      ar: 'شاركت بمشروع فريق لحل مشكلة حقيقية باستخدام الروبوتات',
      en: 'Submitted a team robotics solution for a real-world problem',
    },
    color: '#0F1F4B',
  },
  vr_voyager: {
    id: 'vr_voyager',
    name: { ar: 'رحالة الواقع الافتراضي', en: 'VR Mission Voyager' },
    description: {
      ar: 'أكملت مهمة في أحد عوالم المختبرات الافتراضية الستة',
      en: 'Completed a mission across the 6 Virtual Reality environments',
    },
    color: '#2563EB',
  },
  voice_communicator: {
    id: 'voice_communicator',
    name: { ar: 'محاور الروبوت الذكي', en: 'AI Voice Communicator' },
    description: {
      ar: 'أجريت محادثة تعليمية ذكية مع المساعد الروبوتي',
      en: 'Completed an educational voice session with the AI Robot',
    },
    color: '#059669',
  },
};

export const INITIAL_CURRICULUM: CurriculumDay[] = [
  {
    day: 1,
    slug: 'ai-and-robots-human-or-robot',
    title: {
      ar: 'الذكاء الاصطناعي والروبوتات: إنسان أم روبوت؟',
      en: 'AI and Robots: Human or Robot?',
    },
    subtitle: {
      ar: 'اكتشف كيف تفكر الآلات الذكية وتقارن بحواس الإنسان',
      en: 'Discover how smart machines sense, think, and compare to humans',
    },
    durationHours: 3,
    practicalPercent: 70,
    pillar: 'ai',
    objectives: [
      {
        ar: 'التمييز بين الذكاء البشري والذكاء الاصطناعي بأسلوب بسيط',
        en: 'Distinguish between human intelligence and Artificial Intelligence',
      },
      {
        ar: 'تحديد المكونات الأساسية الثلاثة لكل روبوت: الحساسات، المعالج، والمحركات',
        en: 'Identify the three core parts of any robot: Sensors, Processor, Actuators',
      },
      {
        ar: 'تطبيق نشاط عملي لتصنيف الأجهزة الذكية في حياتنا اليومية',
        en: 'Classify smart everyday devices through a hands-on observation activity',
      },
    ],
    introduction: {
      level1: {
        ar: 'مرحباً يا مستكشف الذكاء الاصطناعي! اليوم سنتعرف على صديقنا الروبوت ونكتشف كيف يرى ويسمع ويساعد الناس مثلنا تماماً ولكن بطريقة إلكترونية رائعة.',
        en: 'Welcome, AI Explorer! Today we meet our robot friend and discover how it sees, listens, and helps people using sensors and smart rules.',
      },
      level2: {
        ar: 'أهلاً بك يا مستكشف الروبوتات! سنفكك معاً دورة عمل الروبوت: الاستشعار ثم التفكير بالذكاء الاصطناعي ثم الحركة عبر المحركات الدقيقة.',
        en: 'Welcome, Robotics Explorer! Today we unpack the Sense-Think-Act loop that powers humanoid robots and smart systems.',
      },
      level3: {
        ar: 'مرحباً يا مبتكر المستقبل! سنقارن اليوم بين الأنظمة المبرمجة تقليدياً والأنظمة المعتمدة على التعلم الآلي، وكيف تتكامل مع الروبوتات البشرية.',
        en: 'Welcome, Future Innovator! Today we compare rule-based automation against machine learning intelligence inside modern humanoid systems.',
      },
    },
    lessonBlocks: [
      {
        id: 'd1-b1',
        heading: {
          ar: 'ما هو الذكاء الاصطناعي؟',
          en: 'What is Artificial Intelligence?',
        },
        body: {
          ar: 'الذكاء الاصطناعي هو قدرة الحاسوب أو الروبوت على ملاحظة الأنماط وفهم الصوت والصور واتخاذ قرارات ذكية تساعد الإنسان في الدراسة والصحة والاستكشاف.',
          en: 'Artificial Intelligence is the ability of a computer or robot to notice patterns, understand speech and images, and make helpful decisions alongside humans.',
        },
        interactivePrompt: {
          ar: 'تخيل روبوتاً في مكتبة مدرستك: ما أول سؤال تطرحه عليه؟',
          en: 'Imagine a robot helper in your school library: what is the first task you would give it?',
        },
      },
      {
        id: 'd1-b2',
        heading: {
          ar: 'دورة الاستشعار – التفكير – الحركة',
          en: 'The Sense – Think – Act Loop',
        },
        body: {
          ar: 'يستخدم الإنسان عينيه وأذنيه ليشعر بالعالم، وعقله ليفكر، ويديه ليتحرك. وبنفس الفكرة يستخدم الروبوت الكاميرات والحساسات للاستشعار، والمعالج الذكي للتفكير، والمحركات للحركة.',
          en: 'Humans use eyes and ears to sense, a brain to think, and muscles to act. Robots mirror this with cameras and sensors, an AI processor, and electric motors.',
        },
        interactivePrompt: {
          ar: 'قارن بين عين الإنسان وكاميرا الروبوت: ما الشيء الذي تتفوق فيه كل منهما؟',
          en: 'Compare human eyes with a robot camera: what is one strength of each?',
        },
      },
    ],
    practicalChallenge: {
      title: {
        ar: 'تحدي تصنيف الإدراك الذكي',
        en: 'Smart Perception Classification Challenge',
      },
      instructions: {
        ar: 'اختبر 3 أجهزة حولك وحدد هل هي: آلة عادية، روبوت بمستشعرات، أم نظام ذكاء اصطناعي يتعلم.',
        en: 'Inspect 3 everyday devices around you and classify each as: simple machine, sensor-driven robot, or learning AI system.',
      },
      steps: [
        {
          ar: 'اختر جهازاً منزلياً أو مدرسياً وحدد كيف يستقبل المعلومات',
          en: 'Choose a home or classroom device and identify how it gathers input',
        },
        {
          ar: 'حدد هل يتخذ قرارات مختلفة عندما تتغير الظروف من حوله',
          en: 'Determine whether it adapts its behavior when its surroundings change',
        },
        {
          ar: 'شارك نتيجتك مع المعلم أو المساعد الروبوتي الصوتي',
          en: 'Share your discovery with your teacher or the AI Voice Tutor',
        },
      ],
      xpReward: 80,
    },
    quiz: [
      {
        id: 'd1-q1',
        prompt: {
          ar: 'ما هي الخطوة الأولى في دورة عمل الروبوت الذكي؟',
          en: 'What is the first step in a smart robot’s Sense–Think–Act loop?',
        },
        options: [
          { ar: 'الاستشعار عبر الكاميرات والحساسات', en: 'Sensing through cameras and sensors' },
          { ar: 'إطفاء البطارية فوراً', en: 'Turning off the battery immediately' },
          { ar: 'تلوين هيكل الروبوت', en: 'Painting the robot shell' },
        ],
        correctIndex: 0,
        explanation: {
          ar: 'يبدأ الروبوت دائماً باستشعار العالم من حوله قبل التفكير أو الحركة.',
          en: 'A robot always senses its environment first before deciding how to act.',
        },
      },
      {
        id: 'd1-q2',
        prompt: {
          ar: 'ما الجزء الذي يشبه عضلات الإنسان في الروبوت؟',
          en: 'Which robot component acts like human muscles?',
        },
        options: [
          { ar: 'الميكروفون', en: 'Microphone' },
          { ar: 'المحركات (الموتورات)', en: 'Motors and actuators' },
          { ar: 'الشاشة', en: 'Display screen' },
        ],
        correctIndex: 1,
        explanation: {
          ar: 'المحركات تحول الطاقة الكهربائية إلى حركة دقيقة تماماً كالعضلات.',
          en: 'Motors turn electrical energy into motion, just like muscles do.',
        },
      },
      {
        id: 'd1-q3',
        prompt: {
          ar: 'أي من الأنشطة التالية يمثل مثالاً على الذكاء الاصطناعي؟',
          en: 'Which example best represents Artificial Intelligence?',
        },
        options: [
          { ar: 'كرسي خشبي ثابت', en: 'A wooden classroom chair' },
          { ar: 'روبوت يفهم سؤالك بالعربية ويجيبك بشرح مناسب لعمرك', en: 'A robot understanding your Arabic question and giving an age-appropriate answer' },
          { ar: 'قلم رصاص عادي', en: 'A regular pencil' },
        ],
        correctIndex: 1,
        explanation: {
          ar: 'فهم اللغة وتوليد إجابة مناسبة يتطلب معالجة ذكاء اصطناعي.',
          en: 'Understanding language and generating tailored explanations requires AI.',
        },
      },
    ],
    xpReward: 120,
    published: true,
  },
  {
    day: 2,
    slug: 'humanoid-robot-moves-like-me',
    title: {
      ar: 'الروبوت البشري: يتحرك مثلي تماماً',
      en: 'The Humanoid Robot: Robot Moves Like Me',
    },
    subtitle: {
      ar: 'استكشف تشريح الروبوت البشري والمفاصل والتوازن',
      en: 'Explore humanoid anatomy, articulated joints, and dynamic balance',
    },
    durationHours: 3,
    practicalPercent: 70,
    pillar: 'robotics',
    objectives: [
      {
        ar: 'التعرف على أجزاء الروبوت البشري التسعة ووظيفة كل جزء',
        en: 'Explore all nine humanoid robot parts and their roles',
      },
      {
        ar: 'فهم كيف تحافظ الحساسات الجيروسكوبية على توازن الروبوت أثناء المشي',
        en: 'Understand how balance sensors keep a humanoid robot upright',
      },
      {
        ar: 'استخدام مستكشف الأشعة السينية ثلاثي الأبعاد لفحص المفاصل الداخلية',
        en: 'Use the 3D X-Ray Explorer to inspect internal joints and motors',
      },
    ],
    introduction: {
      level1: {
        ar: 'هل تساءلت لماذا يملك الروبوت البشري رأساً وذراعين وساقين؟ لأنه صُمم للعمل في الأماكن التي صنعناها للإنسان مثل البيوت والمدارس!',
        en: 'Ever wonder why humanoid robots have a head, arms, and legs? They are shaped to navigate spaces built for people like homes and classrooms!',
      },
      level2: {
        ar: 'تحت الغلاف الأنيق للروبوت البشري تعمل عشرات المحركات المؤازرة (Servo Motors) بتناغم لتقليد حركة الكتف والكوع والركبة.',
        en: 'Beneath a humanoid’s sleek shell, precision servo motors coordinate shoulder, elbow, and knee rotations smoothly.',
      },
      level3: {
        ar: 'سندرس درجات الحرية (Degrees of Freedom) وكيف تحسب خوارزميات التوازن مركز الثقل للروبوت أثناء المشي أو حمل الأجسام.',
        en: 'We examine degrees of freedom (DoF) and how balance algorithms maintain center of mass while walking and grasping objects.',
      },
    },
    lessonBlocks: [
      {
        id: 'd2-b1',
        heading: {
          ar: 'لماذا نصمم روبوتات بشكل بشري؟',
          en: 'Why Build Human-Shaped Robots?',
        },
        body: {
          ar: 'المدارس والمستشفيات والمنازل فيها سلالم وأبواب وطاولات صُممت لطول الإنسان ويديه. الروبوت البشري يستطيع استخدام هذه البيئة دون الحاجة لإعادة بنائها.',
          en: 'Schools, hospitals, and homes have stairs, doors, and desks built for human proportions. A humanoid robot can operate naturally in these spaces.',
        },
        interactivePrompt: {
          ar: 'افتح وحدة مستكشف الروبوت ثلاثي الأبعاد واضغط على الذراعين والبطارية!',
          en: 'Open the 3D Robot X-Ray Explorer and inspect the Arms and Battery core!',
        },
      },
    ],
    practicalChallenge: {
      title: {
        ar: 'تحدي محاكاة المفاصل والتوازن',
        en: 'Joint & Balance Mirror Challenge',
      },
      instructions: {
        ar: 'افحص 4 مكونات داخل نموذج الروبوت ثلاثي الأبعاد وفعل وضع الأشعة السينية لاكتشاف المحركات الداخلية.',
        en: 'Inspect 4 components in the 3D Humanoid X-Ray viewer and activate X-Ray mode to observe the internal servo motors.',
      },
      steps: [
        { ar: 'انتقل إلى وحدة استكشاف الروبوت ثلاثي الأبعاد', en: 'Open the 3D Robot X-Ray module' },
        { ar: 'اسحب شريط الأشعة السينية لرؤية المحركات والبطارية', en: 'Slide the X-Ray transparency bar to reveal internal servos' },
        { ar: 'أجب عن سؤال مكون واحد على الأقل داخل المستكشف', en: 'Answer at least one component mini-quiz inside the explorer' },
      ],
      xpReward: 90,
    },
    quiz: [
      {
        id: 'd2-q1',
        prompt: {
          ar: 'ما السبب الرئيسي لتصميم الروبوت البشري بساقين وذراعين؟',
          en: 'Why are humanoid robots designed with arms and legs?',
        },
        options: [
          { ar: 'ليتمكن من العمل بسهولة داخل الأماكن المصممة للإنسان', en: 'To navigate spaces and tools designed for humans' },
          { ar: 'لأنه لا يحتاج إلى بطارية', en: 'Because they do not need batteries' },
          { ar: 'ليطير في الفضاء فقط', en: 'Only to fly in outer space' },
        ],
        correctIndex: 0,
        explanation: {
          ar: 'الشكل البشري يسمح للروبوت بصعود الدرج واستخدام الأدوات والتواصل الطبيعي معنا.',
          en: 'Human proportions allow robots to climb stairs, reach shelves, and interact naturally.',
        },
      },
      {
        id: 'd2-q2',
        prompt: {
          ar: 'ما العنصر الذي يمنح الروبوت الطاقة اللازمة للحركة؟',
          en: 'What component supplies power to the robot’s motors and brain?',
        },
        options: [
          { ar: 'حزمة البطارية الذكية', en: 'Smart lithium battery core' },
          { ar: 'عدسة الكاميرا', en: 'Camera lens' },
          { ar: 'غطاء الرأس', en: 'Head cover' },
        ],
        correctIndex: 0,
        explanation: {
          ar: 'البطارية هي قلب الطاقة الذي يغذي المعالج والمحركات والحساسات.',
          en: 'The battery pack powers the AI computer, sensors, and all joint motors.',
        },
      },
      {
        id: 'd2-q3',
        prompt: {
          ar: 'ماذا نسمي المحركات الدقيقة التي تحرك مفاصل الروبوت بزوايا محددة؟',
          en: 'What are the precision motors that rotate robot joints to exact angles called?',
        },
        options: [
          { ar: 'المحركات المؤازرة (Servo Motors)', en: 'Servo Motors' },
          { ar: 'مكبرات الصوت', en: 'Speakers' },
          { ar: 'مصابيح الإضاءة', en: 'LED lamps' },
        ],
        correctIndex: 0,
        explanation: {
          ar: 'المحركات المؤازرة تتحكم في زاوية كل مفصل بدقة عالية.',
          en: 'Servo motors control exact joint rotation angles with built-in feedback.',
        },
      },
    ],
    xpReward: 130,
    published: true,
  },
  {
    day: 3,
    slug: 'robot-vision-teach-to-see',
    title: {
      ar: 'رؤية الروبوت: علّم الروبوت كيف يرى',
      en: 'Robot Vision: Teach the Robot to See',
    },
    subtitle: {
      ar: 'أساسيات الرؤية الحاسوبية وتمييز الألوان والأشكال والأجسام',
      en: 'Computer Vision basics: pixels, shapes, colors, and object detection',
    },
    durationHours: 3,
    practicalPercent: 75,
    pillar: 'ai',
    objectives: [
      { ar: 'فهم كيف يحول الروبوت الصورة إلى نقاط رقمية (بيكسل)', en: 'Understand how robots convert camera images into digital pixels' },
      { ar: 'تطبيق نشاط التعرف البصري على الأجسام عبر وضع الواقع المعزز', en: 'Practice AR Object Recognition in our interactive module' },
      { ar: 'التعرف على أهمية الإضاءة وزاوية الكاميرا في دقة الرؤية', en: 'Learn why lighting and camera angles affect recognition accuracy' },
    ],
    introduction: {
      level1: {
        ar: 'عيون الروبوت هي كاميرات صغيرة تلتقط الصور بسرعة، ثم يبحث الذكاء الاصطناعي عن الألوان والأشكال ليعرف هل أمامه تفاحة أم كتاب!',
        en: 'Robot eyes are tiny cameras! The AI looks for shapes and colors to tell if it sees an apple, a ball, or a book.',
      },
      level2: {
        ar: 'الرؤية الحاسوبية تحلل شبكة الألوان (RGB) والحدود لتتعرف على الوجوه وإشارات المرور والعقبات في طريق الروبوت.',
        en: 'Computer vision scans pixel grids, edges, and color patterns to recognize objects, signs, and obstacles.',
      },
      level3: {
        ar: 'نستكشف كيف تتدرب نماذج التصنيف البصري على آلاف الأمثلة المصنفة لتحديد الأجسام مع درجة ثقة (Confidence Score).',
        en: 'Explore how vision neural networks train on labeled image datasets and output bounding boxes with confidence scores.',
      },
    },
    lessonBlocks: [
      {
        id: 'd3-b1',
        heading: { ar: 'من الكاميرا إلى الفهم البصري', en: 'From Camera Lens to Understanding' },
        body: {
          ar: 'الكاميرا وحدها تلتقط الألوان فقط؛ لكن الرؤية الحاسوبية هي التي تمنح الصورة معنى وتخبر الروبوت أن هذا الجسم عبارة عن كوب ماء أو عائق يجب تجنبه.',
          en: 'A camera alone only records light; computer vision adds meaning so the robot recognizes a cup, a student waving, or an obstacle ahead.',
        },
        interactivePrompt: {
          ar: 'جرب وضع التعرف البصري في وحدة الواقع المعزز (AR) وشاهد كيف يحدد الروبوت الأجسام.',
          en: 'Try the AR Object Recognition detector inside the 3D/AR Explorer to see live detection boxes.',
        },
      },
    ],
    practicalChallenge: {
      title: { ar: 'تحدي مدرب الرؤية الذكية', en: 'Smart Vision Trainer Challenge' },
      instructions: {
        ar: 'قم بتشغيل محاكي التعرف البصري بالواقع المعزز واختبر 3 أجسام مختلفة وسجل نسبة الثقة لكل جسم.',
        en: 'Run the AR Object Recognition mode, scan 3 classroom items, and review how sensors identify shape and color.',
      },
      steps: [
        { ar: 'افتح وحدة الواقع المعزز والأشعة السينية', en: 'Open the 3D X-Ray & AR Robotics studio' },
        { ar: 'اختر وضع التعرف على الأجسام (AR Vision)', en: 'Switch to AR Object Recognition mode' },
        { ar: 'قم بمسح جسمين على الأقل لملاحظة المربعات الإرشادية', en: 'Scan at least two objects to observe detection overlays' },
      ],
      xpReward: 100,
    },
    quiz: [
      {
        id: 'd3-q1',
        prompt: { ar: 'ما المكون الذي يلتقط الصور للروبوت؟', en: 'Which part captures visual images for the robot?' },
        options: [
          { ar: 'الكاميرا البصرية', en: 'Optical camera sensor' },
          { ar: 'مكبر الصوت', en: 'Speaker' },
          { ar: 'العجلات', en: 'Wheels' },
        ],
        correctIndex: 0,
        explanation: { ar: 'الكاميرا تلتقط الضوء والصور وترسلها إلى معالج الرؤية.', en: 'Cameras capture light and images for the vision processor.' },
      },
      {
        id: 'd3-q2',
        prompt: { ar: 'من ماذا تتكون الصورة الرقمية التي يقرأها الروبوت؟', en: 'What tiny units make up every digital image a robot reads?' },
        options: [
          { ar: 'نقاط لونية صغيرة تسمى بيكسل (Pixels)', en: 'Tiny color squares called Pixels' },
          { ar: 'موجات صوتية فقط', en: 'Sound waves only' },
          { ar: 'أسلاك نحاسية', en: 'Copper wires' },
        ],
        correctIndex: 0,
        explanation: { ar: 'كل صورة رقمية تتكون من شبكة من البيكسلات يحللها الذكاء الاصطناعي.', en: 'Digital images are grids of pixels analyzed by vision models.' },
      },
      {
        id: 'd3-q3',
        prompt: { ar: 'لماذا تساعد الإضاءة الجيدة كاميرا الروبوت؟', en: 'Why does good lighting help a robot’s camera?' },
        options: [
          { ar: 'تجعل الألوان والحواف أوضح للتمييز الدقيق', en: 'It makes colors and object edges clearer for accurate detection' },
          { ar: 'تزيد وزن الروبوت', en: 'It makes the robot heavier' },
          { ar: 'توقف المحركات', en: 'It stops the motors' },
        ],
        correctIndex: 0,
        explanation: { ar: 'الإضاءة الواضحة تقلل الضوضاء البصرية وتزيد دقة التعرف.', en: 'Clear lighting improves contrast and boosts object detection accuracy.' },
      },
    ],
    xpReward: 140,
    published: true,
  },
  {
    day: 4,
    slug: 'robot-hearing-robot-says',
    title: { ar: 'سمع الروبوت: الروبوت يتحدث ويسمع', en: 'Robot Hearing: Robot Says' },
    subtitle: { ar: 'تحويل الصوت إلى نص والرد الصوتي الذكي بالعربية والإنجليزية', en: 'Speech-to-Text, Natural Language, and Bilingual Text-to-Speech' },
    durationHours: 3,
    practicalPercent: 70,
    pillar: 'robotics',
    objectives: [
      { ar: 'فهم دور الميكروفون في التقاط الموجات الصوتية', en: 'Learn how microphone arrays capture sound waves' },
      { ar: 'تجربة المحادثة الصوتية الثنائية اللغة مع المساعد الروبوتي الآمن', en: 'Practice bilingual voice conversations with the safe AI Robot Tutor' },
      { ar: 'تطبيق لعبة الأوامر الصوتية (الروبوت يقول)', en: 'Design safe, clear voice commands in a "Robot Says" activity' },
    ],
    introduction: {
      level1: {
        ar: 'كيف يسمعنا الروبوت عندما نقول له "مرحباً"؟ يستخدم ميكروفونات دقيقة تحول صوتنا إلى كلمات يفهمها ثم يرد علينا بصوت ودود!',
        en: 'How does a robot hear you say "Hello"? Its microphones turn your voice into words it understands, and its speaker replies politely!',
      },
      level2: {
        ar: 'يمر الصوت بثلاث مراحل: تحويل الكلام إلى نص (STT)، ثم فهم المعنى بالذكاء الاصطناعي، ثم تحويل الرد إلى صوت (TTS).',
        en: 'Robot conversation uses three steps: Speech-to-Text (STT), AI comprehension, and Text-to-Speech (TTS).',
      },
      level3: {
        ar: 'نستكشف معالجة اللغة الطبيعية ثنائية اللغة (العربية والإنجليزية) وكيف نضع قواعد أمان لحماية الأطفال أثناء الحوار الصوتي.',
        en: 'Explore bilingual Arabic/English natural language processing and child-safe conversational guardrails.',
      },
    },
    lessonBlocks: [
      {
        id: 'd4-b1',
        heading: { ar: 'رحلة صوتك داخل الروبوت', en: 'Your Voice’s Journey Inside a Robot' },
        body: {
          ar: 'عندما تتحدث، يلتقط الميكروفون الاهتزازات الصوتية، فيحولها النظام إلى نص مكتوب، ويفكر الذكاء الاصطناعي في إجابة علمية مناسبة لعمرك، ثم ينطقها مكبر الصوت.',
          en: 'When you speak, the microphone captures vibrations, converts speech to text, the AI crafts a safe educational reply, and the speaker speaks it aloud.',
        },
        interactivePrompt: {
          ar: 'انتقل إلى وحدة المحادثة الصوتية واسأل الروبوت: لماذا تحتاج الروبوتات إلى الحساسات؟',
          en: 'Open the AI Voice Assistant and ask: Why do robots need sensors?',
        },
      },
    ],
    practicalChallenge: {
      title: { ar: 'تحدي حوار الروبوت ثنائي اللغة', en: 'Bilingual Voice Dialogue Challenge' },
      instructions: {
        ar: 'وجّه سؤالاً صوتياً أو مكتوباً للمساعد الروبوتي بالعربية وسؤالاً آخر بالإنجليزية واستمع للإجابة الصوتية.',
        en: 'Ask the AI Robot Tutor one question in Arabic and one in English, then play back its spoken response.',
      },
      steps: [
        { ar: 'افتح وحدة المحادثة الصوتية الذكية', en: 'Open the AI Voice Conversation module' },
        { ar: 'اضغط على زر التحدث أو اختر سؤالاً مقترحاً', en: 'Tap the microphone or pick a suggested STEM question' },
        { ar: 'اضغط على زر الاستماع لتشغيل الصوت الروبوتي', en: 'Tap Listen to hear the Text-to-Speech reply' },
      ],
      xpReward: 100,
    },
    quiz: [
      {
        id: 'd4-q1',
        prompt: { ar: 'ماذا تعني عملية Speech-to-Text (STT)؟', en: 'What does Speech-to-Text (STT) do?' },
        options: [
          { ar: 'تحويل الكلام المنطوق إلى نص مكتوب يفهمه الروبوت', en: 'Converts spoken voice into text the robot can process' },
          { ar: 'شحن بطارية الروبوت', en: 'Charges the robot battery' },
          { ar: 'تحريك العجلات للخلف', en: 'Moves the robot backward' },
        ],
        correctIndex: 0,
        explanation: { ar: 'تقنية STT تحول صوتك إلى كلمات نصية دقيقة.', en: 'STT transcribes your voice into words for the AI brain.' },
      },
      {
        id: 'd4-q2',
        prompt: { ar: 'أي جزء يسمح للروبوت بالتحدث إليك بصوت مسموع؟', en: 'Which part lets the robot speak back aloud?' },
        options: [
          { ar: 'مكبر الصوت مع تقنية Text-to-Speech', en: 'Speaker powered by Text-to-Speech' },
          { ar: 'حساس الحرارة', en: 'Temperature sensor' },
          { ar: 'مستشعر المسافة', en: 'Distance sensor' },
        ],
        correctIndex: 0,
        explanation: { ar: 'تقنية TTS تحول الإجابة النصية إلى صوت واضح عبر مكبر الصوت.', en: 'Text-to-Speech synthesizes voice output through the speaker.' },
      },
      {
        id: 'd4-q3',
        prompt: { ar: 'ما هي القاعدة الذهبية للسلامة عند التحدث مع المساعد الذكي؟', en: 'What is a key safety rule when talking to an AI assistant?' },
        options: [
          { ar: 'عدم مشاركة كلمات المرور أو العنوان المنزلي الخاص', en: 'Never share passwords or private home addresses' },
          { ar: 'الصراخ بصوت مرتفع جداً', en: 'Shouting as loudly as possible' },
          { ar: 'فصل الإنترنت دائماً', en: 'Never asking science questions' },
        ],
        correctIndex: 0,
        explanation: { ar: 'حماية الخصوصية الشخصية جزء أساسي من المواطنة الرقمية الآمنة.', en: 'Protecting personal privacy keeps AI learning safe for every child.' },
      },
    ],
    xpReward: 140,
    published: true,
  },
  {
    day: 5,
    slug: 'robots-that-help-design-friend',
    title: { ar: 'روبوتات تساعد الناس: صمم صديقك الروبوت', en: 'Robots That Help: Design Your Robot Friend' },
    subtitle: { ar: 'استخدم مختبر الإبداع لتصميم روبوت يحل حاجة يومية', en: 'Use the Creativity Lab to design a helpful companion robot' },
    durationHours: 3,
    practicalPercent: 80,
    pillar: 'creativity',
    objectives: [
      { ar: 'استكشاف دور الروبوتات في المستشفيات والمدارس والبيئة', en: 'Explore how robots help in hospitals, schools, and sustainability' },
      { ar: 'تصميم روبوت افتراضي متكامل في مختبر الإبداع', en: 'Build a complete virtual robot inside the Creativity Lab' },
      { ar: 'مشاركة تصميم الروبوت مع المعلم للحصول على تقييم', en: 'Share your saved robot design with your teacher for review' },
    ],
    introduction: {
      level1: {
        ar: 'اليوم أنت المصمم! اختر ألوان روبوتك وشخصيته وحساساته في مختبر الإبداع ليكون أفضل مساعد للطلاب أو العائلة.',
        en: 'Today you are the inventor! Pick your robot’s colors, personality, and sensors in the Creativity Lab.',
      },
      level2: {
        ar: 'كل ميزة تضيفها لروبوتك يجب أن تخدم هدفاً واضحاً: إذا كان يساعد في الحديقة فماذا يحتاج من حساسات؟',
        en: 'Every part you choose should match your robot’s mission: what sensors does a school-garden helper need?',
      },
      level3: {
        ar: 'صمّم مواصفات هندسية متوازنة تجمع بين الوظيفة والقدرات والطاقة، وشارك المشروع مع معلمك لتقييم الابتكار.',
        en: 'Balance functional specs, sensor payloads, and user-centered design, then submit your prototype to your teacher.',
      },
    },
    lessonBlocks: [
      {
        id: 'd5-b1',
        heading: { ar: 'التصميم المتمحور حول الإنسان', en: 'Human-Centered Robot Design' },
        body: {
          ar: 'أفضل الروبوتات هي التي تبدأ بسؤال: من سأساعد اليوم؟ ثم تختار الحساسات والقدرات التي تجعل حياة الناس أسهل وأكثر سعادة.',
          en: 'Great robots start with empathy: who am I helping today? From there, choose the sensors, body, and personality that serve them best.',
        },
        interactivePrompt: {
          ar: 'افتح مختبر الإبداع الآن وابتكر روبوتك الأول واحفظه في مشاريعي!',
          en: 'Open the Creativity Lab now, build your custom robot, and save it to My Projects!',
        },
      },
    ],
    practicalChallenge: {
      title: { ar: 'تحدي مختبر الإبداع', en: 'Creativity Lab Prototype Challenge' },
      instructions: {
        ar: 'صمم روبوتاً في مختبر الإبداع، اختر له 3 حساسات على الأقل، ثم احفظه وشاركه مع المعلم.',
        en: 'Create a custom robot in the Creativity Lab with at least 3 sensors, save it, and share it with your teacher.',
      },
      steps: [
        { ar: 'افتح مختبر الإبداع واختر اسم ومظهر الروبوت', en: 'Open the Creativity Lab and pick your robot’s name & look' },
        { ar: 'حدد الحساسات والقدرات والهدف الإنساني', en: 'Select sensors, abilities, and helpful purpose' },
        { ar: 'اضغط حفظ ومشاركة مع المعلم', en: 'Click Save & Share with Teacher' },
      ],
      xpReward: 120,
    },
    quiz: [
      {
        id: 'd5-q1',
        prompt: { ar: 'ما أول خطوة قبل اختيار أجزاء روبوت مساعد جديد؟', en: 'What is the first step before picking parts for a helper robot?' },
        options: [
          { ar: 'تحديد المشكلة أو الأشخاص الذين سيساعدهم الروبوت', en: 'Identifying who the robot will help and what problem it solves' },
          { ar: 'اختيار أغلى لون فقط', en: 'Picking the most expensive paint only' },
          { ar: 'تجاهل الحساسات', en: 'Skipping all sensors' },
        ],
        correctIndex: 0,
        explanation: { ar: 'فهم الهدف والمستخدم يحدد المكونات الصحيحة للروبوت.', en: 'Understanding the purpose and users guides every engineering decision.' },
      },
      {
        id: 'd5-q2',
        prompt: { ar: 'أي حساس يحتاجه روبوت يساعد في إرشاد الزوار داخل مستشفى؟', en: 'Which sensors help a hospital guide robot navigate safely?' },
        options: [
          { ar: 'كاميرا وحساس المسافة لتجنب الاصطدام', en: 'Camera and ultrasonic distance sensors to avoid obstacles' },
          { ar: 'عدم استخدام أي حساسات', en: 'No sensors at all' },
          { ar: 'مروحة ورقية', en: 'A paper fan' },
        ],
        correctIndex: 0,
        explanation: { ar: 'الكاميرا وحساسات المسافة تحافظ على سلامة الزوار والروبوت.', en: 'Vision and distance sensors keep visitors and the robot safe.' },
      },
      {
        id: 'd5-q3',
        prompt: { ar: 'كيف يستفيد المصمم من مشاركة مشروعه مع المعلم؟', en: 'Why is sharing your robot design with your teacher valuable?' },
        options: [
          { ar: 'للحصول على ملاحظات بنّاءة لتحسين الفكرة', en: 'To receive constructive feedback and improve the design' },
          { ar: 'لحذف المشروع', en: 'To erase the project' },
          { ar: 'لإيقاف التعلم', en: 'To stop learning' },
        ],
        correctIndex: 0,
        explanation: { ar: 'الملاحظات والتطوير المستمر هما سر كل ابتكار ناجح.', en: 'Feedback and iteration are at the heart of real engineering.' },
      },
    ],
    xpReward: 150,
    published: true,
  },
  {
    day: 6,
    slug: 'how-robots-learn-teach-robot',
    title: { ar: 'كيف تتعلم الروبوتات؟ علّم الروبوت', en: 'How Robots Learn: Teach the Robot' },
    subtitle: { ar: 'التعلم من الأمثلة والبيانات والتغذية الراجعة', en: 'Learning from examples, training data, and positive feedback' },
    durationHours: 3,
    practicalPercent: 70,
    pillar: 'ai',
    objectives: [
      { ar: 'فهم مفهوم البيانات التدريبية (Training Data) بأمثلة ممتعة', en: 'Understand training data with fun, everyday examples' },
      { ar: 'استكشاف لماذا تؤدي الأمثلة المتنوعة إلى روبوت أذكى وأكثر عدلاً', en: 'Learn why diverse examples build smarter, fairer AI models' },
      { ar: 'إكمال مهمة المختبر الافتراضي للذكاء الاصطناعي', en: 'Complete the Virtual AI Laboratory VR mission' },
    ],
    introduction: {
      level1: {
        ar: 'مثلما تتعلم التعرف على القطط والكلاب برؤية صور كثيرة، يتعلم الروبوت أيضاً من الأمثلة التي نقدمها له!',
        en: 'Just like you learn to recognize cats and dogs by seeing many pictures, robots learn from examples we teach them!',
      },
      level2: {
        ar: 'التعلم الآلي يعني أن الروبوت يكتشف القواعد بنفسه من البيانات بدلاً من كتابة كل قاعدة يدوياً.',
        en: 'Machine learning lets a robot discover patterns from examples instead of having every rule typed by hand.',
      },
      level3: {
        ar: 'سنتعرف على التعلم المُوجَّه (Supervised Learning) والتعلم بالتعزيز وكيف نتجنب تحيز البيانات.',
        en: 'Explore supervised learning, reinforcement feedback loops, and why balanced datasets prevent AI bias.',
      },
    },
    lessonBlocks: [
      {
        id: 'd6-b1',
        heading: { ar: 'أمثلة جيدة = روبوت ذكي', en: 'Quality Examples = Smart Robot' },
        body: {
          ar: 'إذا درّبت روبوتك على صور تفاح أحمر فقط، فقد لا يتعرف على التفاح الأخضر! لذلك نقدم له أمثلة متنوعة ومنظمة ليتعلم بدقة.',
          en: 'If you only train a robot on red apples, it might miss green apples! Giving diverse, well-labeled examples makes AI accurate and fair.',
        },
        interactivePrompt: {
          ar: 'انتقل إلى وحدة الواقع الافتراضي وجرب مهمة مختبر الذكاء الاصطناعي الافتراضي!',
          en: 'Head to the Virtual Reality Missions module and try the Virtual AI Laboratory!',
        },
      },
    ],
    practicalChallenge: {
      title: { ar: 'تحدي تدريب نموذج التصنيف', en: 'Training Dataset Balance Challenge' },
      instructions: {
        ar: 'أكمل مهمة مختبر الذكاء الاصطناعي في بيئة الواقع الافتراضي وساعد الروبوت في اختيار بيانات التدريب الصحيحة.',
        en: 'Complete the Virtual AI Laboratory mission inside the VR module by selecting balanced training sets.',
      },
      steps: [
        { ar: 'افتح وحدة بيئات الواقع الافتراضي (VR)', en: 'Open the VR Learning Environments module' },
        { ar: 'اختر بيئة: مختبر الذكاء الاصطناعي الافتراضي', en: 'Launch the Virtual AI Laboratory mission' },
        { ar: 'أجب عن جميع المهام للحصول على نقاط XP', en: 'Complete all mission steps to earn XP' },
      ],
      xpReward: 110,
    },
    quiz: [
      {
        id: 'd6-q1',
        prompt: { ar: 'كيف يتعلم الروبوت التمييز بين المواد القابلة لإعادة التدوير؟', en: 'How does an AI robot learn to sort recyclable items?' },
        options: [
          { ar: 'بالتدرب على أمثلة وصور متنوعة ومصنفة', en: 'By training on diverse, labeled examples' },
          { ar: 'بالتخمين العشوائي دائماً', en: 'By guessing randomly forever' },
          { ar: 'بدون أي بيانات', en: 'Without any examples or data' },
        ],
        correctIndex: 0,
        explanation: { ar: 'الأمثلة المتنوعة والمصنفة هي أساس التعلم الآلي الناجح.', en: 'Diverse labeled examples are the foundation of machine learning.' },
      },
      {
        id: 'd6-q2',
        prompt: { ar: 'ماذا يحدث إذا كانت أمثلة التدريب ناقصة أو من نوع واحد فقط؟', en: 'What happens if training examples only show one type of object?' },
        options: [
          { ar: 'يخطئ الروبوت عندما يرى أشكالاً جديدة مختلفة', en: 'The robot makes mistakes on new variations' },
          { ar: 'يصبح الروبوت أسرع في الجري', en: 'The robot runs faster' },
          { ar: 'تمتلئ البطارية تلقائياً', en: 'The battery recharges automatically' },
        ],
        correctIndex: 0,
        explanation: { ar: 'تنوع البيانات يساعد النموذج على التعميم والتصرف بذكاء.', en: 'Diverse datasets help AI generalize to new real-world situations.' },
      },
      {
        id: 'd6-q3',
        prompt: { ar: 'ما دور التغذية الراجعة في التعلم بالتعزيز؟', en: 'What role does feedback play in reinforcement learning?' },
        options: [
          { ar: 'مكافأة القرارات الصحيحة لتحسين الأداء في المحاولة التالية', en: 'Rewarding good decisions so the robot improves next time' },
          { ar: 'إطفاء الشاشة', en: 'Turning off the display' },
          { ar: 'تغيير اسم الروبوت', en: 'Renaming the robot' },
        ],
        correctIndex: 0,
        explanation: { ar: 'المكافآت الرقمية توجه الروبوت لاكتشاف أفضل استراتيجية.', en: 'Rewards guide the robot to discover better strategies over time.' },
      },
    ],
    xpReward: 150,
    published: true,
  },
  {
    day: 7,
    slug: 'robot-movement-challenge',
    title: { ar: 'حركة الروبوت: تحدي المسار والعقبات', en: 'Robot Movement: Movement Challenge' },
    subtitle: { ar: 'برمجة خطوات الحركة وتجنب العقبات بذكاء', en: 'Path planning, motor coordination, and obstacle avoidance' },
    durationHours: 3,
    practicalPercent: 75,
    pillar: 'robotics',
    objectives: [
      { ar: 'تخطيط سلسلة أوامر حركة دقيقة (تقدم، دوران، توقف)', en: 'Plan sequential motion commands (forward, turn, stop)' },
      { ar: 'استخدام حساسات المسافة لتجنب العقبات', en: 'Use ultrasonic distance sensors to navigate safely' },
      { ar: 'إكمال مهمة مضمار العقبات أو مهمة المريخ في الواقع الافتراضي', en: 'Complete the Robot Obstacle Course or Mars Mission VR challenge' },
    ],
    introduction: {
      level1: {
        ar: 'هيا نوجّه الروبوت خطوة بخطوة! يجب أن نعطيه أوامر واضحة ومرتبة حتى يصل إلى الهدف دون أن يصطدم بأي عائق.',
        en: 'Let us guide our robot step by step! Clear, ordered instructions help it reach the goal without bumping into obstacles.',
      },
      level2: {
        ar: 'سنتعلم كيف تتحول خوارزمية المسار إلى نبضات دقيقة للمحركات مع قراءة مستمرة من حساس المسافة الأمامي.',
        en: 'Learn how path algorithms translate into motor commands while checking live distance-sensor readings.',
      },
      level3: {
        ar: 'نصمم منطق الملاحة الذاتية (Autonomous Navigation) ونتعرف على طبقة التكامل مع الروبوتات البشرية الحقيقية.',
        en: 'Design autonomous navigation logic and explore the extensible architecture for physical humanoid robot commands.',
      },
    },
    lessonBlocks: [
      {
        id: 'd7-b1',
        heading: { ar: 'التسلسل المنطقي للأوامر الحركية', en: 'Sequencing Motion Commands' },
        body: {
          ar: 'الروبوت ينفذ الأوامر بدقة وبالترتيب. إذا واجه عائقاً على مسافة أقل من 30 سم، يعطيه الحساس إشارة للتوقف والالتفاف نحو المسار المفتوح.',
          en: 'Robots follow commands in exact sequence. When a distance sensor detects an obstacle closer than 30 cm, the control loop pauses and steers clear.',
        },
        interactivePrompt: {
          ar: 'جرّب تحدي مضمار العقبات في الواقع الافتراضي أو اختبر أوامر الحركة في وحدة تكامل الروبوت!',
          en: 'Try the VR Obstacle Course or inspect the Hardware Command Console!',
        },
      },
    ],
    practicalChallenge: {
      title: { ar: 'تحدي اجتياز مضمار العقبات', en: 'Obstacle Course Navigation Challenge' },
      instructions: {
        ar: 'أكمل مهمة مضمار العقبات في وحدة الواقع الافتراضي مع اختيار قرارات الملاحة الصحيحة.',
        en: 'Complete the VR Robot Obstacle Course mission by choosing the safest autonomous maneuvers.',
      },
      steps: [
        { ar: 'افتح وحدة الواقع الافتراضي (VR)', en: 'Open VR Missions' },
        { ar: 'اختر بيئة: مضمار عقبات الروبوت', en: 'Select Robot Obstacle Course' },
        { ar: 'أكمل التحدي وراقب ترتيبك في لوحة الصدارة', en: 'Finish the mission and check the class leaderboard' },
      ],
      xpReward: 120,
    },
    quiz: [
      {
        id: 'd7-q1',
        prompt: { ar: 'أي حساس يقيس المسافة بين الروبوت والجدار أمامه؟', en: 'Which sensor measures the distance to a wall ahead?' },
        options: [
          { ar: 'حساس الموجات فوق الصوتية (Ultrasonic)', en: 'Ultrasonic distance sensor' },
          { ar: 'مكبر الصوت الموسيقي', en: 'Music speaker' },
          { ar: 'غطاء البطارية', en: 'Battery door' },
        ],
        correctIndex: 0,
        explanation: { ar: 'يرسل حساس الموجات فوق الصوتية نبضة ويحسب زمن عودتها لمعرفة المسافة.', en: 'Ultrasonic sensors measure how long sound echoes take to bounce back.' },
      },
      {
        id: 'd7-q2',
        prompt: { ar: 'لماذا نرتب أوامر الحركة في تسلسل دقيق؟', en: 'Why does command order matter in robot movement?' },
        options: [
          { ar: 'لأن تغيير الترتيب يأخذ الروبوت إلى مكان مختلف تماماً', en: 'Changing the order sends the robot to a completely different spot' },
          { ar: 'لأن الروبوت لا يقرأ الأوامر', en: 'Because robots ignore order' },
          { ar: 'لزيادة حجم الشاشة', en: 'To make the screen larger' },
        ],
        correctIndex: 0,
        explanation: { ar: 'التفكير الخوارزمي يعتمد على الترتيب المنطقي للخطوات.', en: 'Algorithmic thinking depends on clear, ordered steps.' },
      },
      {
        id: 'd7-q3',
        prompt: { ar: 'ماذا يجب أن يفعل الروبوت البشري إذا رصد شخصاً أمامه فجأة؟', en: 'What should a humanoid robot do if a person steps into its path?' },
        options: [
          { ar: 'التوقف بأمان وإعادة تخطيط المسار', en: 'Stop safely and replan its route' },
          { ar: 'الاستمرار بأقصى سرعة', en: 'Speed up immediately' },
          { ar: 'إغلاق الحساسات', en: 'Turn off its sensors' },
        ],
        correctIndex: 0,
        explanation: { ar: 'السلامة البشرية هي الأولوية الأولى في كل نظام روبوتي.', en: 'Human safety is always priority number one in robotics.' },
      },
    ],
    xpReward: 150,
    published: true,
  },
  {
    day: 8,
    slug: 'ai-creativity-robot-story',
    title: { ar: 'إبداع الذكاء الاصطناعي: اصنع قصة روبوتك', en: 'AI Creativity: Create a Robot Story' },
    subtitle: { ar: 'دمج الخيال والكتابة والواقع المعزز لسرد قصص المستقبل', en: 'Blend imagination, storytelling, and AR to create robot adventures' },
    durationHours: 3,
    practicalPercent: 75,
    pillar: 'creativity',
    objectives: [
      { ar: 'تأليف قصة قصيرة يكون بطلها الروبوت الذي صممته', en: 'Co-create a short adventure starring your custom robot' },
      { ar: 'استخدام الذكاء الاصطناعي كشريك إبداعي دون الاستغناء عن أفكارك', en: 'Use AI as a creative partner while keeping your own ideas central' },
      { ar: 'عرض القصة في وضع قصة الواقع المعزز (AR Robot Story)', en: 'Preview your adventure in the AR Robot Story mode' },
    ],
    introduction: {
      level1: {
        ar: 'اليوم نحول روبوتك إلى بطل قصة ممتعة! أين يعيش؟ ومن يساعد؟ وما المغامرة التي سيخوضها في مدينة المستقبل؟',
        en: 'Today your robot becomes the hero of a story! Where does it live, who does it help, and what adventure happens next?',
      },
      level2: {
        ar: 'نستخدم الذكاء الاصطناعي لتوليد أفكار مساعدة بينما تتحكم أنت في الحبكة والشخصيات والقيم الإيجابية.',
        en: 'Collaborate with AI for brainstorming while you stay the director of the characters, plot, and positive values.',
      },
      level3: {
        ar: 'نتقن السرد القصصي التقني (Tech Storytelling) لتقديم مشروعك الابتكاري بأسلوب مقنع ومُلهم في يوم المعرض.',
        en: 'Master technical storytelling to pitch your robotics innovation clearly and persuasively at Exhibition Day.',
      },
    },
    lessonBlocks: [
      {
        id: 'd8-b1',
        heading: { ar: 'الخيال البشري + أدوات الذكاء الاصطناعي', en: 'Human Imagination + AI Tools' },
        body: {
          ar: 'الذكاء الاصطناعي أداة تساعدك على العصف الذهني، لكن خيالك ومشاعرك وأفكارك هي التي تصنع القصص والاختراعات التي تلهم العالم.',
          en: 'AI is a brainstorming tool, while your imagination, empathy, and original vision bring stories and inventions to life.',
        },
        interactivePrompt: {
          ar: 'اطلب من المساعد الصوتي مساعدتك في كتابة بداية قصة عن روبوتك في القاهرة أو الرياض عام 2040!',
          en: 'Ask the AI Voice Tutor to brainstorm a story opening about your robot in Cairo or Riyadh in 2040!',
        },
      },
    ],
    practicalChallenge: {
      title: { ar: 'تحدي قصة الروبوت بالواقع المعزز', en: 'AR Robot Story Creation Challenge' },
      instructions: {
        ar: 'افتح وضع قصة الروبوت بالواقع المعزز، اختر مشهد المغامرة، ثم استعن بالمساعد الصوتي لتأليف جملة الافتتاح.',
        en: 'Open AR Robot Story mode in the 3D/AR Explorer and craft your hero robot’s opening scene with the AI Tutor.',
      },
      steps: [
        { ar: 'اختر روبوتك من مختبر الإبداع', en: 'Pick your designed robot from Creativity Lab' },
        { ar: 'شغّل مشهد القصة في وحدة الواقع المعزز', en: 'Activate AR Robot Story view' },
        { ar: 'احفظ فكرة القصة لمشاركتها في العرض النهائي', en: 'Save your story pitch for Exhibition Day' },
      ],
      xpReward: 120,
    },
    quiz: [
      {
        id: 'd8-q1',
        prompt: { ar: 'من هو صاحب القرار الإبداعي الأهم عند استخدام الذكاء الاصطناعي في القصص؟', en: 'Who is the true creative director when using AI for stories?' },
        options: [
          { ar: 'الطالب المبتكر بأفكاره وخياله', en: 'The student creator with their own imagination' },
          { ar: 'كابل الكهرباء', en: 'The power cable' },
          { ar: 'لا أحد', en: 'Nobody' },
        ],
        correctIndex: 0,
        explanation: { ar: 'التقنية أداة داعمة والإنسان هو مصدر الإبداع الحقيقي.', en: 'Technology assists, while human creativity leads the story.' },
      },
      {
        id: 'd8-q2',
        prompt: { ar: 'ما الذي يجعل قصة الروبوت ممتعة ومقنعة؟', en: 'What makes a robot story engaging and memorable?' },
        options: [
          { ar: 'تحدٍّ حقيقي يحله الروبوت بالتعاون مع الإنسان', en: 'A real challenge solved through human-robot teamwork' },
          { ar: 'قائمة أرقام عشوائية فقط', en: 'A random list of numbers only' },
          { ar: 'عدم وجود هدف للقصة', en: 'Having no goal at all' },
        ],
        correctIndex: 0,
        explanation: { ar: 'القصص الرائعة تجمع بين المشكلة الإنسانية والحل الذكي.', en: 'Great stories connect a meaningful human need with a clever solution.' },
      },
      {
        id: 'd8-q3',
        prompt: { ar: 'كيف يساعد الواقع المعزز (AR) في عرض قصة روبوتك؟', en: 'How does Augmented Reality (AR) enhance your robot story?' },
        options: [
          { ar: 'يجعل نموذج الروبوت يظهر ثلاثي الأبعاد داخل بيئتك الحقيقية', en: 'It places a 3D robot model right into your real surroundings' },
          { ar: 'يخفي جميع الصور', en: 'It hides all visuals' },
          { ar: 'يوقف الصوت', en: 'It disables audio' },
        ],
        correctIndex: 0,
        explanation: { ar: 'الواقع المعزز يدمج العناصر الرقمية ثلاثية الأبعاد مع العالم الحقيقي.', en: 'AR overlays interactive 3D models directly onto the real world.' },
      },
    ],
    xpReward: 150,
    published: true,
  },
  {
    day: 9,
    slug: 'smart-robot-team-innovation',
    title: { ar: 'مفهوم الروبوت الذكي: مشروع الابتكار الجماعي', en: 'Smart Robot Concept: Team Innovation Project' },
    subtitle: { ar: 'تحديد مشكلة واقعية وبناء خطة مشروع روبوت ذكي كفريق', en: 'Identify a real-world problem and architect a team robotics concept' },
    durationHours: 3,
    practicalPercent: 85,
    pillar: 'teamwork',
    objectives: [
      { ar: 'تحليل مشكلة واقعية في المدرسة أو الحي أو البيئة', en: 'Analyze a real-world problem in your school, city, or environment' },
      { ar: 'تعبئة لوحة بناء مشروع الفريق (المشكلة، الحل، الحساسات، الوظائف)', en: 'Complete the Team Project Builder canvas (Problem, Solution, Sensors, Functions)' },
      { ar: 'إرسال المشروع لتقييم المعلم والاستعداد للعرض', en: 'Submit the team project for teacher rubric evaluation' },
    ],
    introduction: {
      level1: {
        ar: 'العمل الجماعي يجعل أفكارنا أقوى! تعاون مع فريقك في أداة بناء المشاريع لتصميم روبوت يحل مشكلة حقيقية.',
        en: 'Teamwork makes ideas stronger! Collaborate in the Team Project Builder to design a robot that helps your community.',
      },
      level2: {
        ar: 'نحدد الفئة المستفيدة، ونختار الحساسات المناسبة، ونكتب خطة واضحة لكيفية عمل الروبوت خطوة بخطوة.',
        en: 'Define your target users, choose the right sensor suite, and outline how your smart robot operates.',
      },
      level3: {
        ar: 'نبني عرضاً هندسياً متكاملاً يشمل المشكلة والحل والجدوى والأثر المجتمعي ليراجعه المعلم قبل يوم المعرض.',
        en: 'Craft a full engineering concept with problem framing, sensor architecture, and impact pitch for teacher review.',
      },
    },
    lessonBlocks: [
      {
        id: 'd9-b1',
        heading: { ar: 'عناصر مشروع الروبوت الناجح', en: 'Anatomy of a Winning Robotics Project' },
        body: {
          ar: 'يتكون كل مشروع ابتكاري قوي من: مشكلة واضحة، حل عملي، مستخدمين محددين، حساسات مختارة بعناية، وعرض تقديمي موجز.',
          en: 'Every strong innovation defines a clear problem, practical solution, target users, purposeful sensors, and a crisp presentation pitch.',
        },
        interactivePrompt: {
          ar: 'افتح وحدة بناء مشروع الفريق الآن وأرسل مشروعك لتقييم المعلم!',
          en: 'Open the Team Project Builder now and submit your innovation concept to your teacher!',
        },
      },
    ],
    practicalChallenge: {
      title: { ar: 'تحدي تسليم مشروع الفريق', en: 'Team Innovation Submission Challenge' },
      instructions: {
        ar: 'أكمل جميع حقول أداة بناء مشروع الفريق وأرسله ليظهر في لوحة تقييم المعلم.',
        en: 'Fill out all Team Project Builder fields and submit it to your teacher’s evaluation queue.',
      },
      steps: [
        { ar: 'افتح أداة بناء مشروع الفريق', en: 'Open Team Project Builder' },
        { ar: 'اكتب المشكلة والحل واختر الحساسات والوظائف', en: 'Define problem, solution, sensors, and functions' },
        { ar: 'اضغط إرسال المشروع للتقييم', en: 'Submit project for teacher evaluation' },
      ],
      xpReward: 160,
    },
    quiz: [
      {
        id: 'd9-q1',
        prompt: { ar: 'ما أهمية تحديد "الفئة المستفيدة" في مشروع الروبوت؟', en: 'Why is defining "Target Users" essential in a robotics project?' },
        options: [
          { ar: 'لضمان أن تصميم الروبوت يناسب احتياجاتهم الفعلية', en: 'To ensure the robot truly fits their everyday needs' },
          { ar: 'لتأخير المشروع', en: 'To delay the project' },
          { ar: 'لزيادة عدد الصفحات فقط', en: 'Only to add extra text' },
        ],
        correctIndex: 0,
        explanation: { ar: 'معرفة المستخدمين توجه تصميم الواجهة والحساسات والأمان.', en: 'Knowing your users shapes sensors, safety, and usability.' },
      },
      {
        id: 'd9-q2',
        prompt: { ar: 'كيف ينجح الفريق في إنجاز مشروع ابتكاري خلال وقت محدد؟', en: 'How does a student team succeed on a timed robotics project?' },
        options: [
          { ar: 'توزيع الأدوار والاستماع لأفكار كل عضو في الفريق', en: 'Sharing roles and listening to every teammate’s ideas' },
          { ar: 'العمل بدون خطة', en: 'Working with no plan' },
          { ar: 'تجاهل آراء الزملاء', en: 'Ignoring teammates' },
        ],
        correctIndex: 0,
        explanation: { ar: 'التعاون وتكامل المهارات يصنعان أفضل النتائج.', en: 'Collaboration and clear roles unlock every team’s best work.' },
      },
      {
        id: 'd9-q3',
        prompt: { ar: 'ما الغرض من تقييم المعلم للمشروع قبل يوم المعرض؟', en: 'Why does the teacher evaluate the project before Exhibition Day?' },
        options: [
          { ar: 'مساعدة الفريق على صقل العرض وتحسين الفكرة', en: 'To help the team refine their prototype and pitch' },
          { ar: 'إلغاء المعرض', en: 'To cancel the exhibition' },
          { ar: 'حذف الحساسات', en: 'To remove all sensors' },
        ],
        correctIndex: 0,
        explanation: { ar: 'التقييم الإرشادي يرفع جودة المشروع وثقة الطلاب.', en: 'Mentored evaluation boosts project quality and student confidence.' },
      },
    ],
    xpReward: 180,
    published: true,
  },
  {
    day: 10,
    slug: 'exhibition-day-young-innovators',
    title: { ar: 'يوم المعرض: معرض المبتكرين الصغار', en: 'Exhibition Day: Young Innovators Exhibition' },
    subtitle: { ar: 'عرض المشاريع واستلام الشهادة المعتمدة ثنائية اللغة برمز QR', en: 'Showcase your projects and unlock your QR-verified bilingual certificate' },
    durationHours: 3,
    practicalPercent: 90,
    pillar: 'teamwork',
    objectives: [
      { ar: 'تقديم مشروع الابتكار الجماعي بثقة أمام المعلمين وأولياء الأمور', en: 'Present your innovation project confidently to teachers and parents' },
      { ar: 'استعراض إنجازاتك ونقاط الخبرة والشارات المكتسبة', en: 'Review your XP milestones, badges, and virtual prototypes' },
      { ar: 'إصدار وتحميل شهادتك المعتمدة باللغتين العربية والإنجليزية', en: 'Generate and download your verified Arabic & English certificate' },
    ],
    introduction: {
      level1: {
        ar: 'مبارك يا بطل الذكاء الاصطناعي! اليوم تعرض روبوتك وقصتك أمام الجميع وتستلم شهادتك الرسمية!',
        en: 'Congratulations, AI Explorer! Today you showcase your robot and unlock your official graduation certificate!',
      },
      level2: {
        ar: 'أنت الآن مستكشف روبوتات معتمد! استعرض مشروعك وشرحك للحساسات وحمّل شهادتك المزودة برمز التحقق QR.',
        en: 'You are now a certified Robotics Explorer! Showcase your sensor architecture and download your QR-verified certificate.',
      },
      level3: {
        ar: 'في يوم معرض المبتكرين الصغار نحتفي بقادة تقنية المستقبل! قدّم عرضك النهائي واستلم شهادتك المعتمدة من فينتريك.',
        en: 'Welcome to the Young Innovators Exhibition! Present your final pitch and claim your official Fyntric certificate.',
      },
    },
    lessonBlocks: [
      {
        id: 'd10-b1',
        heading: { ar: 'مهارات العرض التقديمي للمبتكر الصغير', en: 'Young Innovator Showcase Skills' },
        body: {
          ar: 'ابدأ بذكر المشكلة التي ألهمتك، ثم اعرض نموذج روبوتك وحساساته، واختم بالأثر الإيجابي الذي سيصنعه في المستقبل.',
          en: 'Start with the real-world problem that inspired you, demonstrate your robot and sensors, and close with the positive impact it creates.',
        },
        interactivePrompt: {
          ar: 'انتقل إلى قسم الشهادات للتحقق من أهليتك وتحميل شهادتك بالعربية والإنجليزية!',
          en: 'Open the Certificates tab to verify eligibility and download your Arabic & English certificate!',
        },
      },
    ],
    practicalChallenge: {
      title: { ar: 'تحدي التخرج وعرض الابتكار', en: 'Exhibition Showcase & Graduation Challenge' },
      instructions: {
        ar: 'راجع عرض مشروعك الجماعي، ثم افتح قسم الشهادات للتحقق من رمز QR الخاص بشهادتك.',
        en: 'Review your team presentation pitch and verify your bilingual certificate QR code in the Certificates module.',
      },
      steps: [
        { ar: 'راجع نقاط الخبرة والشارات المكتسبة', en: 'Review your total XP and earned badges' },
        { ar: 'افتح قسم الشهادات واختر العرض بالعربية أو الإنجليزية', en: 'Open Certificates and preview Arabic & English editions' },
        { ar: 'حمّل أو اطبع الشهادة بصيغة PDF', en: 'Download or print your verified PDF certificate' },
      ],
      xpReward: 200,
    },
    quiz: [
      {
        id: 'd10-q1',
        prompt: { ar: 'ما فائدة رمز QR المطبوع على شهادة فينتريك؟', en: 'What is the purpose of the QR code on a Fyntric certificate?' },
        options: [
          { ar: 'التحقق الفوري من أصالة الشهادة وصحتها إلكترونياً', en: 'Instant digital verification of certificate authenticity' },
          { ar: 'تغيير لون الشهادة فقط', en: 'Only changing the page color' },
          { ar: 'إغلاق المتصفح', en: 'Closing the web browser' },
        ],
        correctIndex: 0,
        explanation: { ar: 'يرتبط رمز QR برمز تحقق فريد يثبت إتمام البرنامج بنجاح.', en: 'Each QR code maps to a unique verification code confirming graduation.' },
      },
      {
        id: 'd10-q2',
        prompt: { ar: 'ما أفضل ترتيب لتقديم مشروعك في يوم المعرض؟', en: 'What is the clearest order for presenting your project?' },
        options: [
          { ar: 'المشكلة ← الحل والروبوت ← الحساسات ← الأثر المستقبلي', en: 'Problem -> Robot Solution -> Sensors -> Future Impact' },
          { ar: 'الخاتمة فقط بدون شرح الفكرة', en: 'Ending without explaining the idea' },
          { ar: 'ذكر الأسعار فقط', en: 'Listing prices only' },
        ],
        correctIndex: 0,
        explanation: { ar: 'التدرج من المشكلة إلى الحل والأثر يجعل الجمهور يفهم قيمة ابتكارك.', en: 'Framing Problem, Solution, Sensors, and Impact makes your pitch shine.' },
      },
      {
        id: 'd10-q3',
        prompt: { ar: 'ماذا تعلمت خلال رحلة الأيام العشرة في منصة فينتريك؟', en: 'What core capabilities did you build across the 10-day Fyntric program?' },
        options: [
          { ar: 'الذكاء الاصطناعي والروبوتات البشرية والرؤية والحساسات والإبداع والعمل الجماعي', en: 'AI, Humanoid Robotics, Vision, Sensors, Creativity, and Teamwork' },
          { ar: 'الحفظ النظري بدون أي تطبيق عملي', en: 'Memorization with zero hands-on projects' },
          { ar: 'استخدام الحاسوب بدون قواعد أمان', en: 'Using computers without safety rules' },
        ],
        correctIndex: 0,
        explanation: { ar: 'أنت الآن جاهز لتكون مبتكراً وقائداً تقنياً للمستقبل!', en: 'You are ready to keep exploring as a Young Technology Leader!' },
      },
    ],
    xpReward: 200,
    published: true,
  },
];

export const ROBOT_COMPONENTS: RobotComponentSpec[] = [
  {
    id: 'head',
    name: { ar: 'الرأس ووحدة المعالجة', en: 'Head & AI Control Unit' },
    category: 'structure',
    summary: {
      ar: 'يضم العقل الإلكتروني للروبوت ويوجه نظره وتفاعله مع الأطفال.',
      en: 'Houses the robot’s vision visor, audio sensors, and expressive display.',
    },
    howItWorks: {
      ar: 'يدور الرأس عبر محركين دقيقين للالتفات يميناً ويساراً وأعلى وأسفل لمتابعة المتحدث بفضل خوارزميات التتبع.',
      en: 'Two compact pan-and-tilt servos turn the head smoothly to face whoever is speaking.',
    },
    humanAnalogy: { ar: 'يشبه رأس الإنسان وعقله المفكر', en: 'Like the human head and brain' },
    funFact: {
      ar: 'يمتلك الرأس شاشة تعبيرية تعرض ابتسامة وعيوناً متفاعلة عند التحدث.',
      en: 'Expressive LED eyes help children feel comfortable and engaged during lessons.',
    },
    quiz: {
      id: 'rc-head',
      prompt: { ar: 'كيف يلتفت رأس الروبوت نحو المتحدث؟', en: 'How does the robot head turn toward a speaker?' },
      options: [
        { ar: 'عبر محركات دقيقة بالرقبة تتبع اتجاه الصوت', en: 'Using neck servo motors guided by sound direction' },
        { ar: 'عن طريق البطارية فقط', en: 'By the battery alone' },
      ],
      correctIndex: 0,
      explanation: { ar: 'تعمل محركات الرقبة مع الميكروفونات لتوجيه الرأس نحو المتحدث.', en: 'Neck servos work with microphones to face the person talking.' },
    },
    cameraFocus: [0, 2.25, 0],
    highlightColor: '#2563EB',
  },
  {
    id: 'camera',
    name: { ar: 'الكاميرا البصرية (الرؤية الحاسوبية)', en: 'Stereo Vision Camera' },
    category: 'perception',
    summary: {
      ar: 'عيون الروبوت التي تلتقط الصور وتتعرف على الوجوه والألوان والأشياء.',
      en: 'The robot’s eyes that capture images to recognize objects, colors, and gestures.',
    },
    howItWorks: {
      ar: 'عدستان رقميتان تحسبان العمق والمسافة وتحللان الإطارات في الوقت الحقيقي عبر الذكاء الاصطناعي.',
      en: 'Dual stereo lenses estimate depth and stream frames to the Computer Vision AI processor.',
    },
    humanAnalogy: { ar: 'تشبه عيني الإنسان في تقدير المسافات والألوان', en: 'Like two human eyes judging depth and color' },
    funFact: {
      ar: 'وجود عدستين يمنح الروبوت رؤية ثلاثية الأبعاد مثل الإنسان تماماً!',
      en: 'Having two camera lenses gives robots 3D depth perception just like humans!',
    },
    quiz: {
      id: 'rc-cam',
      prompt: { ar: 'لماذا يملك الروبوت البشري كاميرتين في الرأس غالباً؟', en: 'Why do many humanoid robots have two cameras in their visor?' },
      options: [
        { ar: 'لقياس العمق والمسافة بدقة ثلاثية الأبعاد', en: 'To measure depth and distance in 3D' },
        { ar: 'للتقاط الموسيقى فقط', en: 'Only to record music' },
      ],
      correctIndex: 0,
      explanation: { ar: 'الرؤية المجسمة (Stereo Vision) تساعد الروبوت على تقدير المسافات.', en: 'Stereo vision compares both images to calculate exact distance.' },
    },
    cameraFocus: [0, 2.28, 0.25],
    highlightColor: '#0EA5E9',
  },
  {
    id: 'microphone',
    name: { ar: 'مصفوفة الميكروفونات', en: 'Microphone Array' },
    category: 'perception',
    summary: {
      ar: 'آذان الروبوت التي تلتقط كلامك بالعربية والإنجليزية وتميز اتجاه الصوت.',
      en: 'The robot’s ears that capture Arabic & English speech and filter classroom noise.',
    },
    howItWorks: {
      ar: 'عدة ميكروفونات صغيرة تعمل معاً لعزل الضوضاء والتركيز على صوت الطفل الذي يسأل.',
      en: 'Multiple tiny microphones use beamforming to focus on the child’s voice and reduce echo.',
    },
    humanAnalogy: { ar: 'تشبه أذني الإنسان في سماع الاتجاهات', en: 'Like human ears locating where sound comes from' },
    funFact: {
      ar: 'تستطيع مصفوفة الميكروفونات تمييز مكان المتحدث خلال أجزاء من الثانية.',
      en: 'Microphone arrays can pinpoint the direction of a voice in milliseconds.',
    },
    quiz: {
      id: 'rc-mic',
      prompt: { ar: 'ما فائدة وجود أكثر من ميكروفون في رأس الروبوت؟', en: 'Why use multiple microphones instead of just one?' },
      options: [
        { ar: 'لعزل الضوضاء وتحديد اتجاه المتحدث بدقة', en: 'To filter noise and detect the speaker’s direction' },
        { ar: 'لإضاءة الغرفة', en: 'To light up the room' },
      ],
      correctIndex: 0,
      explanation: { ar: 'مقارنة وصول الصوت لكل ميكروفون تحدد اتجاه الصوت بدقة.', en: 'Comparing sound arrival times locates who is speaking.' },
    },
    cameraFocus: [0.22, 2.25, 0],
    highlightColor: '#FACC15',
  },
  {
    id: 'sensors',
    name: { ar: 'حساسات الصدر والملاحة', en: 'Ultrasonic & IMU Sensors' },
    category: 'perception',
    summary: {
      ar: 'حساسات المسافة واللمس والتوازن التي تحمي الروبوت وتمنع اصطدامه.',
      en: 'Distance, touch, and gyroscope balance sensors keeping every movement safe.',
    },
    howItWorks: {
      ar: 'يقيس حساس الموجات فوق الصوتية المسافة للأجسام، بينما يراقب الجيروسكوب (IMU) ميل الجسم 200 مرة في الثانية.',
      en: 'Ultrasonic waves measure obstacle distance while the IMU gyroscope checks tilt 200 times per second.',
    },
    humanAnalogy: { ar: 'تشبه حاسة اللمس والتوازن في الأذن الداخلية', en: 'Like touch and inner-ear balance' },
    funFact: {
      ar: 'تعمل حساسات المسافة بنفس فكرة صدى الصوت الذي يستخدمه الدلفين!',
      en: 'Ultrasonic sensors use echolocation—the exact same principle dolphins use!',
    },
    quiz: {
      id: 'rc-sens',
      prompt: { ar: 'أي حساس يحافظ على توازن الروبوت حتى لا يسقط؟', en: 'Which sensor helps a humanoid robot stay balanced?' },
      options: [
        { ar: 'حساس التوازن والجيروسكوب (IMU)', en: 'Gyroscope / IMU balance sensor' },
        { ar: 'شاشة العرض', en: 'LED screen' },
      ],
      correctIndex: 0,
      explanation: { ar: 'الجيروسكوب يرسل قراءات الميل الفورية لتعديل حركة القدمين.', en: 'The IMU detects tilt instantly so leg motors adjust balance.' },
    },
    cameraFocus: [0, 1.55, 0.25],
    highlightColor: '#0284C7',
  },
  {
    id: 'motors',
    name: { ar: 'المحركات المؤازرة الداخلية', en: 'Internal Servo Motors' },
    category: 'motion',
    summary: {
      ar: 'محركات كهربائية ذكية داخل الكتفين والمرفقين والركبتين تصنع الحركة السلسة.',
      en: 'Precision actuators inside shoulders, elbows, hips, and knees that create smooth motion.',
    },
    howItWorks: {
      ar: 'يحتوي كل محرك مؤازر على تروس دقيقة ومشفر زاوية (Encoder) يخبر المعالج بموضعه بالضبط.',
      en: 'Each servo combines a gear train and angle encoder so the AI knows the exact joint angle.',
    },
    humanAnalogy: { ar: 'تشبه العضلات والمفاصل في جسم الإنسان', en: 'Like muscles and joints working together' },
    funFact: {
      ar: 'فعّل وضع الأشعة السينية (X-Ray) لترى المحركات الذهبية تتوهج داخل المفاصل!',
      en: 'Slide X-Ray Mode on to reveal the golden servo actuators glowing inside every joint!',
    },
    quiz: {
      id: 'rc-mot',
      prompt: { ar: 'ماذا يوجد داخل المحرك المؤازر لمعرفة زاوية المفصل بدقة؟', en: 'What inside a servo motor tracks its exact angle?' },
      options: [
        { ar: 'مستشعر زاوية (Encoder)', en: 'Angle position encoder' },
        { ar: 'ميكروفون', en: 'Microphone' },
      ],
      correctIndex: 0,
      explanation: { ar: 'المشفر يعيد قراءة الزاوية الحقيقية لتحقيق حركة دقيقة وآمنة.', en: 'Encoders report exact joint angles back to the controller.' },
    },
    cameraFocus: [0.48, 1.65, 0],
    highlightColor: '#EAB308',
  },
  {
    id: 'arms',
    name: { ar: 'الذراعان واليدان', en: 'Articulated Arms & Grippers' },
    category: 'motion',
    summary: {
      ar: 'تسمح للروبوت بالتلويح وحمل الأدوات المدرسية والتفاعل الودود.',
      en: 'Multi-joint arms and gentle grippers for waving, demonstrating, and carrying tools.',
    },
    howItWorks: {
      ar: 'تجمع بين مفصل الكتف والكوع والمعصم مع حساسات ضغط خفيفة لعدم كسر الأشياء الهشة.',
      en: 'Shoulder, elbow, and wrist actuators pair with force sensors to hold objects gently.',
    },
    humanAnalogy: { ar: 'تشبه الذراعين والكفين لدى الإنسان', en: 'Like human arms and hands' },
    funFact: {
      ar: 'بعض الروبوتات البشرية تستطيع الإمساك ببيضة دون كسرها بفضل حساسات الضغط!',
      en: 'Force-sensing grippers let advanced robots pick up an egg without cracking it!',
    },
    quiz: {
      id: 'rc-arms',
      prompt: { ar: 'كيف يمسك الروبوت كوباً ورقياً دون أن يسحقه؟', en: 'How does a robot hold a paper cup without crushing it?' },
      options: [
        { ar: 'باستخدام حساسات الضغط والقوة في الأصابع', en: 'Using tactile force sensors in its fingers' },
        { ar: 'بإغلاق الكاميرا', en: 'By turning off its camera' },
      ],
      correctIndex: 0,
      explanation: { ar: 'حساسات القوة تضبط قبضة اليد بدقة فائقة.', en: 'Tactile sensors regulate grip force gently.' },
    },
    cameraFocus: [-0.55, 1.35, 0],
    highlightColor: '#1D4ED8',
  },
  {
    id: 'legs',
    name: { ar: 'الساقان والقدمان', en: 'Bipedal Legs & Feet' },
    category: 'motion',
    summary: {
      ar: 'تمنح الروبوت القدرة على الوقوف والمشي والالتفاف بثبات.',
      en: 'Articulated legs and wide stabilizer feet for walking, turning, and steady posture.',
    },
    howItWorks: {
      ar: 'توزع الوزن على مستشعرات ضغط في باطن القدمين لضبط كل خطوة بتوازن تام.',
      en: 'Foot pressure pads monitor weight distribution on every step to keep walking steady.',
    },
    humanAnalogy: { ar: 'تشبه الساقين والقدمين في التوازن والحركة', en: 'Like human legs and feet' },
    funFact: {
      ar: 'المشي على قدمين من أصعب وأروع التحديات الهندسية في عالم الروبوتات!',
      en: 'Walking smoothly on two feet is one of the coolest engineering challenges in robotics!',
    },
    quiz: {
      id: 'rc-legs',
      prompt: { ar: 'ما الذي يساعد قدمي الروبوت على الشعور بالأرض؟', en: 'What helps a humanoid robot’s feet feel the floor?' },
      options: [
        { ar: 'حساسات الضغط في باطن القدم', en: 'Pressure sensors on the soles of the feet' },
        { ar: 'الميكروفون في الرأس', en: 'Head microphone' },
      ],
      correctIndex: 0,
      explanation: { ar: 'تخبر حساسات الضغط المعالج بأي قدم تلامس الأرض الآن.', en: 'Sole pressure sensors tell the controller how weight shifts on each step.' },
    },
    cameraFocus: [0, 0.55, 0],
    highlightColor: '#1E3A8A',
  },
  {
    id: 'body',
    name: { ar: 'الهيكل والجذع الواقي', en: 'Torso Chassis & Armor Shell' },
    category: 'structure',
    summary: {
      ar: 'الإطار الخفيف والقوي الذي يحمي البطارية والمعالج ويربط كل الأجزاء.',
      en: 'Lightweight polycarbonate and aluminum frame protecting core electronics.',
    },
    howItWorks: {
      ar: 'مصمم بحواف ناعمة وآمنة للأطفال مع فتحات تهوية لتبريد المعالج الذكي أثناء العمل.',
      en: 'Rounded child-safe panels shield internal wiring while ventilation channels keep the AI chip cool.',
    },
    humanAnalogy: { ar: 'يشبه الهيكل العظمي والقفص الصدري', en: 'Like the human skeleton and ribcage' },
    funFact: {
      ar: 'يصنع الهيكل من مواد خفيفة مثل الألومنيوم والبولي كربونات ليكون قوياً وسهل الحركة.',
      en: 'Lightweight alloys and smooth polymers keep the robot sturdy yet easy to move.',
    },
    quiz: {
      id: 'rc-body',
      prompt: { ar: 'لماذا تكون حواف هيكل الروبوت التعليمي مستديرة وناعمة؟', en: 'Why does an educational robot shell have smooth rounded edges?' },
      options: [
        { ar: 'لضمان سلامة الأطفال أثناء التفاعل القريب', en: 'To keep children safe during hands-on interaction' },
        { ar: 'لزيادة الوزن فقط', en: 'Only to make it heavier' },
      ],
      correctIndex: 0,
      explanation: { ar: 'تصميم السلامة الجسدية أساسي في روبوتات الفصول الدراسية.', en: 'Child-safe ergonomic shells prevent pinches and bumps.' },
    },
    cameraFocus: [0, 1.45, 0],
    highlightColor: '#3B82F6',
  },
  {
    id: 'battery',
    name: { ar: 'قلب البطارية الذكية', en: 'Smart Power Core Battery' },
    category: 'power',
    summary: {
      ar: 'بطارية ليثيوم آمنة داخل الصدر تزود الروبوت بالطاقة لساعات من التعلم.',
      en: 'Protected rechargeable lithium power core delivering safe energy to every subsystem.',
    },
    howItWorks: {
      ar: 'يراقب نظام إدارة البطارية (BMS) الحرارة ومستوى الشحن تلقائياً لضمان التشغيل الآمن.',
      en: 'A Battery Management System (BMS) continuously monitors temperature and charge for safe operation.',
    },
    humanAnalogy: { ar: 'تشبه الطاقة التي نحصل عليها من الغذاء والقلب', en: 'Like the energy that powers our heart and body' },
    funFact: {
      ar: 'يمكنك رؤية قلب البطارية المتوهج في منتصف الصدر عند تشغيل وضع الأشعة السينية!',
      en: 'Switch on X-Ray Mode to inspect the glowing power core inside the robot’s chest!',
    },
    quiz: {
      id: 'rc-bat',
      prompt: { ar: 'ما وظيفة نظام إدارة البطارية (BMS) داخل الروبوت؟', en: 'What does a Battery Management System (BMS) do?' },
      options: [
        { ar: 'مراقبة الحرارة والشحن لحماية الروبوت والأطفال', en: 'Monitors temperature and charge level for safe operation' },
        { ar: 'التقاط الصور الفوتوغرافية', en: 'Takes photographs' },
      ],
      correctIndex: 0,
      explanation: { ar: 'يحافظ نظام BMS على سلامة البطارية ويطيل عمرها.', en: 'BMS protects against overheating and optimizes battery life.' },
    },
    cameraFocus: [0, 1.38, 0.1],
    highlightColor: '#F59E0B',
  },
];

export const VR_ENVIRONMENTS: VrEnvironmentSpec[] = [
  {
    id: 'ai_lab',
    title: { ar: 'مختبر الذكاء الاصطناعي الافتراضي', en: 'Virtual AI Laboratory' },
    subtitle: { ar: 'تدريب نماذج الرؤية وتصنيف البيانات الذكية', en: 'Train vision models & balance smart datasets' },
    difficulty: 'level1',
    xpReward: 120,
    missionBrief: {
      ar: 'ساعد مساعد المختبر في فرز عينات التدريب لتعليم الروبوت التمييز بين الأشكال الهندسية والأدوات المدرسية.',
      en: 'Help the lab AI sort clean training samples so the robot accurately classifies classroom tools.',
    },
    accentHex: '#1D4ED8',
    tasks: [
      {
        id: 'vr-ai-1',
        prompt: {
          ar: 'الروبوت يخلط بين الكتب الزرقاء والدفاتر الخضراء. ما أفضل حل في المختبر؟',
          en: 'The robot confuses blue books with green notebooks. What is the best fix?',
        },
        options: [
          { ar: 'إضافة 50 صورة واضحة ومتنوعة لكل فئة', en: 'Add 50 clear, diverse labeled photos of both items' },
          { ar: 'إطفاء الكاميرا تماماً', en: 'Turn off the camera completely' },
        ],
        correctIndex: 0,
        feedback: {
          ar: 'رائع! زيادة تنوع البيانات المصنفة رفعت دقة النموذج إلى 96%.',
          en: 'Great choice! Balanced labeled data boosted recognition accuracy to 96%.',
        },
      },
      {
        id: 'vr-ai-2',
        prompt: {
          ar: 'أي مقياس يخبرك بمدى ثقة نموذج الرؤية في إجابته؟',
          en: 'Which indicator shows how sure the vision AI is about a match?',
        },
        options: [
          { ar: 'نسبة الثقة (Confidence Score)', en: 'Confidence Score' },
          { ar: 'وزن البطارية', en: 'Battery weight' },
        ],
        correctIndex: 0,
        feedback: {
          ar: 'ممتاز! نسبة الثقة تساعد المهندسين على اختبار موثوقية الذكاء الاصطناعي.',
          en: 'Spot on! Confidence scores help engineers verify AI reliability.',
        },
      },
    ],
  },
  {
    id: 'humanoid_lab',
    title: { ar: 'مختبر الروبوتات البشرية', en: 'Humanoid Robot Laboratory' },
    subtitle: { ar: 'معايرة المفاصل المؤازرة وتوازن المشي', en: 'Calibrate servo joints & bipedal balance' },
    difficulty: 'level2',
    xpReward: 130,
    missionBrief: {
      ar: 'قم بمعايرة مفاصل الكتف والركبة للروبوت البشري ليتمكن من التلويح وحمل كتاب بثبات.',
      en: 'Calibrate shoulder and knee servo motors so the humanoid robot waves and carries a book steadily.',
    },
    accentHex: '#0284C7',
    tasks: [
      {
        id: 'vr-hum-1',
        prompt: {
          ar: 'يميل الروبوت للأمام قليلاً عند رفع ذراعيه. أي حساس يجب معايرته؟',
          en: 'The humanoid leans forward when raising its arms. Which sensor needs calibration?',
        },
        options: [
          { ar: 'حساس التوازن الجيروسكوبي (IMU)', en: 'IMU Gyroscope Balance Sensor' },
          { ar: 'مكبر الصوت', en: 'Voice Speaker' },
        ],
        correctIndex: 0,
        feedback: {
          ar: 'أحسنت! استعاد الروبوت توازنه الكامل بفضل معايرة الجيروسكوب.',
          en: 'Nicely done! IMU calibration restored rock-steady balance.',
        },
      },
      {
        id: 'vr-hum-2',
        prompt: {
          ar: 'لماذا نضع حداً أقصى لسرعة محركات الذراع في الفصل الدراسي؟',
          en: 'Why do we limit arm servo speed inside a classroom?',
        },
        options: [
          { ar: 'لضمان حركة ناعمة وآمنة بجوار الطلاب', en: 'To ensure smooth, safe motion around students' },
          { ar: 'لمنع الروبوت من الرؤية', en: 'To block the camera view' },
        ],
        correctIndex: 0,
        feedback: {
          ar: 'إجابة مهندس محترف! السلامة الحركية أساس الروبوتات التعليمية.',
          en: 'Pro engineer answer! Controlled speed keeps every classroom interaction safe.',
        },
      },
    ],
  },
  {
    id: 'mars_mission',
    title: { ar: 'مهمة استكشاف المريخ', en: 'Mars Mission' },
    subtitle: { ar: 'توجيه الروبوت وجمع عينات الكوكب الأحمر', en: 'Guide the rover & humanoid team on Mars' },
    difficulty: 'level2',
    xpReward: 150,
    missionBrief: {
      ar: 'انطلق مع الروبوت الفضائي والمركبة الشمسية لجمع صخرة مريخية وتفادي العاصفة الغبارية قرب القبة البحثية.',
      en: 'Partner with your space humanoid and solar rover to collect a rock sample and navigate back to the solar dome.',
    },
    accentHex: '#D97706',
    tasks: [
      {
        id: 'vr-mars-1',
        prompt: {
          ar: 'تستغرق الإشارة من الأرض للمريخ عدة دقائق. كيف يتفادى الروبوت حفرة أمامه؟',
          en: 'Radio signals from Earth take minutes to reach Mars. How does the robot avoid a crater?',
        },
        options: [
          { ar: 'يستخدم الذكاء الاصطناعي المحلي وحساسات المسافة لاتخاذ قرار فوري', en: 'Uses onboard AI and distance sensors to steer autonomously' },
          { ar: 'ينتظر يوماً كاملاً بدون حركة', en: 'Waits an entire day without sensing' },
        ],
        correctIndex: 0,
        feedback: {
          ar: 'بطل الفضاء! الملاحة الذاتية تحمي الروبوتات الفضائية عند تأخر الإشارات.',
          en: 'Space hero! Onboard autonomy protects rovers when communication lags.',
        },
      },
      {
        id: 'vr-mars-2',
        prompt: {
          ar: 'انخفضت طاقة البطارية إلى 20% قرب القبة الشمسية. ما القرار الأذكى؟',
          en: 'Battery drops to 20% near the solar dome. What is the smartest move?',
        },
        options: [
          { ar: 'تفعيل وضع توفير الطاقة والعودة لمنصة الشحن الشمسي', en: 'Switch to low-power mode and return to the solar charger' },
          { ar: 'تشغيل جميع المحركات بأقصى سرعة', en: 'Run every motor at maximum speed' },
        ],
        correctIndex: 0,
        feedback: {
          ar: 'مهمة ناجحة! وصلت العينة بأمان إلى القاعدة البحثية.',
          en: 'Mission accomplished! Sample delivered safely to the Mars dome.',
        },
      },
    ],
  },
  {
    id: 'smart_factory',
    title: { ar: 'المصنع الذكي', en: 'Smart Factory' },
    subtitle: { ar: 'أتمتة الفرز ومراقبة الجودة بالرؤية الحاسوبية', en: 'Quality inspection & collaborative sorting' },
    difficulty: 'level2',
    xpReward: 140,
    missionBrief: {
      ar: 'أدر خط التجميع الصديق للبيئة حيث تتعاون الأذرع الروبوتية مع الرؤية الحاسوبية لفرز المكونات السليمة.',
      en: 'Manage an eco-friendly assembly line where vision cameras and robotic arms sort healthy solar parts.',
    },
    accentHex: '#0F1F4B',
    tasks: [
      {
        id: 'vr-fac-1',
        prompt: {
          ar: 'كيف يكتشف الروبوت قطعة بها خدش بسيط على السير المتحرك؟',
          en: 'How does the factory robot spot a scratched part on a moving conveyor?',
        },
        options: [
          { ar: 'كاميرا عالية الدقة + نموذج رؤية حاسوبية مدرب على الجودة', en: 'High-speed camera + computer vision defect detector' },
          { ar: 'تخمين عشوائي', en: 'Random guessing' },
        ],
        correctIndex: 0,
        feedback: {
          ar: 'دقة مذهلة! تم فرز جميع القطع السليمة بنجاح.',
          en: 'Sharp precision! Quality inspection passed with zero defects.',
        },
      },
    ],
  },
  {
    id: 'future_city',
    title: { ar: 'مدينة المستقبل الذكية', en: 'Future City' },
    subtitle: { ar: 'روبوتات الاستدامة وإدارة الطاقة النظيفة', en: 'Sustainability helpers & clean-energy cities' },
    difficulty: 'level3',
    xpReward: 160,
    missionBrief: {
      ar: 'في مدينة المستقبل العربية الذكية، انشر روبوتات مساعدة لإرشاد الزوار والعناية بالحدائق المعلقة والطاقة الشمسية.',
      en: 'In a sunlit smart city of tomorrow, deploy helper robots to guide visitors and care for sky gardens and solar transit.',
    },
    accentHex: '#059669',
    tasks: [
      {
        id: 'vr-city-1',
        prompt: {
          ar: 'كيف تساعد الروبوتات في ترشيد استهلاك المياه في حدائق المدينة المعلقة؟',
          en: 'How can smart robots save water in Future City sky gardens?',
        },
        options: [
          { ar: 'قياس رطوبة التربة بالحساسات وسقي النباتات عند الحاجة فقط', en: 'Reading soil-moisture sensors and watering only when needed' },
          { ar: 'رش الماء طوال اليوم بلا توقف', en: 'Spraying water continuously all day' },
        ],
        correctIndex: 0,
        feedback: {
          ar: 'مبتكر مستدام! وفّرت المدينة 45% من استهلاك المياه.',
          en: 'Eco innovator! Your smart sensor plan saved 45% water usage.',
        },
      },
    ],
  },
  {
    id: 'obstacle_course',
    title: { ar: 'مضمار عقبات الروبوت', en: 'Robot Obstacle Course' },
    subtitle: { ar: 'تحدي السرعة والملاحة الذاتية الجماعية', en: 'Autonomous speed & team obstacle competition' },
    difficulty: 'level3',
    xpReward: 150,
    missionBrief: {
      ar: 'قد فريقك عبر 3 بوابات ذكية باستخدام قرارات الاستشعار الفوري لتحقيق أعلى نقاط على لوحة الصدارة.',
      en: 'Lead your team through 3 smart gates using live sensor logic to climb the class leaderboard.',
    },
    accentHex: '#2563EB',
    tasks: [
      {
        id: 'vr-obs-1',
        prompt: {
          ar: 'رصد حساس المسافة عائقاً على بعد 25 سم والممر الأيمن مفتوح. ما الأمر الصحيح؟',
          en: 'The front sensor reads an obstacle 25 cm ahead while the right path is clear. Choose the command:',
        },
        options: [
          { ar: 'توقف ← استدر 90 درجة يميناً ← تقدم بحذر', en: 'Stop -> Turn 90° Right -> Advance Safely' },
          { ar: 'تقدم للأمام مباشرة', en: 'Drive straight forward' },
        ],
        correctIndex: 0,
        feedback: {
          ar: 'مناورة مثالية! اجتزت البوابة الأولى بدون أي اصطدام.',
          en: 'Clean maneuver! Cleared Gate 1 with zero collisions.',
        },
      },
      {
        id: 'vr-obs-2',
        prompt: {
          ar: 'الخط الأرضي ينعطف يساراً عند البوابة النهائية. أي حساس يتابع الخط الملون؟',
          en: 'The floor track curves left at the finish gate. Which sensor follows the painted line?',
        },
        options: [
          { ar: 'حساس تتبع الخط بالأشعة تحت الحمراء (IR) أو الكاميرا', en: 'Infrared (IR) line-tracking sensor or vision camera' },
          { ar: 'حساس الصوت فقط', en: 'Sound sensor only' },
        ],
        correctIndex: 0,
        feedback: {
          ar: 'عبور رائع لخط النهاية! تمت إضافة نقاطك للوحة صدارة الفصل.',
          en: 'Finish line crossed! Your score has been posted to the class leaderboard.',
        },
      },
    ],
  },
];

export const HARDWARE_ADAPTER_PROFILES = [
  {
    id: 'ros2-bridge',
    name: { ar: 'جسر ROS 2 المعياري', en: 'ROS 2 WebSocket Bridge' },
    protocol: 'WebSocket / JSON-RPC 2.0',
    status: 'ready_for_sdk_binding',
    capabilities: ['Joint State Telemetry', 'Navigation Waypoints', 'Voice Playback Trigger'],
    note: {
      ar: 'جاهز للربط المعماري — يتطلب تأكيد طراز الروبوت الفعلي وSDK المعتمد قبل التشغيل الميداني.',
      en: 'Architecture ready — requires confirming the target robot model SDK and protocol before physical hardware activation.',
    },
  },
  {
    id: 'vendor-sdk-rest',
    name: { ar: 'واجهة SDK المصنّع عبر REST/gRPC', en: 'Vendor Humanoid SDK Adapter' },
    protocol: 'HTTPS REST / Local LAN Bridge',
    status: 'awaiting_hardware_spec',
    capabilities: ['Gesture Library', 'Speech Queue', 'Battery & Safety Watchdog'],
    note: {
      ar: 'طبقة تجريد مستقلة عن المصنّع تدعم استبدال العتاد دون إعادة بناء المنصة.',
      en: 'Hardware-agnostic abstraction layer allowing any certified humanoid model to plug in without rebuilding the app.',
    },
  },
];
