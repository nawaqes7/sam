import type { Book, Profile, Article, Group, Quote, Story, ResearchPaper, CollectionItem } from '@/lib/types'

const now = Date.now()
const iso = (daysAgo: number) => new Date(now - daysAgo * 864e5).toISOString()

export const seedProfiles: Profile[] = [
  { id: 'u_aarav', username: 'aarav', display_name: 'آراف ميهتا', bio: 'يقرأ كتابين في آنٍ واحد ولا يراجع أيًّا منهما. يهتم بالرواية الهندية والترجمة والمشي الطويل بين الفصول.', city: 'بونه', country: 'الهند', lat: 18.52, lng: 73.85, role: 'admin', created_at: iso(400) },
  { id: 'u_meera', username: 'meera', display_name: 'ميرا آير', bio: 'الشعر والمقالات والهوامش. تعيد قراءة المهابهاراتا حاليًا، فصلًا ملحميًا بعد آخر.', city: 'تشيناي', country: 'الهند', lat: 13.08, lng: 80.27, role: 'user', created_at: iso(320) },
  { id: 'u_daniel', username: 'daniel', display_name: 'دانيال أوكافور', bio: 'الكتابة العلمية وتاريخ الأفكار. أخصص دفترًا لكل كتاب.', city: 'لاغوس', country: 'نيجيريا', lat: 6.52, lng: 3.37, role: 'moderator', created_at: iso(280) },
  { id: 'u_lena', username: 'lena', display_name: 'لينا فيشر', bio: 'مترجمة. بين الألمانية والإنجليزية وما يقوله القاموس.', city: 'برلين', country: 'ألمانيا', lat: 52.52, lng: 13.4, role: 'user', created_at: iso(240) },
  { id: 'u_yuki', username: 'yuki', display_name: 'يوكي تاناكا', bio: 'قصص قصيرة وروايات هادئة ومقاهٍ في المكتبات.', city: 'كيوتو', country: 'اليابان', lat: 35.01, lng: 135.77, role: 'user', created_at: iso(180) },
  { id: 'u_sara', username: 'sara', display_name: 'سارة حداد', bio: 'منظّمة نادٍ للقراءة. اطلبوا مني ترشيحًا وسأعطيكم أربعة.', city: 'عمّان', country: 'الأردن', lat: 31.95, lng: 35.93, role: 'user', created_at: iso(150) },
]

export const seedBooks: Book[] = [
  { id: 'b_gitanjali', title: 'جيتانجالي', author: 'رابندرانات طاغور', description: 'أناشيد تقود القارئ من الحياة اليومية إلى فضاء التعبّد. ترجمة طاغور الإنجليزية التي عرّفت العالم بأعماله.', genre: 'شعر', year: 1912, pages: 104, language: 'الإنجليزية', rating: 4.4, ratings_count: 1284 },
  { id: 'b_godaan', title: 'غودان', author: 'مونشي بريمشاند', description: 'رواية عن الدَّين والأرض والكرامة في ريف الهند، تتبع هوري وأسرته خلال موسم طويل عسير.', genre: 'أدب روائي', year: 1936, pages: 392, language: 'الهندية', rating: 4.6, ratings_count: 2013 },
  { id: 'b_relativity', title: 'النسبية: النظرية الخاصة والعامة', author: 'ألبرت أينشتاين', description: 'شرح أينشتاين المبسّط للنسبية الخاصة والعامة، موجّه إلى قرّاء لا يعرفون حساب الموترات.', genre: 'علوم', year: 1916, pages: 168, language: 'الإنجليزية', rating: 4.3, ratings_count: 940 },
  { id: 'b_meditations', title: 'التأملات', author: 'ماركوس أوريليوس', description: 'ملاحظات خاصة دوّنها إمبراطور روماني عن الانتباه والفناء والواجب؛ ممارسة للحياة أكثر منها فلسفة.', genre: 'فلسفة', year: 180, pages: 254, language: 'الإنجليزية', rating: 4.5, ratings_count: 3410 },
  { id: 'b_pride', title: 'كبرياء وتحامل', author: 'جين أوستن', description: 'كوميديا اجتماعية تُقال فيها ألدع الانتقادات بهدوء، وتُفصح أقل الكلمات عن أعمق المشاعر.', genre: 'كلاسيكيات', year: 1813, pages: 432, language: 'الإنجليزية', rating: 4.4, ratings_count: 5201 },
  { id: 'b_ghost', title: 'الشبح في الآلة', author: 'آرثر كوستلر', description: 'طرحٌ من منتصف القرن عن التباين بين الدماغ البشري والأنظمة التي يبنيها الإنسان.', genre: 'مقالات', year: 1967, pages: 384, language: 'الإنجليزية', rating: 4.0, ratings_count: 388 },
  { id: 'b_penitent', title: 'التائب', author: 'إسحاق باشفيس سنجر', description: 'يعود رجل إلى الإيمان في مدينة لا تعبأ به؛ رواية قصيرة وعنيدة عن الضمير.', genre: 'أدب روائي', year: 1983, pages: 176, language: 'الإنجليزية', rating: 4.1, ratings_count: 512 },
  { id: 'b_breath', title: 'بيت الأنفاس', author: 'أشابورنا ديفي', description: 'حكاية ثلاثة أجيال من أسرة بنغالية، ترويها النساء اللواتي يدرن شؤونها.', genre: 'أدب روائي', year: 1956, pages: 296, language: 'البنغالية', rating: 4.2, ratings_count: 470 },
  { id: 'b_cosmos', title: 'الكون', author: 'كارل ساغان', description: 'الكون حكايةٌ عن المعرفة: كيف عرفنا ما نعرفه، وما كلفة النسيان.', genre: 'علوم', year: 1980, pages: 365, language: 'الإنجليزية', rating: 4.7, ratings_count: 4800 },
  { id: 'b_essays', title: 'مقالات مختارة', author: 'فيرجينيا وولف', description: 'القارئ العادي والرواية الحديثة والجملة الصادقة الموجزة؛ نقدٌ ينساب كالحوار.', genre: 'مقالات', year: 1925, pages: 288, language: 'الإنجليزية', rating: 4.4, ratings_count: 690 },
  { id: 'b_ramayana', title: 'الرامايانا', author: 'فالميكي', description: 'ملحمة سنسكريتية عن المنفى والوفاء والعودة، بترجمة نثرية حديثة.', genre: 'ملحمة', year: 500, pages: 640, language: 'السنسكريتية', rating: 4.6, ratings_count: 2210 },
  { id: 'b_atomic', title: 'العادات الذرية', author: 'جيمس كلير', description: 'شرح عملي لكيفية تراكم التغييرات البيئية الصغيرة لتصنع السلوك.', genre: 'تطوير الذات', year: 2018, pages: 320, language: 'الإنجليزية', rating: 4.3, ratings_count: 6120 },
]

export const seedArticles: Article[] = [
  { id: 'a1', author_id: 'u_meera', title: 'كيف أصبحت القراءة المتأنية سبيلًا إلى الانتباه', slug: 'reading-slowly-paying-attention', excerpt: 'تعلّمنا أن نُنهي. لعل جوهر القراءة المتعمقة هو أن نمكث.', content: 'القراءة المتأنية ليست تقنية، بل قرار بشأن موضع تركيز الانتباه.\n\nحين بدأت أُبقي كتابًا واحدًا مفتوحًا شهرًا بدلًا من خمسة كتب لأسبوع، لم يتغير في النص شيء. الذي تغيّر هو عدد المرات التي عدت فيها إلى الفقرة نفسها فاكتشفت شيئًا فاتني.\n\n## اقتصاد الإنهاء\n\nتكافئ تطبيقات القراءة كلها إتمام الكتب: سلاسل الأيام، والأعداد، والصفحات في الساعة. ليس في ذلك شر، لكنها تقيس الأمر الخطأ؛ تقيس سرعة الإنجاز حيث تمنح القراءة عمقًا.\n\n## مقياس مختلف\n\nاسأل بدلًا من ذلك: ما الذي حملته من الكتاب إلى بقية أسبوعي؟ جملة كررتها، أو سؤالًا احتفظت به، أو خلافًا لم أستطع حسمه. تدوم هذه الأشياء أكثر من موضع العلامة.\n\nبدأت هذه المنصة بذلك السؤال: ليس كم كتابًا قرأنا، بل كم بقي من الكتاب فينا.', tags: ['قراءة', 'انتباه', 'مقال'], status: 'published', created_at: iso(12), published_at: iso(12), views: 1840 },
  { id: 'a2', author_id: 'u_daniel', title: 'ما تدين به الكتابة العلمية للقارئ', slug: 'what-science-writing-owes-the-reader', excerpt: 'الشرح ليس تبسيطًا، والوضوح ليس سهولة.', content: 'ثمة فرق بين كتابة تجعل الموضوع بسيطًا وكتابة تجعل القارئ قادرًا على فهمه.\n\n## إخفاقان\n\nالإخفاق الأول هو المصطلحات المتخصصة التي تُبقي القارئ في الخارج. والثاني هو الوضوح الزائف: استعارة تبدو صادقة لكنها ليست كذلك.\n\n## ما الذي ينبغي فعله بدلًا من ذلك\n\nسمِّ الشيء باسمه. وضّح ما الذي قيس، وما الذي استُنتج، وأين يكمن عدم اليقين. ثم دع القارئ يقف إلى جوارك وينظر.', tags: ['علوم', 'كتابة'], status: 'published', created_at: iso(9), published_at: iso(9), views: 960 },
  { id: 'a3', author_id: 'u_lena', title: 'ملاحظات على ترجمة جملة اثنتي عشرة مرة', slug: 'notes-on-translating-a-sentence', excerpt: 'الجملة مجموعة اختيارات، والترجمة تكشف كل اختيار منها.', content: 'كانت الجملة مؤلفة من سبع كلمات. أعدت صياغتها اثنتي عشرة مرة على مدى أربعة أيام.\n\nكانت كل صيغة دقيقة، لكن لم تكن أيٌّ منها الكتاب نفسه.\n\n## وفاءٌ لأيّ شيء؟\n\nمن السهل ادعاء الوفاء للمعنى، ومن الصعب إثباته. والوفاء للإيقاع أسهل سماعًا وأصعب دفاعًا. أما الوفاء للقارئ فلا يعترف به أحد.\n\nاحتفظت بالصيغة الثانية عشرة؛ كانت أقلها حرفية وأكثرها صدقًا.', tags: ['ترجمة', 'لغة'], status: 'published', created_at: iso(5), published_at: iso(5), views: 640 },
]

export const seedGroups: Group[] = [
  { id: 'g1', name: 'حلقة القرّاء المتأنّين', slug: 'slow-readers-circle', description: 'كتاب واحد كل شهر ونقاش واحد كل أسبوع. بلا حرق للأحداث في النقاش الأول.', book_id: 'b_meditations', owner_id: 'u_meera', created_at: iso(90), privacy: 'public' },
  { id: 'g2', name: 'العلم بين السطور', slug: 'science-between-the-lines', description: 'قراءة المصادر الأصلية والكتابات التي تشرحها.', book_id: 'b_cosmos', owner_id: 'u_daniel', created_at: iso(70), privacy: 'public' },
  { id: 'g3', name: 'مائدة المترجمين', slug: 'translators-table', description: 'لمن يقرؤون الكتاب نفسه مرتين، بلغتين مختلفتين.', book_id: 'b_penitent', owner_id: 'u_lena', created_at: iso(40), privacy: 'public' },
]

export const seedQuotes: Quote[] = [
  { id: 'q1', text: 'العقل هو كل شيء؛ ما تفكر فيه تصبحه.', author: 'منسوب إلى بوذا', book_title: 'الدهامابادا', added_by: 'u_meera', created_at: iso(20) },
  { id: 'q2', text: 'يجب أن يكون الكتاب فأسًا للبحر المتجمد في داخلنا.', author: 'فرانتس كافكا', book_title: 'رسائل إلى أوسكار بولاك', added_by: 'u_lena', created_at: iso(16) },
  { id: 'q3', text: 'في مكان ما، ينتظرنا شيء مذهل كي نعرفه.', author: 'كارل ساغان', book_title: 'الكون', added_by: 'u_daniel', created_at: iso(11) },
  { id: 'q4', text: 'لا تقرأ لتعارض وتفنّد، ولا لتؤمن وتسلم بكل شيء، بل لتزن الأمور وتتأملها.', author: 'فرانسيس بيكون', book_title: 'في المطالعة', added_by: 'u_aarav', created_at: iso(6) },
]

export const seedStories: Story[] = [
  { id: 's1', title: 'المكتبة في آخر الزقاق', slug: 'the-library-at-the-end-of-the-lane', summary: 'يعيد كتابٌ مستعار نفسه، فيتبعه مستعيره.', genre: 'أدب هادئ', author_id: 'u_yuki', created_at: iso(30),
    parts: [
      { id: 'p1', title: 'الفصل الأول — العودة', body: 'عاد الكتاب يوم الثلاثاء، مع أن أحدًا لم يستعره.\n\nوجدته على عربة الإرجاع حين فتحت المكتبة، وظهره إلى الخارج، في الموضع الذي كنت سأضعه فيه تمامًا. وعلى الغلاف الداخلي كتب أحدهم بقلم رصاص تاريخًا: اليوم الحادي عشر من شهر لم يأتِ بعد.' },
      { id: 'p2', title: 'الفصل الثاني — الرف', body: 'بحثت عن المستعير. كانت البطاقة خالية، ثم لم تعد كذلك، كنافذة يعلوها الضباب.\n\nظل الرف الذي ينتمي إليه الكتاب فارغًا أحد عشر عامًا. أعدته إليه على أي حال.' },
    ] },
  { id: 's2', title: 'أربع عشرة رسالة إلى مدينة', slug: 'fourteen-letters-to-a-city', summary: 'مراسلات بين قارئين لا يلتقيان.', genre: 'رسائلي', author_id: 'u_sara', created_at: iso(18),
    parts: [{ id: 'p1', title: 'الرسالة الأولى', body: 'سألتني كيف يبدو صوت المدينة عند الخامسة فجرًا. يشبه صوت تقليب صفحة.\n\nأرسل إليك الكتاب الذي ذكرته. اقرأ الفصل الثالث أخيرًا.' }] },
]

export const seedResearch: ResearchPaper[] = [
  { id: 'r1', title: 'القراءة المشتركة واستدامة الانتباه: دراسة ميدانية', authors: 'ك. راو، م. بهانداري', abstract: 'دراسة امتدت ثمانية أسابيع وشملت 214 مشاركًا، قارنت بين جداول القراءة الفردية والمشتركة ومقاييس استدامة الانتباه.', topic: 'علوم معرفية', status: 'approved', created_at: iso(25) },
  { id: 'r2', title: 'اقتصاد المكتبة العامة في البلدات الصغيرة', authors: 'س. إقبال', abstract: 'تحليل للكلفة والمنفعة في إحدى عشرة مكتبة بلدية، مع التركيز على الإعارة والبرامج المجتمعية.', topic: 'علوم اجتماعية', status: 'approved', created_at: iso(19) },
  { id: 'r3', title: 'تحوّلات الترجمة في نثر القرن التاسع عشر', authors: 'ل. فيشر', abstract: 'مقارنة مدوّنية لأربع ترجمات إنجليزية للرواية الألمانية نفسها على مدى 120 عامًا.', topic: 'لسانيات', status: 'approved', created_at: iso(8) },
]

export const seedCollections: Record<string, CollectionItem[]> = {
  scientists: [
    { id: 'c1', kind: 'scientists', title: 'سي. في. رامان', slug: 'cv-raman', excerpt: 'فيزيائي. تشتّت الضوء والفكرة التي نالت جائزة نوبل.', body: 'أظهر بحث رامان في تشتّت الضوء أن الوسط الشفاف يغيّر تردد بعض الضوء العابر فيه. حملت الظاهرة اسمه، وكان أول آسيوي ينال نوبل في العلوم.', date: iso(60), meta: { field: 'الفيزياء', country: 'الهند' } },
    { id: 'c2', kind: 'scientists', title: 'ماري كوري', slug: 'marie-curie', excerpt: 'فيزيائية وكيميائية. جائزتا نوبل ودفتر لا يزال إشعاعه قويًا على اللمس.', body: 'قاد بحث كوري في النشاط الإشعاعي إلى اكتشاف البولونيوم والراديوم. ولا تزال دفاترها المخبرية مشعّة، لذا تُحفظ في صناديق مبطّنة بالرصاص.', date: iso(60), meta: { field: 'الفيزياء والكيمياء', country: 'بولندا / فرنسا' } },
    { id: 'c3', kind: 'scientists', title: 'جاغاديش تشاندرا بوس', slug: 'jc-bose', excerpt: 'فيزيائي وعالم أحياء. موجات راديوية واستجابة النباتات وأجهزة صنعها بيده.', body: 'برهن بوس على وجود موجات راديوية بطول مليمترات قبل تجارب ماركوني الأشهر، ثم صنع أجهزة حساسة لتسجيل الاستجابة الكهربائية للنباتات.', date: iso(60), meta: { field: 'الفيزياء وعلم النبات', country: 'الهند' } },
  ],
  'social-activists': [
    { id: 'c4', kind: 'social-activists', title: 'سافيتريباي فولي', slug: 'savitribai-phule', excerpt: 'معلّمة. افتتحت واحدة من أوائل مدارس البنات في الهند.', body: 'افتتحت فولي مع زوجها جيوتيراو مدرسة للبنات في بونه عام 1848، ثم عملت على زواج الأرامل ومناهضة الإقصاء الطبقي. وكتبت شعرًا باللغة الماراثية ما زال يُقرأ في المدارس.', date: iso(50), meta: { country: 'الهند' } },
    { id: 'c5', kind: 'social-activists', title: 'روزا باركس', slug: 'rosa-parks', excerpt: 'ناشطة تنظيمية. رفضٌ صار حركة.', body: 'كانت باركس ناشطة في تنظيم حركة الحقوق المدنية منذ عقد قبل مقاطعة حافلات مونتغمري. وكان رفضها قرارًا اتخذته من تعرف سلفًا كيف تنظّم العمل.', date: iso(50), meta: { country: 'الولايات المتحدة' } },
  ],
  'freedom-fighters': [
    { id: 'c6', kind: 'freedom-fighters', title: 'بهاجت سينغ', slug: 'bhagat-singh', excerpt: 'ثائر وكاتب. سُجن في الحادية والعشرين وأُعدم في الثالثة والعشرين.', body: 'كتب سينغ كثيرًا في السجن: مقالات عن الحرية واللغة وما ينبغي أن تكون عليه الهند المستقلة. وتفوق أهمية هذه الكتابات المحاكمة التي أشهَرته.', date: iso(45), meta: { country: 'الهند' } },
    { id: 'c7', kind: 'freedom-fighters', title: 'نيلسون مانديلا', slug: 'nelson-mandela', excerpt: 'سبعة وعشرون عامًا في السجن، ثم انتقال بالتفاوض.', body: 'لم يكن إنجاز مانديلا السياسي مجرد الصمود، بل اختياره التفاوض بدل الانتقام. وقد كتب جانبًا كبيرًا من مراسلاته الأولى في السجن.', date: iso(45), meta: { country: 'جنوب أفريقيا' } },
  ],
  'life-stories': [
    { id: 'c8', kind: 'life-stories', title: 'عامٌ من القراءة عند الفجر', slug: 'a-year-of-reading-at-dawn', excerpt: 'ما تعلّمه قارئ من القراءة قبل أن تستيقظ شبكة الإنترنت.', body: 'خصصت الساعة الأولى من يومي للكتب لا لشيء سواها. لم يتغير عدد الكتب، بل جودة انتباهي طوال بقية اليوم.', date: iso(14) },
    { id: 'c9', kind: 'life-stories', title: 'الكتاب الذي لم يُكمله أبي', slug: 'the-book-my-father-never-finished', excerpt: 'علامة عند الصفحة 84، تُركت ثلاثين عامًا.', body: 'احتفظ به على الرف قرب النافذة ونقله مرتين: إلى منزل آخر ثم إلى مدينة أخرى. قرأته في أسبوع، ولا أزال لا أدري إن كان ذلك خيانة.', date: iso(10) },
  ],
  'community-stories': [
    { id: 'c10', kind: 'community-stories', title: 'مكتبة الشارع في محطة الحافلات', slug: 'street-library-bus-shelter', excerpt: 'رفّان ولافتة مغلّفة وقاعدةٌ ضد القواعد.', body: 'بدأت القصة بأحد عشر كتابًا ورقيًا تُركت في محطة حافلات مع ملاحظة: خذ كتابًا واترك كتابًا. وبعد ثمانية عشر شهرًا صار فيها ثلاثمئة كتاب وقائمة انتظار لرف الشعر.', date: iso(22) },
  ],
  'from-page-to-screen': [
    { id: 'c11', kind: 'from-page-to-screen', title: 'بقايا النهار — بين الصفحة والشاشة', slug: 'remains-of-the-day', excerpt: 'ما احتفظ به الفيلم، وما لا تقدر عليه إلا الرواية.', body: 'تعتمد رواية إيشيغورو على الإيحاء. أما الفيلم فعليه أن يُظهر ما يلمّح إليه النثر فحسب، وبذلك يتغير وجع النهاية.', date: iso(35), meta: { book: 'بقايا النهار', film: '1993، إخراج جيمس آيفوري' } },
  ],
  news: [
    { id: 'c12', kind: 'news', title: 'ترجمة جديدة للرامايانا تثير نقاشًا عامًا', slug: 'new-ramayana-translation', excerpt: 'اختلف النقاد حول قرار الإبقاء على تركيب الجمل السنسكريتية.', body: 'تدافع الترجمة عن الحفاظ على بنية الجمل بدلًا من سلاسة الأسلوب الحديث. انقسم النقاد، لكن النقاش مفيد لفهم غاية الترجمة.', date: iso(4) },
  ],
  events: [
    { id: 'c13', kind: 'events', title: 'قراءة جهرية شهرية، بونه', slug: 'read-aloud-pune', excerpt: 'أحضروا صفحة، واقرؤوها على مسامع غرباء، ثم ابقوا للشاي.', body: 'السبت الثاني من كل شهر، الساعة السادسة مساءً. الدخول مجاني بلا تسجيل، والمكان مهيّأ للكراسي المتحركة. نقرأ أربعين دقيقة ونتحدث ساعة.', date: iso(7), meta: { city: 'بونه', venue: 'قاعة المجتمع، طريق إف سي' } },
  ],
  publishers: [
    { id: 'c14', kind: 'publishers', title: 'دليل دور النشر المستقلة', slug: 'small-press-index', excerpt: 'دور نشر مستقلة تستقبل المخطوطات غير المطلوبة.', body: 'قائمة محدّثة بالناشرين المستقلين الذين يستقبلون المخطوطات، ومواعيد التقديم المفتوحة، ومتوسط زمن الرد، وأجور النشر.', date: iso(30) },
  ],
}

export const seedLikes = (): { id: string; post_id: string; user_id: string }[] => []
export const seedPosts = () => [
  { id: 'p1', user_id: 'u_meera', book_id: 'b_meditations', group_id: 'g1', content: 'الكتاب الرابع، المدخلة السابعة: «الكون تغيّر، وحياتنا تصوغها أفكارنا». اثنتا عشرة كلمة وأنا أجادلها طوال الأسبوع.', created_at: iso(2) },
  { id: 'p2', user_id: 'u_daniel', book_id: 'b_cosmos', group_id: 'g2', content: 'أعيد قراءة الفصل عن مكتبة الإسكندرية. يكتب ساغان عن ضياع المعرفة بوصفه حدثًا ماديًا، ويزداد وقع كلامه عليّ كل عام.', created_at: iso(3) },
  { id: 'p3', user_id: 'u_lena', book_id: 'b_penitent', group_id: 'g3', content: 'أترجم الصفحة الافتتاحية من جديد. في الألمانية كلمة تصف ذلك الإعياء الخاص بالعودة إلى البيت، ولا مقابل لها في الإنجليزية. أرحّب بالاقتراحات.', created_at: iso(1) },
]
