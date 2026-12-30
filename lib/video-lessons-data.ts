import type { CurriculumDay, VideoLessonSpec } from './types';

export const DEFAULT_VIDEO_LESSONS: Record<number, VideoLessonSpec> = {
  1: {
    title: {
      ar: 'فيديو الدرس الأول: كيف يرى ويفكر الروبوت الذكي؟',
      en: 'Video Lesson 1: How Does a Smart Robot Sense & Think?',
    },
    instructor: {
      ar: 'م. سارة المنصوري · مهندسة الذكاء الاصطناعي',
      en: 'Eng. Sara Al-Mansouri · AI Robotics Instructor',
    },
    durationSec: 180,
    xpReward: 30,
    chapters: [
      {
        id: 'd1-c1',
        title: { ar: 'الإنسان مقابل الروبوت', en: 'Human vs. Robot Thinking' },
        startSec: 0,
        endSec: 45,
        caption: {
          ar: 'الإنسان يستخدم الحواس والعقل للتفكير والشعور، بينما يعتمد الروبوت على الحساسات والمعالج لاتخاذ قرارات دقيقة.',
          en: 'Humans use senses and feelings, while robots combine electronic sensors and a processor to make fast decisions.',
        },
        keyConcept: { ar: 'الإدراك البشري مقابل الإدراك الآلي', en: 'Biological vs. Artificial Sensing' },
        visualTheme: 'ai_brain',
      },
      {
        id: 'd1-c2',
        title: { ar: 'دورة الحساس ← المعالج ← المحرك', en: 'Sense → Think → Act Loop' },
        startSec: 45,
        endSec: 105,
        caption: {
          ar: 'كل روبوت يعمل بثلاث خطوات متتالية: يستقبل البيانات من الحساسات، يحللها في وحدة الذكاء، ثم ينفذ الحركة عبر المحركات.',
          en: 'Every robot runs a 3-step cycle: read data from sensors, process it in the AI brain, and move with motors.',
        },
        keyConcept: { ar: 'حلقة التحكم الذكية', en: 'The Robotics Control Loop' },
        visualTheme: 'humanoid',
      },
      {
        id: 'd1-c3',
        title: { ar: 'أمثلة الذكاء الاصطناعي حولنا', en: 'AI Helpers in Daily Life' },
        startSec: 105,
        endSec: 180,
        caption: {
          ar: 'من المساعد الصوتي إلى الروبوتات التعليمية في الفصول الحديثة، الذكاء الاصطناعي يساعدنا على التعلم وحل المشكلات بأمان.',
          en: 'From voice assistants to classroom humanoid robots, AI helps us explore, learn, and solve problems safely.',
        },
        keyConcept: { ar: 'الاستخدام الآمن للذكاء الاصطناعي', en: 'Safe Everyday AI' },
        visualTheme: 'ai_brain',
      },
    ],
  },
  2: {
    title: {
      ar: 'فيديو الدرس الثاني: تشريح الروبوت البشري ومفاصله',
      en: 'Video Lesson 2: Humanoid Anatomy & Servo Joints',
    },
    instructor: {
      ar: 'م. كريم طارق · أخصائي الروبوتات البشرية',
      en: 'Eng. Karim Tarek · Humanoid Systems Lead',
    },
    durationSec: 180,
    xpReward: 30,
    chapters: [
      {
        id: 'd2-c1',
        title: { ar: 'لماذا نصمم روبوتات بشكل بشري؟', en: 'Why Build Humanoid Robots?' },
        startSec: 0,
        endSec: 60,
        caption: {
          ar: 'الشكل البشري يسمح للروبوت باستخدام الأدوات وصعود السلالم والتفاعل الطبيعي مع الأطفال والمعلمين.',
          en: 'A humanoid body lets robots navigate classrooms, use human tools, and communicate naturally with people.',
        },
        keyConcept: { ar: 'التصميم المحاكي للإنسان', en: 'Bio-Inspired Humanoid Form' },
        visualTheme: 'humanoid',
      },
      {
        id: 'd2-c2',
        title: { ar: 'محركات السيرفو والتوازن', en: 'Servo Motors & Balance' },
        startSec: 60,
        endSec: 120,
        caption: {
          ar: 'محركات السيرفو تعمل كالعضلات الدقيقة، وتستطيع التوقف عند أي زاوية مطلوبة لحفظ توازن الروبوت.',
          en: 'Servo motors act like precision muscles, rotating to exact angles so the robot can wave and walk steadily.',
        },
        keyConcept: { ar: 'درجات الحرية والتوازن', en: 'Degrees of Freedom & Balance' },
        visualTheme: 'motion',
      },
      {
        id: 'd2-c3',
        title: { ar: 'حماية الطاقة والبطارية الذكية', en: 'Smart Power Core Safety' },
        startSec: 120,
        endSec: 180,
        caption: {
          ar: 'بطارية LiFePO4 الذكية تراقب الحرارة والشحن تلقائياً لضمان تشغيل آمن طوال اليوم الدراسي.',
          en: 'A smart LiFePO4 battery monitors temperature and charge automatically for safe classroom operation.',
        },
        keyConcept: { ar: 'إدارة الطاقة الآمنة', en: 'Safe Robotics Power Management' },
        visualTheme: 'humanoid',
      },
    ],
  },
  3: {
    title: {
      ar: 'فيديو الدرس الثالث: الرؤية الحاسوبية — كيف يرى الروبوت؟',
      en: 'Video Lesson 3: Computer Vision — Teaching Robots to See',
    },
    instructor: {
      ar: 'م. سارة المنصوري · مهندسة الذكاء الاصطناعي',
      en: 'Eng. Sara Al-Mansouri · AI Robotics Instructor',
    },
    durationSec: 180,
    xpReward: 30,
    chapters: [
      {
        id: 'd3-c1',
        title: { ar: 'من الصورة إلى البكسلات والأرقام', en: 'From Photos to Pixels & Numbers' },
        startSec: 0,
        endSec: 60,
        caption: {
          ar: 'الكاميرا تحوّل المشهد إلى آلاف المربعات الصغيرة المسماة بكسلات، ويقرأ الذكاء الاصطناعي ألوانها كأرقام.',
          en: 'A robot camera turns images into grids of tiny pixels so AI models can read colors and shapes as numbers.',
        },
        keyConcept: { ar: 'التمثيل الرقمي للصور', en: 'Pixels & Digital Image Matrices' },
        visualTheme: 'vision',
      },
      {
        id: 'd3-c2',
        title: { ar: 'التعرف على الأجسام والألوان', en: 'Object & Color Recognition' },
        startSec: 60,
        endSec: 120,
        caption: {
          ar: 'عندما يرى الروبوت أمثلة كثيرة، يتعلم رسم مربع كشف حول الكتاب أو الكوب أو إشارة التوقف بدقة عالية.',
          en: 'After studying many examples, the robot draws bounding boxes to recognize books, tools, and safety signs.',
        },
        keyConcept: { ar: 'كشف الكائنات والثقة البصرية', en: 'Object Detection & Confidence' },
        visualTheme: 'vision',
      },
      {
        id: 'd3-c3',
        title: { ar: 'الكاميرا المزدوجة وقياس العمق', en: 'Stereo Vision & Depth Sensing' },
        startSec: 120,
        endSec: 180,
        caption: {
          ar: 'تماماً مثل عينيك الاثنتين، تتيح العدستان للروبوت معرفة المسافة الدقيقة قبل الإمساك بأي جسم.',
          en: 'Just like your two eyes, stereo cameras help the robot measure distance before gently picking up an object.',
        },
        keyConcept: { ar: 'إدراك العمق ثلاثي الأبعاد', en: '3D Stereo Depth Perception' },
        visualTheme: 'vision',
      },
    ],
  },
  4: {
    title: {
      ar: 'فيديو الدرس الرابع: السمع الصوتي وفهم لغة الأطفال',
      en: 'Video Lesson 4: Robot Hearing & Speech Understanding',
    },
    instructor: {
      ar: 'د. نادية السيد · خبيرة التفاعل الصوتي',
      en: 'Dr. Nadia El-Sayed · Speech AI Specialist',
    },
    durationSec: 180,
    xpReward: 30,
    chapters: [
      {
        id: 'd4-c1',
        title: { ar: 'كيف تلتقط الميكروفونات الموجات الصوتية', en: 'How Microphones Capture Sound Waves' },
        startSec: 0,
        endSec: 60,
        caption: {
          ar: 'تستخدم الروبوتات مصفوفة ميكروفونات لتحديد اتجاه صوت المتحدث وعزل الضوضاء داخل الفصل الدراسي.',
          en: 'A directional microphone array pinpoints who is speaking and filters out background classroom noise.',
        },
        keyConcept: { ar: 'الموجات الصوتية وعزل الضوضاء', en: 'Sound Waves & Noise Filtering' },
        visualTheme: 'audio',
      },
      {
        id: 'd4-c2',
        title: { ar: 'تحويل الصوت إلى نص وفهم المعنى', en: 'Speech-to-Text & Intent Understanding' },
        startSec: 60,
        endSec: 120,
        caption: {
          ar: 'يحوّل الذكاء الاصطناعي كلامك العربي أو الإنجليزي إلى كلمات، ثم يبحث عن أفضل شرح علمي مناسب لعمرك.',
          en: 'AI converts your Arabic or English speech into text and crafts a clear, age-appropriate STEM explanation.',
        },
        keyConcept: { ar: 'معالجة اللغة الطبيعية للأطفال', en: 'Child-Safe Natural Language AI' },
        visualTheme: 'audio',
      },
      {
        id: 'd4-c3',
        title: { ar: 'النطق الآلي والاستجابة اللطيفة', en: 'Text-to-Speech & Friendly Replies' },
        startSec: 120,
        endSec: 180,
        caption: {
          ar: 'أخيراً ينطق الروبوت الإجابة بصوت واضح مع فلاتر أمان وموافقة ولي الأمر لحماية خصوصية الطفل.',
          en: 'Finally, text-to-speech speaks back clearly while safety filters and parent consent protect every child.',
        },
        keyConcept: { ar: 'أمان المحادثة الصوتية', en: 'Safe Voice Conversation Design' },
        visualTheme: 'audio',
      },
    ],
  },
  5: {
    title: {
      ar: 'فيديو الدرس الخامس: تصميم روبوت صديق يساعد مجتمعك',
      en: 'Video Lesson 5: Designing Helpful Service Robots',
    },
    instructor: {
      ar: 'م. ريم العتيبي · مصممة تجارب الروبوتات',
      en: 'Eng. Reem Al-Otaibi · Robotics UX Designer',
    },
    durationSec: 180,
    xpReward: 30,
    chapters: [
      {
        id: 'd5-c1',
        title: { ar: 'التعاطف وفهم احتياجات المستخدم', en: 'Empathy & Understanding Users' },
        startSec: 0,
        endSec: 60,
        caption: {
          ar: 'كل روبوت رائع يبدأ بسؤال إنساني: من الذي نساعده؟ وما المشكلة اليومية التي نريد تسهيلها له؟',
          en: 'Every great robot starts with empathy: who are we helping, and what daily challenge can we make easier?',
        },
        keyConcept: { ar: 'التفكير التصميمي للروبوتات', en: 'Human-Centered Robot Design' },
        visualTheme: 'design',
      },
      {
        id: 'd5-c2',
        title: { ar: 'اختيار الحساسات والقدرات المناسبة', en: 'Matching Sensors to Robot Abilities' },
        startSec: 60,
        endSec: 120,
        caption: {
          ar: 'روبوت المكتبة يحتاج كاميرا لقراءة العناوين وعجلات هادئة، بينما روبوت الحديقة يحتاج حساس رطوبة للتربة.',
          en: 'A library helper needs vision and quiet wheels, while a garden bot needs soil moisture and sunlight sensors.',
        },
        keyConcept: { ar: 'توافق العتاد مع المهمة', en: 'Sensor-to-Mission Architecture' },
        visualTheme: 'design',
      },
      {
        id: 'd5-c3',
        title: { ar: 'بناء النموذج الأولي في مختبر الإبداع', en: 'Prototyping in the Creativity Lab' },
        startSec: 120,
        endSec: 180,
        caption: {
          ar: 'جرب الألوان والشخصية والقدرات في مختبر الإبداع، ثم شارك تصميمك مع معلمك للحصول على تقييم مباشر.',
          en: 'Customize colors, personality, and abilities in the Creativity Lab, then share your prototype with your teacher.',
        },
        keyConcept: { ar: 'النمذجة السريعة والمشاركة', en: 'Rapid Virtual Prototyping' },
        visualTheme: 'design',
      },
    ],
  },
  6: {
    title: {
      ar: 'فيديو الدرس السادس: كيف يتعلم الذكاء الاصطناعي من البيانات؟',
      en: 'Video Lesson 6: How Machines Learn from Examples',
    },
    instructor: {
      ar: 'م. سارة المنصوري · مهندسة الذكاء الاصطناعي',
      en: 'Eng. Sara Al-Mansouri · AI Robotics Instructor',
    },
    durationSec: 180,
    xpReward: 30,
    chapters: [
      {
        id: 'd6-c1',
        title: { ar: 'الفرق بين القواعد الثابتة والتعلم الآلي', en: 'Fixed Rules vs. Machine Learning' },
        startSec: 0,
        endSec: 60,
        caption: {
          ar: 'بدلاً من كتابة ألف قاعدة، نعطي الذكاء الاصطناعي أمثلة مصنفة ليكتشف الأنماط بنفسه.',
          en: 'Instead of hard-coding every rule, we show the AI labeled examples so it discovers patterns automatically.',
        },
        keyConcept: { ar: 'التعلم الخاضع للإشراف', en: 'Supervised Machine Learning' },
        visualTheme: 'learning',
      },
      {
        id: 'd6-c2',
        title: { ar: 'جودة البيانات وتنوع الأمثلة', en: 'Data Quality & Balanced Examples' },
        startSec: 60,
        endSec: 120,
        caption: {
          ar: 'إذا تدرب الروبوت على بيانات متنوعة ودقيقة، يصبح أداؤه عادلاً وموثوقاً مع الجميع.',
          en: 'Training with clean, diverse examples keeps robot decisions fair, accurate, and dependable.',
        },
        keyConcept: { ar: 'عدالة ودقة البيانات', en: 'Clean & Fair Training Data' },
        visualTheme: 'learning',
      },
      {
        id: 'd6-c3',
        title: { ar: 'اختبار النموذج وتطويره', en: 'Testing & Improving Your Model' },
        startSec: 120,
        endSec: 180,
        caption: {
          ar: 'عندما يخطئ الروبوت في التجربة، نضيف أمثلة أوضح ونعيد الاختبار حتى ترتفع الدقة.',
          en: 'Whenever the robot makes a mistake during testing, we add clearer examples and retest to boost accuracy.',
        },
        keyConcept: { ar: 'التحسين التكراري', en: 'Iterative Model Evaluation' },
        visualTheme: 'learning',
      },
    ],
  },
  7: {
    title: {
      ar: 'فيديو الدرس السابع: حركة الروبوت وتجنب العقبات بذكاء',
      en: 'Video Lesson 7: Robot Movement & Obstacle Navigation',
    },
    instructor: {
      ar: 'م. كريم طارق · أخصائي الروبوتات البشرية',
      en: 'Eng. Karim Tarek · Humanoid Systems Lead',
    },
    durationSec: 180,
    xpReward: 30,
    chapters: [
      {
        id: 'd7-c1',
        title: { ar: 'الموجات فوق الصوتية وقياس المسافة', en: 'Ultrasonic Distance Sensing' },
        startSec: 0,
        endSec: 60,
        caption: {
          ar: 'يرسل حساس المسافة نبضة صوتية غير مسموعة ويحسب زمن ارتدادها ليعرف بعد الجدار أو العقبة.',
          en: 'An ultrasonic sensor sends a sound pulse and times its echo to measure exact distance to any obstacle.',
        },
        keyConcept: { ar: 'الاستشعار بالصدى', en: 'Echo-Based Distance Measurement' },
        visualTheme: 'motion',
      },
      {
        id: 'd7-c2',
        title: { ar: 'تخطيط المسار الآمن', en: 'Safe Path Planning Logic' },
        startSec: 60,
        endSec: 120,
        caption: {
          ar: 'إذا كانت العقبة أقرب من 30 سم: توقف، افحص اليمين واليسار، ثم اختر الطريق المفتوح بأمان.',
          en: 'If an obstacle is closer than 30 cm: pause, scan left and right, and choose the safest open route.',
        },
        keyConcept: { ar: 'خوارزمية تفادي العقبات', en: 'Obstacle Avoidance Algorithm' },
        visualTheme: 'motion',
      },
      {
        id: 'd7-c3',
        title: { ar: 'التطبيق في مضمار العقبات الافتراضي', en: 'Testing in the VR Obstacle Course' },
        startSec: 120,
        endSec: 180,
        caption: {
          ar: 'انتقل إلى عوالم الواقع الافتراضي لتجربة خوارزمية الحركة قبل تنفيذها على روبوت حقيقي.',
          en: 'Try your navigation strategy inside our VR Obstacle Course before deploying to physical hardware.',
        },
        keyConcept: { ar: 'المحاكاة قبل التشغيل', en: 'Simulate Before Physical Testing' },
        visualTheme: 'motion',
      },
    ],
  },
  8: {
    title: {
      ar: 'فيديو الدرس الثامن: الإبداع بالذكاء الاصطناعي وكتابة القصص',
      en: 'Video Lesson 8: AI Creativity & Interactive Storytelling',
    },
    instructor: {
      ar: 'م. ريم العتيبي · مصممة تجارب الروبوتات',
      en: 'Eng. Reem Al-Otaibi · Robotics UX Designer',
    },
    durationSec: 180,
    xpReward: 30,
    chapters: [
      {
        id: 'd8-c1',
        title: { ar: 'الذكاء الاصطناعي كشريك في الخيال', en: 'AI as a Creative Co-Pilot' },
        startSec: 0,
        endSec: 60,
        caption: {
          ar: 'الطفل هو المؤلف والمبتكر، والذكاء الاصطناعي يساعده في توليد الأفكار والمشاهد والتصاميم.',
          en: 'You are the author and inventor — AI acts as a creative partner to brainstorm scenes and ideas.',
        },
        keyConcept: { ar: 'الإبداع البشري أولاً', en: 'Human-Led Creative AI' },
        visualTheme: 'story',
      },
      {
        id: 'd8-c2',
        title: { ar: 'بناء قصة بطلها روبوت في مدينتك', en: 'Crafting a Local Robot Hero Story' },
        startSec: 60,
        endSec: 120,
        caption: {
          ar: 'تخيل روبوتاً يحمي نهر النيل أو يساعد رواد الفضاء في الخليج: حدد البداية والمشكلة والحل المبتكر.',
          en: 'Imagine a robot protecting coral reefs or helping smart classrooms: build a hero, challenge, and solution.',
        },
        keyConcept: { ar: 'عناصر القصة العلمية', en: 'STEM Storytelling Structure' },
        visualTheme: 'story',
      },
      {
        id: 'd8-c3',
        title: { ar: 'تحويل القصة إلى مشهد واقع معزز', en: 'Bringing Stories into AR' },
        startSec: 120,
        endSec: 180,
        caption: {
          ar: 'استخدم وضع قصة الروبوت في الواقع المعزز لعرض قصتك بشكل تفاعلي أمام زملائك.',
          en: 'Use AR Robot Story mode to present your hero robot adventure interactively to classmates.',
        },
        keyConcept: { ar: 'السرد التفاعلي بالواقع المعزز', en: 'Interactive AR Storytelling' },
        visualTheme: 'story',
      },
    ],
  },
  9: {
    title: {
      ar: 'فيديو الدرس التاسع: بناء مشروع الابتكار الجماعي',
      en: 'Video Lesson 9: Team Innovation Robotics Blueprint',
    },
    instructor: {
      ar: 'د. نادية السيد · مشرفة مشاريع الابتكار',
      en: 'Dr. Nadia El-Sayed · Innovation Program Lead',
    },
    durationSec: 180,
    xpReward: 30,
    chapters: [
      {
        id: 'd9-c1',
        title: { ar: 'توزيع أدوار فريق الهندسة الصغير', en: 'Assigning Engineering Team Roles' },
        startSec: 0,
        endSec: 60,
        caption: {
          ar: 'العمل الجماعي الناجح يجمع بين مهندس الحساسات ومصمم الشكل ومتحدث العرض التقديمي.',
          en: 'Strong teams combine a sensor planner, a robot designer, an AI tester, and a pitch presenter.',
        },
        keyConcept: { ar: 'التعاون الهندسي', en: 'Collaborative Engineering Roles' },
        visualTheme: 'team',
      },
      {
        id: 'd9-c2',
        title: { ar: 'توثيق المشكلة والحل والمستفيدين', en: 'Documenting Problem, Solution & Users' },
        startSec: 60,
        endSec: 120,
        caption: {
          ar: 'املأ بطاقة المشروع الجماعي بوضوح لتوضيح كيف يحل روبوتكم تحدياً حقيقياً في المدرسة أو الحي.',
          en: 'Fill out your Team Project blueprint clearly showing how your robot solves a real school or city need.',
        },
        keyConcept: { ar: 'مخطط الابتكار الواقعي', en: 'Real-World Innovation Blueprint' },
        visualTheme: 'team',
      },
      {
        id: 'd9-c3',
        title: { ar: 'مراجعة المعلم وتحسين النموذج', en: 'Teacher Rubric & Feedback Loop' },
        startSec: 120,
        endSec: 180,
        caption: {
          ar: 'يقيّم المعلم وضوح الفكرة واختيار الحساسات والإبداع لتطوير مشروعكم قبل يوم المعرض.',
          en: 'Your teacher evaluates clarity, sensor selection, and creativity so your team shines on Exhibition Day.',
        },
        keyConcept: { ar: 'معايير تقييم الابتكار', en: 'Innovation Evaluation Rubric' },
        visualTheme: 'team',
      },
    ],
  },
  10: {
    title: {
      ar: 'فيديو الدرس العاشر: التحضير ليوم معرض المبتكرين الصغار',
      en: 'Video Lesson 10: Young Innovators Exhibition Pitch',
    },
    instructor: {
      ar: 'م. سارة المنصوري · مديرة أكاديمية فينتريك',
      en: 'Eng. Sara Al-Mansouri · Fyntric Academy Director',
    },
    durationSec: 180,
    xpReward: 30,
    chapters: [
      {
        id: 'd10-c1',
        title: { ar: 'كيف تعرض مشروعك بثقة في دقيقتين', en: 'Delivering a Confident 2-Minute Pitch' },
        startSec: 0,
        endSec: 60,
        caption: {
          ar: 'ابدأ بالمشكلة، اعرض روبوتك وحساساته، واشرح الأثر الإيجابي على المجتمع بابتسامة وصوت واضح.',
          en: 'Open with the problem, showcase your robot and sensors, and explain its community impact clearly.',
        },
        keyConcept: { ar: 'مهارات العرض القيادي', en: 'Young Innovator Pitching Skills' },
        visualTheme: 'exhibition',
      },
      {
        id: 'd10-c2',
        title: { ar: 'استعراض إنجازاتك وشاراتك', en: 'Reviewing Your XP, Badges & Portfolio' },
        startSec: 60,
        endSec: 120,
        caption: {
          ar: 'راجع مشاريعك الافتراضية وتقدمك في الدروس العشرة ومهمات الواقع الافتراضي قبل التخرج.',
          en: 'Review your virtual robots, completed days, and VR mission achievements before graduation.',
        },
        keyConcept: { ar: 'ملف إنجاز المبتكر', en: 'Digital Innovation Portfolio' },
        visualTheme: 'exhibition',
      },
      {
        id: 'd10-c3',
        title: { ar: 'استلام الشهادة المعتمدة برمز QR', en: 'Claiming Your QR-Verified Certificate' },
        startSec: 120,
        endSec: 180,
        caption: {
          ar: 'مبارك تخرجك! يمكنك الآن استخراج شهادتك ثنائية اللغة والتحقق منها برمز QR وطباعتها فوراً.',
          en: 'Congratulations! Claim your bilingual QR-verified certificate and print or share it with your family.',
        },
        keyConcept: { ar: 'التخرج والشهادة الموثقة', en: 'Verified Academy Graduation' },
        visualTheme: 'exhibition',
      },
    ],
  },
};

export function resolveVideoLesson(day: CurriculumDay): VideoLessonSpec {
  const base = DEFAULT_VIDEO_LESSONS[day.day] ?? DEFAULT_VIDEO_LESSONS[1];
  if (!day.videoLesson) return base;
  return {
    ...base,
    ...day.videoLesson,
    chapters:
      day.videoLesson.chapters && day.videoLesson.chapters.length > 0
        ? day.videoLesson.chapters
        : base.chapters,
  };
}
