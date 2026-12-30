/* بریل‌یار ۰٫۳ | HTML + CSS + JavaScript | offline-first prototype */
'use strict';

const STORE_KEY = 'brailamooz_v02';
// Braille is always displayed in this fixed physical order:
// left column: 1,2,3 | right column: 4,5,6.
// The visual grid is explicitly direction:ltr in CSS so RTL page layout cannot mirror it.
const DOT_LAYOUT = [1, 4, 2, 5, 3, 6];

const LETTERS = [
  {letter:'آ', dots:[3,4,5], roman:'aa'}, {letter:'ا', dots:[1], roman:'a/e/o'},
  {letter:'ب', dots:[1,2], roman:'b'}, {letter:'پ', dots:[1,2,3,4], roman:'p'},
  {letter:'ت', dots:[2,3,4,5], roman:'t'}, {letter:'ث', dots:[1,4,5,6], roman:'s'},
  {letter:'ج', dots:[2,4,5], roman:'j'}, {letter:'چ', dots:[1,4], roman:'ch'},
  {letter:'ح', dots:[1,5,6], roman:'h'}, {letter:'خ', dots:[1,3,4,6], roman:'kh'},
  {letter:'د', dots:[1,4,5], roman:'d'}, {letter:'ذ', dots:[2,3,4,6], roman:'z'},
  {letter:'ر', dots:[1,2,3,5], roman:'r'}, {letter:'ز', dots:[1,3,5,6], roman:'z'},
  {letter:'ژ', dots:[3,4,6], roman:'zh'}, {letter:'س', dots:[2,3,4], roman:'s'},
  {letter:'ش', dots:[1,4,6], roman:'sh'}, {letter:'ص', dots:[1,2,3,4,6], roman:'s'},
  {letter:'ض', dots:[1,2,4,6], roman:'z'}, {letter:'ط', dots:[2,3,4,5,6], roman:'t'},
  {letter:'ظ', dots:[1,2,3,4,5,6], roman:'z'}, {letter:'ع', dots:[1,2,3,5,6], roman:'a/’'},
  {letter:'غ', dots:[1,2,6], roman:'gh'}, {letter:'ف', dots:[1,2,4], roman:'f'},
  {letter:'ق', dots:[1,2,3,4,5], roman:'gh'}, {letter:'ک', dots:[1,3], roman:'k'},
  {letter:'گ', dots:[1,2,4,5], roman:'g'}, {letter:'ل', dots:[1,2,3], roman:'l'},
  {letter:'م', dots:[1,3,4], roman:'m'}, {letter:'ن', dots:[1,3,4,5], roman:'n'},
  {letter:'ه', dots:[1,2,5], roman:'h'}, {letter:'و', dots:[2,4,5,6], roman:'v'},
  {letter:'ی', dots:[2,4], roman:'i/y'}, {letter:'ی (صورت دوم)', dots:[1,3,5], roman:'aa'}
];
const LETTER_BY_NAME = Object.fromEntries(LETTERS.map(x => [x.letter,x]));
const GROUPS = [
  {name:'گروه اول',letters:['ا','آ','ب','م','ن']},
  {name:'گروه دوم',letters:['ر','د','و','ل','ت']},
  {name:'گروه سوم',letters:['ی','ک','س','ه','ف']},
  {name:'گروه چهارم',letters:['گ','ز','پ','ج','ش']},
  {name:'گروه پنجم',letters:['خ','چ','ح','ق','غ']},
  {name:'گروه ششم',letters:['ث','ص','ض','ط']},
  {name:'گروه هفتم',letters:['ظ','ذ','ژ','ع']}
];
const WORDS_BY_GROUP = [
  ['آب','بابا','من','نان','مامان','نام'],
  ['مادر','بار','باد','دور','دل','تو','داد','بود','در'],
  ['کتاب','سلام','کسی','کیف','کف','هست'],
  ['پدر','جنگ','شب','بزرگ'],
  ['خوب','چرا','حق','قلم','غار'],
  ['ثبات','ثابت','صدا','صبر','طلا','طناب','ضابط'],
  ['ظفر','ذره','ژاله','عید','غذا','عذر']
];
GROUPS.forEach((g,i)=>{
  const split = Math.ceil(g.letters.length/2);
  g.parts = [g.letters.slice(0,split),g.letters.slice(split)];
  g.ids = i===0
    ? {letters1:'letters1',letters2:'letters2',words:'words1',exam:'group1Exam'}
    : {letters1:`g${i+1}Letters1`,letters2:`g${i+1}Letters2`,words:`g${i+1}Words`,exam:`group${i+1}Exam`};
  g.lessons = [
    [g.ids.letters1,`حروف ${g.parts[0].join('، ')}`,`${fmtStatic(g.parts[0].length)} حرف · آموزش و ساخت الگو`],
    [g.ids.letters2,`حروف ${g.parts[1].join('، ')}`,`${fmtStatic(g.parts[1].length)} حرف · آموزش و ساخت الگو`],
    [g.ids.words,'ترکیب و خواندن کلمات',WORDS_BY_GROUP[i].slice(0,4).join('، ')],
    [g.ids.exam,`آزمون ${g.name}`,`سنجش حروف و کلمات ${g.name}`]
  ];
});
function fmtStatic(n){return Number(n).toLocaleString('fa-IR');}
const EXTRA_LESSONS = [
  {id:'c3Words',chapterIndex:2,title:'از حرف به کلمه',desc:'ترکیب حروف، خواندن واژه‌ها و ساختن آن‌ها',intro:'حالا که حروف فارسی را یاد گرفته‌ای، وقت آن است که آن‌ها را کنار هم قرار بدهی. هر سلول یک حرف را نشان می‌دهد و فاصلهٔ میان واژه‌ها نقش جداکننده دارد.',tips:['برای خواندن واژه، از نخستین حرف در سمت راست شروع کن.','هر سلول را جداگانه تشخیص بده و سپس حروف را به هم پیوند بده.','برای ساختن واژه، حروف را به ترتیب نوشتاری فارسی کنار هم قرار بده.'],questions:[
    {q:'برای شروع خواندن یک واژهٔ فارسیِ بریل، از کدام سمت شروع می‌کنی؟',a:['از سمت راست واژه','از سمت چپ واژه','از وسط واژه','از آخرین سلول'],correct:0},
    {q:'هر سلول شش‌نقطه‌ای معمولاً نمایندهٔ چیست؟',a:['یک حرف یا نشانه','یک جملهٔ کامل','یک پاراگراف','یک فاصله'],correct:0},
    {q:'بین دو واژه در جمله چه چیزی قرار می‌گیرد؟',a:['فاصله','نقطهٔ ۱','سلول خالیِ اجباری با شماره','علامت سؤال'],correct:0},
    {q:'برای خواندن واژهٔ «بابا» چه کاری انجام می‌دهیم؟',a:['چهار سلول را به ترتیب کنار هم می‌خوانیم','فقط سلول اول را می‌خوانیم','از چپ به راست و برعکس می‌خوانیم','نقطه‌ها را جمع می‌کنیم'],correct:0},
    {q:'کدام مهارت به خواندن واژه کمک می‌کند؟',a:['تشخیص هر حرف و حفظ ترتیب آن','نادیده گرفتن سلول‌ها','خواندن فقط نقطه‌های روشن بدون ترتیب','حدس زدن بدون توجه به الگو'],correct:0},
    {q:'اگر یک سلول را اشتباه تشخیص دادی، بهترین کار چیست؟',a:['بررسی دوبارهٔ نقطه‌ها و مقایسه با الگو','حذف تمام حروف واژه','رد شدن از واژه','تغییر ترتیب واژه'],correct:0},
    {q:'پس از تشخیص حروف یک واژه، چه می‌کنی؟',a:['حروف را با همان ترتیب به هم پیوند می‌دهی','حروف را برعکس می‌کنی','فقط آخرین حرف را نگه می‌داری','همهٔ سلول‌ها را یکسان فرض می‌کنی'],correct:0}
  ]},
  {id:'c4Numbers',chapterIndex:3,title:'اعداد و علائم نگارشی',desc:'آشنایی با نشانهٔ عدد و کاربرد علائم',intro:'در بریل، بعضی نشانه‌ها نقش راهنما دارند. نشانهٔ عدد به خواننده می‌گوید سلول‌های بعدی را به‌عنوان رقم بخواند. علائم نگارشی هم مانند حروف، الگوهای مشخصی دارند و به خواندن درست جمله کمک می‌کنند.',tips:['نشانهٔ عدد در جدول مرجع این دوره با نقطه‌های ۳، ۴، ۵ و ۶ معرفی می‌شود.','پس از نشانهٔ عدد، سلول‌های بعدی معنای عددی پیدا می‌کنند.','علائمی مثل نقطه، ویرگول و علامت سؤال مرز و حالت جمله را روشن می‌کنند.'],questions:[
    {q:'نشانهٔ عدد در الگوی مرجع این دوره از کدام نقطه‌ها ساخته می‌شود؟',a:['۳، ۴، ۵، ۶','۱، ۲، ۳','۱، ۴','۲، ۵'],correct:0},
    {q:'نشانهٔ عدد چه پیامی می‌دهد؟',a:['سلول‌های بعدی را عددی بخوان','جمله تمام شده است','واژه بعدی نام خاص است','باید فاصله بگذاری'],correct:0},
    {q:'علائم نگارشی چه کمکی می‌کنند؟',a:['ساختار و مکث جمله را روشن می‌کنند','جای حروف را عوض می‌کنند','همهٔ اعداد را حذف می‌کنند','فقط برای تزئین‌اند'],correct:0},
    {q:'کدام مورد یک علامت نگارشی است؟',a:['ویرگول','نشانهٔ عدد','حرف ب','فاصلهٔ بین سلول‌ها'],correct:0},
    {q:'برای خواندن عدد چندرقمی چه چیزی اهمیت دارد؟',a:['شناخت نشانهٔ عدد و ترتیب رقم‌ها','خواندن رقم‌ها از وسط','حذف نشانهٔ آغازین','تبدیل همهٔ رقم‌ها به حروف'],correct:0},
    {q:'اگر نشانهٔ عدد را نبینی، چه خطری وجود دارد؟',a:['ممکن است سلول‌های عددی را اشتباه تفسیر کنی','جمله خودبه‌خود تمام می‌شود','حروف به هم می‌چسبند','سلول‌ها حذف می‌شوند'],correct:0},
    {q:'علامت سؤال معمولاً چه چیزی را نشان می‌دهد؟',a:['پرسشی بودن جمله','پایان یک بند طولانی','شروع عدد','فاصلهٔ میان دو واژه'],correct:0}
  ]},
  {id:'c5Sentences',chapterIndex:4,title:'خواندن و نوشتن جمله',desc:'خواندن متن کوتاه و ساختن جمله‌های ساده',intro:'وقتی حروف، کلمات و نشانه‌ها را می‌شناسی، می‌توانی آن‌ها را در جمله به کار ببری. جمله را واژه‌به‌واژه بخوان، به فاصله‌ها و علائم توجه کن و سپس معنای کل جمله را درک کن.',tips:['جمله را از اولین واژهٔ سمت راست بخوان.','در هر واژه، سلول‌ها را به ترتیب دنبال کن.','فاصله‌ها و علائم نگارشی را نادیده نگیر.'],questions:[
    {q:'برای خواندن یک جملهٔ فارسی بریل، ابتدا کجا را می‌خوانی؟',a:['واژهٔ سمت راست جمله','واژهٔ سمت چپ جمله','واژهٔ وسط','علامت پایان جمله'],correct:0},
    {q:'فاصله بین واژه‌ها چه نقشی دارد؟',a:['واژه‌ها را از هم جدا می‌کند','یک حرف تازه است','نشانهٔ عدد است','بخشی از سلول قبلی است'],correct:0},
    {q:'بهترین روش خواندن جملهٔ طولانی چیست؟',a:['واژه‌به‌واژه و با حفظ ترتیب','حدس زدن کل جمله','خواندن فقط اولین و آخرین حرف','نادیده گرفتن نشانه‌ها'],correct:0},
    {q:'پس از خواندن تک‌تک واژه‌ها چه کاری لازم است؟',a:['درک ارتباط واژه‌ها و معنای جمله','معکوس کردن جمله','حذف فاصله‌ها از ذهن','شمردن تعداد نقطه‌ها'],correct:0},
    {q:'هنگام نوشتن جمله چه چیزی را باید حفظ کنی؟',a:['ترتیب واژه‌ها و فاصله‌ها','فقط تعداد سلول‌ها','ترتیب تصادفی حروف','حذف علائم'],correct:0},
    {q:'کدام گزینه جملهٔ کامل‌تری است؟',a:['مادر آب داد.','مادر آب','آب مادر','داد'],correct:0},
    {q:'نقطه در پایان جمله چه کاربردی دارد؟',a:['پایان جمله را نشان می‌دهد','شروع جمله را نشان می‌دهد','عدد را مشخص می‌کند','فاصلهٔ واژه‌ها را حذف می‌کند'],correct:0}
  ]},
  {id:'c6Slate',chapterIndex:5,title:'قلم و لوح بریل',desc:'آشنایی مقدماتی با ابزار نوشتن بریل',intro:'قلم و لوح از ابزارهای دستی نوشتن بریل‌اند. کاغذ درون لوح قرار می‌گیرد و با قلم، نقطه‌ها روی آن فشرده می‌شوند. چون نقطه‌ها از پشت کاغذ ایجاد می‌شوند، جهت نوشتن با جهت خواندن یکسان نیست.',tips:['لوح کاغذ را در جای خود ثابت نگه می‌دارد.','قلم با فشار کنترل‌شده نقطه‌های برجسته را ایجاد می‌کند.','در روش سنتی قلم و لوح، نوشتن از پشت کاغذ و با ترتیب معکوس انجام می‌شود تا پس از برگرداندن کاغذ متن درست خوانده شود.'],questions:[
    {q:'لوح بریل چه کاری انجام می‌دهد؟',a:['کاغذ را نگه می‌دارد و جای نقطه‌ها را مشخص می‌کند','نقطه‌ها را با جوهر چاپ می‌کند','متن را به صدا تبدیل می‌کند','حروف را روی نمایشگر نشان می‌دهد'],correct:0},
    {q:'قلم بریل برای چه استفاده می‌شود؟',a:['فشردن نقطه‌ها روی کاغذ','پاک کردن نوشته','اندازه‌گیری فاصلهٔ واژه‌ها','چاپ جوهری'],correct:0},
    {q:'چرا جهت کار با لوح با جهت خواندن فرق دارد؟',a:['چون نقطه‌ها از پشت کاغذ ایجاد می‌شوند','چون بریل همیشه عمودی است','چون کاغذ باید خیس شود','چون شماره‌گذاری تغییر می‌کند'],correct:0},
    {q:'پس از نوشتن با قلم و لوح چه می‌کنیم؟',a:['کاغذ را برمی‌گردانیم تا نوشته خوانده شود','کاغذ را دور می‌اندازیم','نقطه‌ها را پاک می‌کنیم','کاغذ را از وسط می‌بریم'],correct:0},
    {q:'هنگام نوشتن با قلم چه چیزی مهم است؟',a:['فشار کنترل‌شده و جای درست نقطه‌ها','سرعت بسیار زیاد','فشار بیش از حد','نوشتن بدون تثبیت کاغذ'],correct:0},
    {q:'آیا یادگیری این ابزارها جای تمرین خواندن را می‌گیرد؟',a:['خیر؛ مکمل مهارت خواندن و نوشتن است','بله؛ دیگر خواندن لازم نیست','فقط برای آزمون است','فقط برای حروف لاتین است'],correct:0},
    {q:'هدف از تمرین قلم و لوح چیست؟',a:['آشنایی با شیوهٔ دستی ایجاد نقطه‌های بریل','یادگیری تایپ معمولی','تبدیل بریل به خط خوشنویسی','حذف ساختار شش‌نقطه‌ای'],correct:0}
  ]},
  {id:'c7Review',chapterIndex:6,title:'مرور و آزمون نهایی',desc:'جمع‌بندی آموخته‌ها و سنجش سواد پایهٔ بریل',intro:'در این فصل، مفاهیم اصلی را یک‌جا مرور می‌کنی: ساختار سلول، حروف، واژه‌ها، نشانهٔ عدد، علائم نگارشی، جمله‌خوانی و ابزار قلم و لوح.',tips:['در پاسخ به هر سؤال، اول مفهوم را به یاد بیاور.','در تشخیص الگو، نقطه‌ها را با شماره بررسی کن.','اشتباه‌ها نقشهٔ مرور بعدی تو هستند؛ عجله نکن.'],questions:[
    {q:'سلول پایهٔ بریل چند نقطه دارد؟',a:['شش','چهار','هشت','ده'],correct:0},
    {q:'شماره‌گذاری ستون چپ سلول چگونه است؟',a:['۱، ۲، ۳ از بالا به پایین','۴، ۵، ۶ از بالا به پایین','۱، ۴، ۲','۶، ۵، ۴'],correct:0},
    {q:'برای خواندن فارسی بریل در این برنامه از کدام سمت واژه شروع می‌کنیم؟',a:['راست','چپ','وسط','پایین'],correct:0},
    {q:'نشانهٔ عدد چه کاربردی دارد؟',a:['معرفی رقم‌های بعدی','پایان جمله','جداکردن دو واژه','معرفی حرف جدید'],correct:0},
    {q:'برای خواندن جمله باید به چه چیزی توجه کرد؟',a:['ترتیب واژه‌ها، فاصله‌ها و علائم','فقط آخرین حرف','فقط تعداد نقطه‌ها','حذف نشانه‌ها'],correct:0},
    {q:'در قلم و لوح، نقطه‌ها از کدام سمت کاغذ ایجاد می‌شوند؟',a:['پشت کاغذ','روی سطح خواندنی کاغذ','از لبهٔ کاغذ','از میان دو صفحه'],correct:0},
    {q:'اگر در یک حرف بارها اشتباه کنی، بهترین کار چیست؟',a:['مرور الگو و تمرین دوباره','حذف آن حرف از الفبا','تغییر شماره‌گذاری','نادیده گرفتن خطا'],correct:0},
    {q:'هدف این دوره چیست؟',a:['سواد پایهٔ خواندن و ساختن بریل فارسی','حفظ کردن چند نشانه بدون کاربرد','تسلط بر بریل همهٔ زبان‌ها','جایگزینی کامل ابزارهای نابینایان'],correct:0}
  ]}
];
const CHAPTERS = [
  {id:'c1',name:'ورود به دنیای بریل',desc:'آشنایی با خط بریل، تاریخچهٔ لوئی بریل و سلول شش‌نقطه‌ای',time:'۱۰ دقیقه'},
  {id:'c2',name:'الفبای فارسی',desc:'یادگیری حروف در هفت گروه آموزشی و تمرین الگوها',time:'۷ گروه'},
  {id:'c3',name:'از حرف به کلمه',desc:'ترکیب حروف، خواندن واژه‌ها و ساختن آن‌ها با سلول‌های بریل',time:'تمرین خواندن و نوشتن'},
  {id:'c4',name:'اعداد و علائم نگارشی',desc:'نشانهٔ عدد، رقم‌ها، نقطه‌گذاری و نشانه‌های پرکاربرد',time:'اعداد + علائم'},
  {id:'c5',name:'خواندن و نوشتن جمله',desc:'خواندن متن‌های کوتاه و تبدیل جمله از فارسی به بریل',time:'تمرین کاربردی'},
  {id:'c6',name:'قلم و لوح بریل',desc:'آشنایی مقدماتی با ابزار نوشتن و جهت نوشتن با قلم و لوح',time:'آشنایی عملی'},
  {id:'c7',name:'مرور و تثبیت',desc:'جمع‌بندی آموخته‌ها و آمادگی برای آزمون نهایی',time:'مرور نهایی'}
];
const COMPREHENSIVE_EXAMS = [
  {id:'grandExam1',title:'آزمون جامع اول',scope:'فصل‌های ۱ تا ۳ · شناخت سلول، الفبا و خواندن کلمه',requiredChapter:'c3',height:70,questions:[
    {q:'سلول پایهٔ بریل چند جایگاه دارد؟',a:['شش','چهار','هشت','ده'],correct:0},
    {q:'نقطه‌های ستون چپ به چه ترتیبی شماره‌گذاری می‌شوند؟',a:['۱، ۲، ۳ از بالا به پایین','۴، ۵، ۶ از بالا به پایین','۱، ۴، ۲','۶، ۵، ۴'],correct:0},
    {q:'نقطهٔ ۵ در کدام جایگاه است؟',a:['وسط ستون راست','بالای ستون چپ','پایین ستون راست','وسط ستون چپ'],correct:0},
    {q:'برای شروع خواندن واژهٔ فارسی بریل از کدام سمت شروع می‌کنی؟',a:['راست','چپ','وسط','پایین'],correct:0},
    {type:'letter',value:'ب',q:'این الگوی بریل مربوط به کدام حرف است؟',a:['ب','ا','م','ن'],correct:0},
    {type:'letter',value:'م',q:'کدام حرف با این الگو ساخته می‌شود؟',a:['م','ن','ب','آ'],correct:0},
    {type:'word',value:'بابا',q:'این توالی سلول‌ها چه کلمه‌ای را می‌سازد؟',a:['بابا','آب','نان','نام'],correct:0},
    {q:'هر سلول شش‌نقطه‌ای در نوشتار معمولاً نمایندهٔ چیست؟',a:['یک حرف یا نشانه','یک جملهٔ کامل','یک پاراگراف','یک واژهٔ کامل در همهٔ موارد'],correct:0},
    {q:'پس از تشخیص حروف یک واژه، چه چیزی را باید حفظ کنی؟',a:['ترتیب نوشتاری حروف','ترتیب تصادفی سلول‌ها','فقط آخرین حرف','تعداد نقطه‌های روشن'],correct:0},
    {q:'فاصله میان واژه‌ها چه نقشی دارد؟',a:['واژه‌ها را از هم جدا می‌کند','یک حرف تازه است','نشانهٔ عدد است','بخشی از سلول قبلی است'],correct:0}
  ]},
  {id:'grandExam2',title:'آزمون جامع دوم',scope:'فصل‌های ۱ تا ۵ · الفبا، کلمات، اعداد، علائم و جمله',requiredChapter:'c5',height:80,questions:[
    {q:'سلول پایهٔ بریل چند نقطه دارد؟',a:['شش','چهار','هشت','ده'],correct:0},
    {q:'برای خواندن واژهٔ فارسی از کدام سمت آغاز می‌کنیم؟',a:['راست','چپ','وسط','پایین'],correct:0},
    {type:'letter',value:'ک',q:'این الگوی بریل کدام حرف است؟',a:['ک','گ','ل','ف'],correct:0},
    {type:'word',value:'کتاب',q:'این توالی سلول‌ها چه کلمه‌ای را می‌سازد؟',a:['کتاب','کیف','کف','سلام'],correct:0},
    {type:'pattern',dots:[3,4,5,6],q:'این الگو در بریل فارسی این دوره چه کاربردی دارد؟',a:['نشانهٔ عدد','علامت سؤال','حرف الف','فاصله'],correct:0},
    {q:'نشانهٔ عدد به خواننده چه می‌گوید؟',a:['سلول‌های بعدی را عددی بخواند','جمله تمام شده است','واژه بعدی نام خاص است','باید فاصله بگذارد'],correct:0},
    {q:'ویرگول و نقطه در متن چه نقشی دارند؟',a:['مکث و ساختار جمله را نشان می‌دهند','جای حروف را عوض می‌کنند','همهٔ اعداد را حذف می‌کنند','فقط تزئینی‌اند'],correct:0},
    {q:'برای خواندن جملهٔ فارسی بریل بهتر است چه روشی داشته باشی؟',a:['واژه‌به‌واژه و با حفظ ترتیب','خواندن از وسط جمله','نادیده گرفتن فاصله‌ها','خواندن فقط اولین و آخرین حرف'],correct:0},
    {q:'پس از خواندن تک‌تک واژه‌ها چه کاری لازم است؟',a:['درک ارتباط واژه‌ها و معنای جمله','معکوس کردن جمله','حذف فاصله‌ها','شمردن تعداد نقطه‌ها'],correct:0},
    {q:'هنگام نوشتن جمله چه چیزی را باید حفظ کنی؟',a:['ترتیب واژه‌ها و فاصله‌ها','فقط تعداد سلول‌ها','ترتیب تصادفی حروف','حذف علائم'],correct:0},
    {q:'کدام گزینه جملهٔ کامل‌تری است؟',a:['مادر آب داد.','مادر آب','آب مادر','داد'],correct:0},
    {q:'علامت سؤال معمولاً چه چیزی را نشان می‌دهد؟',a:['پرسشی بودن جمله','شروع عدد','فاصلهٔ واژه‌ها','پایان یک بند'],correct:0}
  ]},
  {id:'finalExam',title:'آزمون نهایی بریل‌یار',scope:'جمع‌بندی هفت فصل · سواد پایهٔ بریل فارسی',requiredChapter:'c7',height:100,questions:[
    {q:'سلول پایهٔ بریل چند جایگاه دارد؟',a:['شش','چهار','هشت','ده'],correct:0},
    {q:'شماره‌گذاری ستون چپ سلول چگونه است؟',a:['۱، ۲، ۳ از بالا به پایین','۴، ۵، ۶ از بالا به پایین','۱، ۴، ۲','۶، ۵، ۴'],correct:0},
    {type:'letter',value:'ظ',q:'این الگوی شش‌نقطه‌ای مربوط به کدام حرف است؟',a:['ظ','ذ','ژ','ع'],correct:0},
    {type:'word',value:'مادر',q:'این توالی سلول‌ها چه واژه‌ای را می‌سازد؟',a:['مادر','مادر؟','بار','دور'],correct:0},
    {type:'pattern',dots:[3,4,5,6],q:'این الگو چه نشانه‌ای را نشان می‌دهد؟',a:['نشانهٔ عدد','نقطهٔ پایان جمله','علامت سؤال','حرف ب'],correct:0},
    {q:'نشانهٔ عدد چه کاربردی دارد؟',a:['معرفی رقم‌های بعدی','پایان جمله','جداکردن دو واژه','معرفی حرف جدید'],correct:0},
    {q:'برای خواندن جمله باید به چه چیزی توجه کرد؟',a:['ترتیب واژه‌ها، فاصله‌ها و علائم','فقط آخرین حرف','فقط تعداد نقطه‌ها','حذف نشانه‌ها'],correct:0},
    {q:'در قلم و لوح بریل، نقطه‌ها از کدام سمت کاغذ ایجاد می‌شوند؟',a:['پشت کاغذ','روی سطح خواندنی کاغذ','از لبهٔ کاغذ','از میان دو صفحه'],correct:0},
    {q:'چرا جهت نوشتن با قلم و لوح با جهت خواندن تفاوت دارد؟',a:['چون نقطه‌ها از پشت کاغذ ایجاد می‌شوند','چون شماره‌گذاری سلول عوض می‌شود','چون کاغذ باید خیس شود','چون متن عمودی نوشته می‌شود'],correct:0},
    {q:'لوح بریل چه کاری انجام می‌دهد؟',a:['کاغذ را نگه می‌دارد و جای نقطه‌ها را مشخص می‌کند','نقطه‌ها را با جوهر چاپ می‌کند','متن را به صدا تبدیل می‌کند','حروف را روی نمایشگر نشان می‌دهد'],correct:0},
    {q:'اگر در یک حرف بارها اشتباه کنی، بهترین کار چیست؟',a:['مرور الگو و تمرین دوباره','حذف آن حرف از الفبا','تغییر شماره‌گذاری','نادیده گرفتن خطا'],correct:0},
    {q:'هدف اصلی این دوره چیست؟',a:['سواد پایهٔ خواندن و ساختن بریل فارسی','حفظ چند نشانه بدون کاربرد','تسلط بر بریل همهٔ زبان‌ها','جایگزینی کامل ابزارهای نابینایان'],correct:0}
  ]}
];
function comprehensiveExamMeta(id){return COMPREHENSIVE_EXAMS.find(x=>x.id===id)||null;}
function comprehensiveExamReady(id){
 const x=comprehensiveExamMeta(id);if(!x)return false;
 return profile().completedChapters.includes(x.requiredChapter);
}
function makeComprehensiveQuestions(id){
 const x=comprehensiveExamMeta(id);if(!x)return [];
 const salt=Array.from(id).reduce((n,c)=>n+c.charCodeAt(0),0);
 return x.questions.map((q,i)=>{const shift=(i+salt)%q.a.length;return {...q,a:q.a.slice(shift).concat(q.a.slice(0,shift)),correct:(q.correct-shift+q.a.length)%q.a.length};});
}

const QUIZ = [
  {q:'خط بریل در شکل پایهٔ شش‌نقطه‌ای، چند جایگاه دارد؟',a:['۴ جایگاه','۵ جایگاه','۶ جایگاه','۸ جایگاه'],correct:2},
  {q:'نقطهٔ شمارهٔ ۱ در کدام جایگاه است؟',a:['بالا، سمت چپ','بالا، سمت راست','پایین، سمت چپ','وسط، سمت راست'],correct:0},
  {q:'نقطهٔ شمارهٔ ۴ کجاست؟',a:['وسط، سمت چپ','بالا، سمت راست','پایین، سمت راست','پایین، سمت چپ'],correct:1},
  {q:'نقطهٔ شمارهٔ ۵ در کدام جایگاه قرار دارد؟',a:['بالا، سمت راست','وسط، سمت چپ','وسط، سمت راست','پایین، سمت راست'],correct:2},
  {q:'ترتیب شماره‌گذاری ستون چپ چیست؟',a:['۴، ۵، ۶','۱، ۲، ۳','۱، ۴، ۲','۳، ۲، ۱'],correct:1},
  {q:'ترتیب شماره‌گذاری ستون راست چیست؟',a:['۱، ۲، ۳','۲، ۴، ۶','۴، ۵، ۶','۶، ۵، ۴'],correct:2},
  {q:'دو ستون سلول بریل چگونه شماره‌گذاری می‌شوند؟',a:['هر دو از چپ به راست','هر دو از راست به چپ','اول ستون راست، بعد چپ','ابتدا ستون چپ از بالا به پایین، سپس ستون راست'],correct:3}
];
function wordsForGroup(groupIndex){
  return (WORDS_BY_GROUP[groupIndex]||[]).map(word=>({word,chars:Array.from(word)}));
}
function groupLessonMeta(id){
  for(let i=0;i<GROUPS.length;i++){
    const g=GROUPS[i];
    for(const kind of ['letters1','letters2','words','exam'])if(g.ids[kind]===id)return {groupIndex:i,group:g,kind};
  }
  return null;
}
function extraLessonMeta(id){return EXTRA_LESSONS.find(x=>x.id===id)||null;}
function renderWordCells(chars,compact=true){
  return `<div class="word-cell-sequence" dir="rtl">${chars.map((ch,i)=>{const item=LETTER_BY_NAME[ch];return `<div class="word-cell"><span class="word-cell-label">حرف ${fmt(i+1)}</span>${item?renderCell(item.dots,compact,'static',true):''}</div>`;}).join('')}</div>`;
}
function makeGroupExamQuestions(groupIndex){
  const g=GROUPS[groupIndex],words=wordsForGroup(groupIndex);
  const rotate=(arr,shift)=>arr.slice(shift%arr.length).concat(arr.slice(0,shift%arr.length));
  const letterQuestions=g.letters.map((letter,i)=>({type:'letter',value:letter,q:'این الگوی بریل مربوط به کدام حرف است؟',choices:rotate(g.letters,i+groupIndex),correct:letter}));
  const wordQuestions=words.slice(0,3).map((w,i)=>({type:'word',value:w,q:'این توالی سلول‌ها چه کلمه‌ای را می‌سازد؟',choices:rotate([w.word,words[(i+1)%words.length].word,words[(i+2)%words.length].word],i+1),correct:w.word}));
  return [...letterQuestions,...wordQuestions];
}
const LEVELS = [
  {name:'جوجهٔ تازه‌وارد',height:0,tag:'آشنایی با دنیای بریل'},
  {name:'جغد نوآموز',height:100,tag:'اولین قدم‌ها'},
  {name:'جغد کاوشگر',height:230,tag:'جست‌وجوی دانش'},
  {name:'جغد دانا',height:380,tag:'درک عمیق‌تر'},
  {name:'جغد پژوهشگر',height:550,tag:'دانش گسترده‌تر'},
  {name:'جغد استادکار',height:760,tag:'یادگیری حرفه‌ای'},
  {name:'استاد جغد',height:1000,tag:'نماد خرد و دانایی'}
];
const BADGES = [
  {id:'first-dot',name:'چشم تیزبین',desc:'شناخت درست جایگاه نقطه‌ها',icon:'eye'},
  {id:'first-lesson',name:'اولین پرواز',desc:'پایان موفق اولین درس',icon:'feather'},
  {id:'first-letter',name:'حرف‌شناس',desc:'ساختن نخستین الگوی بریل',icon:'grid'},
  {id:'first-word',name:'اولین خوانش',desc:'خواندن یک کلمهٔ کامل',icon:'book'},
  {id:'steady',name:'بال‌های باز',desc:'سه روز یادگیری پیوسته',icon:'wing'},
  {id:'quiz',name:'دقت دانایی',desc:'قبولی در آزمون جامع',icon:'target'},
  {id:'writer',name:'نویسندهٔ نقطه‌ها',desc:'ساختن نخستین کلمه با بریل',icon:'pen'},
  {id:'master',name:'استاد بریل',desc:'تکمیل مسیر یادگیری',icon:'crown'}
];

const fallbackStore = new Map();
function storedGet(key){try{return window.localStorage.getItem(key);}catch(e){return fallbackStore.has(key)?fallbackStore.get(key):null;}}
function storedSet(key,value){try{window.localStorage.setItem(key,value);}catch(e){fallbackStore.set(key,String(value));}}
let db = loadDB();
let currentPage = 'home';
let openChapter = 'c1';
let lessonState = null;
let reviewTab = 'smart';
let practiceLetter = 'ا';
let practiceDots = [];
let toastTimer = null;

function defaultSettings(){return {theme:'olive',textSize:'normal',density:'balanced',showDotNumbers:true,reduceMotion:false};}
function newProfile(name='یادگیرنده',passwordHash=''){
  return {id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),name,passwordHash,height:0,completedLessons:[],completedChapters:[],learnedLetters:[],badges:[],attempts:0,correct:0,letterStats:{},settings:defaultSettings(),createdAt:new Date().toISOString()};
}
function loadDB(){
  try{const x=JSON.parse(storedGet(STORE_KEY));if(x&&Array.isArray(x.profiles)&&x.profiles.length){x.profiles.forEach(p=>{p.settings={...defaultSettings(),...(p.settings||{})};p.completedLessons=p.completedLessons||[];p.completedChapters=p.completedChapters||[];p.learnedLetters=p.learnedLetters||[];p.badges=p.badges||[];p.letterStats=p.letterStats||{};});return x;}}catch(e){}
  const p=newProfile();return {active:p.id,profiles:[p]};
}
function saveDB(){storedSet(STORE_KEY,JSON.stringify(db));}
function profile(){return db.profiles.find(p=>p.id===db.active)||db.profiles[0];}
function safe(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function fmt(n){return Number(n||0).toLocaleString('fa-IR');}
function dotsText(ds){return ds.join('، ');}
function levelFor(height){let current=LEVELS[0];for(const lv of LEVELS){if(height>=lv.height)current=lv;}const i=LEVELS.indexOf(current);return {current,next:LEVELS[i+1]||null,index:i};}
function toast(msg){const el=document.getElementById('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600);}
function icon(name){
 const paths={eye:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',feather:'<path d="M20 4C11 4 5 9 5 16c0 2 1 3 3 3 7 0 12-6 12-15Z"/><path d="M4 21 15 10M8 17l-3-3m7-1-2-3"/>',grid:'<rect x="4" y="4" width="6" height="6" rx="2"/><rect x="14" y="4" width="6" height="6" rx="2"/><rect x="4" y="14" width="6" height="6" rx="2"/><rect x="14" y="14" width="6" height="6" rx="2"/>',book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21Zm0 0V21M8 7h8M8 11h8"/>',wing:'<path d="M3 16c5-1 6-8 12-10 2-.7 4-.5 6 0-3 3-4 8-8 11-2 2-6 2-10-1Z"/><path d="M4 18c4-3 7-5 12-8"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',pen:'<path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z"/><path d="m14 7 3 3"/>',crown:'<path d="m3 8 5 4 4-7 4 7 5-4-2 11H5L3 8Z"/><path d="M5 22h14"/>',check:'<path d="m5 12 4 4L19 6"/>',lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',plane:'<path d="m3 14 18-8-6 16-3-7-9-1Z"/><path d="m12 15 5-5"/>'};
 return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.grid}</svg>`;
}
function applySettings(){const s=profile().settings;document.body.dataset.theme=s.theme;document.body.dataset.text=s.textSize;document.body.dataset.density=s.density;document.body.classList.toggle('reduce-motion',!!s.reduceMotion);document.getElementById('top-profile-name').textContent=profile().name;}
function updateNav(){document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.page===currentPage));}
function go(page){currentPage=page;lessonState=null;render();window.scrollTo({top:0,behavior:profile().settings.reduceMotion?'auto':'smooth'});}
function currentNextLesson(){
 const p=profile();
 if(!p.completedLessons.includes('intro'))return {id:'intro',name:'آشنایی با بریل',desc:'خط بریل، لوئی بریل و شش نقطه'};
 for(const g of GROUPS){
   for(const kind of ['letters1','letters2','words','exam']){
     const id=g.ids[kind];
     if(!p.completedLessons.includes(id)){
       const labels={letters1:'آموزش حروف',letters2:'ادامهٔ حروف',words:'ترکیب و خواندن کلمات',exam:'آزمون گروه'};
       return {id,name:`${g.name} · ${labels[kind]}`,desc:kind==='words'?'خواندن واژه‌های ساخته‌شده از حروف آموخته‌شده':kind==='exam'?'سنجش حروف و کلمات این گروه':'یادگیری و ساخت الگوهای بریل'};
     }
   }
 }
 const flow=[
   {lesson:'c3Words',station:'grandExam1'},
   {lesson:'c4Numbers'},
   {lesson:'c5Sentences',station:'grandExam2'},
   {lesson:'c6Slate'},
   {lesson:'c7Review',station:'finalExam'}
 ];
 for(const step of flow){
   if(step.lesson&&!p.completedLessons.includes(step.lesson)){const x=extraLessonMeta(step.lesson);return {id:x.id,name:x.title,desc:x.desc};}
   if(step.station&&!p.completedLessons.includes(step.station)){const x=comprehensiveExamMeta(step.station);return {id:x.id,name:x.title,desc:x.scope};}
 }
 return {id:null,name:'مسیر آموزشی تکمیل شد',desc:'می‌توانی مرور هوشمند و تمرین آزاد را ادامه بدهی.'};
}
function homePage(){
 const p=profile(),lv=levelFor(p.height),next=currentNextLesson(),percent=Math.min(100,p.height/10),reviews=Object.values(p.letterStats).filter(x=>x.due&&x.due<=Date.now()).length;
 return `<div class="welcome-grid card">
   <div class="welcome-copy"><span class="welcome-label">${icon('feather')} شروع آرام، پیشرفت ماندگار</span><h1>سلام ${safe(p.name)}،<br>آماده‌ای کمی بالاتر پرواز کنیم؟</h1><p>قدم‌به‌قدم با خط بریل فارسی آشنا می‌شوی؛ اول ساختار نقطه‌ها را می‌شناسی، بعد حروف را می‌خوانی و خودت می‌سازی.</p><div class="hero-actions"><button class="btn btn-primary" data-action="start-next">${next.id?'ادامهٔ یادگیری':'مشاهدهٔ مسیر'} <span aria-hidden="true">←</span></button><button class="btn btn-outline" data-page="path">دیدن مسیر کامل</button></div></div>
   <div class="mascot-wrap"><div class="mascot-note"><strong>راهنمای مسیر</strong>«هر نقطه جای خودش را دارد؛ با هم پیدایشان می‌کنیم.»</div><img src="assets/owl-hero.jpg" alt="شخصیت راهنمای جغد، با شنل زیتونی و دفتر بریل"></div>
 </div>
 <div class="stats-grid">
   <section class="card stat-card"><div class="stat-head"><span>ارتفاع پرواز</span><span class="stat-icon">${icon('plane')}</span></div><div class="stat-value">${fmt(p.height)} <small style="font-size:12px;font-weight:600">متر</small></div><div class="mini-progress"><span style="width:${percent}%"></span></div><div class="stat-foot">از مسیر هزارمتری رشد</div></section>
   <section class="card stat-card"><div class="stat-head"><span>سطح فعلی</span><span class="stat-icon">${icon('feather')}</span></div><div class="stat-value" style="font-size:19px">${lv.current.name}</div><div class="stat-foot">مرحلهٔ ${fmt(lv.index+1)} از ۷</div></section>
   <section class="card stat-card"><div class="stat-head"><span>درس‌های تکمیل‌شده</span><span class="stat-icon">${icon('book')}</span></div><div class="stat-value">${fmt(p.completedLessons.length)}</div><div class="stat-foot">از مسیر آموزشی</div></section>
   <section class="card stat-card"><div class="stat-head"><span>مرورهای موعدرسیده</span><span class="stat-icon">${icon('clock')}</span></div><div class="stat-value">${fmt(reviews)}</div><div class="stat-foot">مرور پیشنهادی؛ قابل تعویق</div></section>
 </div>
 <div class="home-lower">
   <section class="card continue-card"><div class="section-title"><h2>قدم بعدی تو</h2><small>مسیر آموزشی</small></div><div class="continue-row"><div><div class="lesson-meta"><span>فصل ${p.completedChapters.includes('c1')?'۲':'۱'}</span><span>•</span><span>${next.id?'درس پیشنهادی':'مرور مسیر'}</span></div><div class="lesson-title">${safe(next.name)}</div><p class="lesson-desc">${safe(next.desc)}</p></div><div class="lesson-seal">${icon('book')}</div></div><div style="margin-top:17px"><button class="btn btn-primary btn-sm" data-action="start-next">${next.id?'شروع این درس':'رفتن به مسیر'} ←</button></div></section>
   <section class="card quick-cell"><div class="tiny-cell-wrap">${renderCell([],true,'static')}</div><div class="quick-cell-copy"><h2>سلول شش‌نقطه‌ای</h2><p>شماره‌گذاری را یک بار دیگر مرور کن و جای هر شش نقطه را ببین.</p><button class="btn btn-secondary btn-sm" data-action="start-next">شروع درس معرفی</button></div></section>
 </div>`;
}
function pageHeading(title,desc,kicker='مسیر یادگیری'){return `<div class="page-heading"><div><div class="eyebrow">${kicker}</div><h1>${title}</h1><p>${desc}</p></div></div>`;}
function chapterAccess(i){
 const p=profile();if(i===0)return true;
 if(i===3)return p.completedChapters.includes('c3')&&p.completedLessons.includes('grandExam1');
 if(i===5)return p.completedChapters.includes('c5')&&p.completedLessons.includes('grandExam2');
 return p.completedChapters.includes(CHAPTERS[i-1].id);
}
function chapterDone(id){return profile().completedChapters.includes(id);}
function lessonUnlocked(id){
 const p=profile();
 if(p.completedLessons.includes(id))return true;
 if(id==='intro')return true;
 const station=comprehensiveExamMeta(id);
 if(station)return comprehensiveExamReady(id);
 const meta=groupLessonMeta(id);
 if(meta){
   const {groupIndex,group,kind}=meta;
   if(kind==='letters1')return groupIndex===0?p.completedChapters.includes('c1'):p.completedLessons.includes(GROUPS[groupIndex-1].ids.exam);
   if(kind==='letters2')return p.completedLessons.includes(group.ids.letters1);
   if(kind==='words')return p.completedLessons.includes(group.ids.letters2);
   if(kind==='exam')return p.completedLessons.includes(group.ids.words);
 }
 const extra=extraLessonMeta(id);
 if(extra)return chapterAccess(extra.chapterIndex);
 return false;
}
function lessonRow(id,title,desc){const unlocked=lessonUnlocked(id),done=profile().completedLessons.includes(id);return `<div class="path-lesson"><div><strong>${safe(title)}</strong><small>${safe(desc)}</small></div><button class="btn ${done?'btn-secondary':'btn-outline'} btn-sm" data-action="start-lesson" data-id="${id}" ${unlocked?'':'disabled'}>${done?'مرور':unlocked?'شروع درس':'قفل'}</button></div>`;}
function chapterBody(i){
 if(i===0)return `<div class="lesson-list">${lessonRow('intro','درس اول: آشنایی با بریل','حدود ۱۰ دقیقه · آشنایی با تاریخچه، سلول و شماره‌گذاری')}</div>`;
 if(i===1){return `<div class="lesson-list">${GROUPS.map((g,gi)=>`<div class="group-label">${g.name} <span style="font-weight:500;color:var(--muted)">· ${g.letters.join('، ')}</span></div>${g.lessons.map(([id,n,d])=>lessonRow(id,n,d)).join('')}`).join('')}</div>`;}
 const extra=EXTRA_LESSONS.find(x=>x.chapterIndex===i);
 return `<div class="lesson-list">${extra?lessonRow(extra.id,extra.title,extra.desc):''}</div>`;
}
function stationCard(id){
 const x=comprehensiveExamMeta(id),p=profile(),done=p.completedLessons.includes(id),ready=lessonUnlocked(id);
 const status=done?'قبول‌شده':ready?'آمادهٔ آزمون':'قفل‌شده';
 const label=done?'مرور آزمون':ready?'شروع آزمون':'پس از تکمیل فصل';
 return `<div class="exam-station"><div class="exam-card"><div><strong>${x.title}</strong><small>${x.scope} · حداقل قبولی ۸۵٪</small></div><div class="exam-card-actions"><span class="chapter-status">${status}</span><button class="btn ${done?'btn-secondary':'btn-outline'} btn-sm" data-action="start-lesson" data-id="${id}" ${ready?'':'disabled'}>${label}</button></div></div></div>`;
}
function pathPage(){
 const p=profile(),doneCount=p.completedChapters.length,percent=Math.round(doneCount/7*100);
 let track='';CHAPTERS.forEach((c,i)=>{
   track+=`<section class="chapter-block ${chapterDone(c.id)?'is-done':chapterAccess(i)?'is-current':'is-locked'}"><div class="chapter-marker">${chapterDone(c.id)?icon('check'):fmt(i+1)}</div><div class="chapter-card"><button class="chapter-head" data-action="toggle-chapter" data-id="${c.id}" aria-expanded="${openChapter===c.id}"><div class="chapter-info"><div class="chapter-kicker">فصل ${fmt(i+1)} · ${c.time}</div><div class="chapter-name">${c.name}</div><p class="chapter-desc">${c.desc}</p></div><div class="chapter-side"><span class="chapter-status">${chapterDone(c.id)?'تکمیل‌شده':chapterAccess(i)?'فصل فعلی':'قفل‌شده'}</span><svg class="chevron" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></div></button><div class="chapter-body" ${openChapter===c.id?'':'hidden'}>${chapterBody(i)}</div></div></section>`;
   if(i===2)track+=stationCard('grandExam1');
   if(i===4)track+=stationCard('grandExam2');
 });
 track+=stationCard('finalExam');
 return `${pageHeading('مسیر یادگیری','هفت فصل آموزشی؛ از شناخت سلول تا خواندن و نوشتن متن‌های ساده.')}<div class="path-intro"><div><strong>پیشرفت کلی مسیر</strong><p>${fmt(doneCount)} فصل از ۷ فصل تکمیل شده است.</p></div><div class="path-progress"><span style="width:${percent}%"></span></div></div><div class="path-track">${track}</div>`;
}
function lessonHeader(title,step,total){const percent=Math.round((step+1)/total*100);return `<div class="lesson-top"><button class="back-link" data-action="back-to-path">${icon('check')} خروج از درس</button><div class="lesson-progress"><span>بخش ${fmt(step+1)} از ${fmt(total)}</span><div class="lesson-progress-bar"><i style="width:${percent}%"></i></div></div></div><div class="eyebrow">درس آموزشی</div><h1>${title}</h1>`;}
function introLesson(){
 const s=lessonState;
 if(s.step===0)return `<div class="lesson-shell"><div class="lesson-top"><button class="back-link" data-action="back-to-path">${icon('check')} بازگشت به مسیر</button><div class="lesson-progress"><span>بخش ۱ از ۳</span><div class="lesson-progress-bar"><i style="width:33%"></i></div></div></div><section class="card lesson-card"><div class="eyebrow">فصل اول · آشنایی</div><h1>بریل؛ زبانِ نقطه‌ها</h1><p class="lead">بریل یک نظام نوشتاری لمسی است. حروف، اعداد و نشانه‌ها با ترکیب نقطه‌های برجسته ساخته می‌شوند؛ چیزی که با لمس خوانده می‌شود، نه با نگاه کردن.</p><div class="lesson-columns"><div class="lesson-info-box"><h3>از لوئی بریل تا امروز</h3><p>لوئی بریل در سدهٔ نوزدهم این نظام را توسعه داد تا افراد نابینا بتوانند مستقل‌تر بخوانند و بنویسند. امروز بریل برای زبان‌ها و کاربردهای گوناگون به کار می‌رود. در این دوره، با شکل پایهٔ بریل فارسی آشنا می‌شوی.</p><p style="margin-top:12px">هدف ما این است که جایگاه نقطه‌ها را بشناسی، الگوها را تشخیص بدهی و کم‌کم کلمه و جمله بخوانی و بسازی.</p></div><div class="lesson-visual"><img src="assets/owl-calm.jpg" alt="راهنمای جغد با شنل زیتونی و دفترچهٔ بریل"></div></div><div class="lesson-actions"><span class="muted" style="font-size:11px">زمان پیشنهادی: حدود ۱۰ دقیقه</span><button class="btn btn-primary" data-action="lesson-next">آشنایی با شش نقطه ←</button></div></section></div>`;
 if(s.step===1)return `<div class="lesson-shell"><div class="lesson-top"><button class="back-link" data-action="back-to-path">${icon('check')} بازگشت به مسیر</button><div class="lesson-progress"><span>بخش ۲ از ۳</span><div class="lesson-progress-bar"><i style="width:66%"></i></div></div></div><section class="card lesson-card"><div class="eyebrow">ساختار سلول</div><h1>شش نقطه، در دو ستون</h1><p class="lead">هر سلول بریل شش جایگاه دارد. شماره‌گذاری همیشه از بالا به پایین است: اول ستون چپ، بعد ستون راست. روی نقطهٔ شمارهٔ ۵ بزن تا جای آن را پیدا کنیم.</p><div class="dot-number-grid"><div>${renderCell(s.selectedDot?[s.selectedDot]:[],false,'intro',true)}</div><div class="position-legend"><b>ستون چپ:</b> از بالا به پایین ۱، ۲، ۳<br><b>ستون راست:</b> از بالا به پایین ۴، ۵، ۶<br><span style="color:var(--olive)">نقطهٔ ۵ = وسطِ ستون راست</span></div></div>${s.dotFeedback?`<div class="feedback ${s.dotFeedback==='ok'?'good':'bad'}">${s.dotFeedback==='ok'?'آفرین! نقطهٔ ۵ در ردیف میانیِ ستون راست است.':'این جایگاه نقطهٔ '+s.selectedDot+' است. نقطهٔ ۵ را در ستون راست، ردیف میانی پیدا کن.'}</div>`:''}<div class="lesson-actions"><button class="btn btn-outline" data-action="lesson-prev">قبلی</button><button class="btn btn-primary" data-action="lesson-next" ${s.dotFeedback==='ok'?'':'disabled'}>رفتن به سنجش ←</button></div></section></div>`;
 return quizPage();
}
function quizPage(){
 const s=lessonState;
 if(s.quizIndex<QUIZ.length){const q=QUIZ[s.quizIndex],chosen=s.answers[s.quizIndex];return `<div class="lesson-shell"><div class="lesson-top"><button class="back-link" data-action="back-to-path">${icon('check')} خروج از درس</button><div class="lesson-progress"><span>سنجش پایانی · ${fmt(s.quizIndex+1)} از ${fmt(QUIZ.length)}</span><div class="lesson-progress-bar"><i style="width:${Math.round((s.quizIndex+1)/QUIZ.length*100)}%"></i></div></div></div><section class="card lesson-card"><div class="eyebrow">سنجش پایانی · بدون محدودیت زمانی</div><div class="quiz-progress">${QUIZ.map((_,i)=>`<i class="${i<=s.quizIndex?'done':''}"></i>`).join('')}</div><h2 class="quiz-question">${q.q}</h2><div class="answer-list">${q.a.map((a,i)=>`<button class="answer-option ${chosen===i?'selected':''}" data-action="quiz-answer" data-answer="${i}">${a}</button>`).join('')}</div>${s.quizFeedback?`<div class="feedback bad">یک گزینه را انتخاب کن تا ادامه بدهی.</div>`:''}<div class="lesson-actions"><button class="btn btn-outline" data-action="lesson-prev">بازگشت</button><button class="btn btn-primary" data-action="quiz-next" ${chosen===undefined?'disabled':''}>${s.quizIndex===QUIZ.length-1?'پایان سنجش':'سؤال بعد'} ←</button></div></section></div>`;}
 const score=s.answers.reduce((n,a,i)=>n+(a===QUIZ[i].correct?1:0),0),pct=Math.round(score/QUIZ.length*100),pass=pct>=85;
 return `<div class="lesson-shell"><section class="card result-panel"><div class="result-icon">${icon(pass?'check':'target')}</div><div class="eyebrow">نتیجهٔ سنجش پایانی</div><h2>${pass?'اولین فصل با موفقیت تمام شد!':'هنوز یک دور مرور لازم داریم.'}</h2><p>امتیاز تو ${fmt(score)} از ${fmt(QUIZ.length)} است (${fmt(pct)}٪). حداقل نمرهٔ قبولی این درس ۸۵٪ است. ${pass?'حالا مسیر الفبای فارسی برایت باز می‌شود.':'پاسخ‌های نادرست را مرور کن و دوباره امتحان بده؛ چیزی از دست نمی‌دهی.'}</p><div class="height-number">${fmt(pct)}٪</div><div class="lesson-actions" style="justify-content:center"><button class="btn btn-primary" data-action="${pass?'complete-intro':'retry-quiz'}">${pass?'رفتن به فصل الفبا':'تلاش دوباره'} ←</button><button class="btn btn-outline" data-action="back-to-path">بازگشت به مسیر</button></div></section></div>`;
}
function letterLesson(){
 const s=lessonState,meta=groupLessonMeta(s.id),g=meta.group,partIndex=meta.kind==='letters1'?0:1,list=g.parts[partIndex],item=LETTER_BY_NAME[list[s.letterIndex]];
 return `<div class="lesson-shell"><div class="lesson-top"><button class="back-link" data-action="back-to-path">${icon('check')} خروج از درس</button><div class="lesson-progress"><span>حرف ${fmt(s.letterIndex+1)} از ${fmt(list.length)}</span><div class="lesson-progress-bar"><i style="width:${Math.round((s.letterIndex+1)/list.length*100)}%"></i></div></div></div><section class="card lesson-card"><div class="eyebrow">${g.name} · ${meta.kind==='letters1'?'بخش اول حروف':'بخش دوم حروف'}</div><h1>حرف «${item.letter}»</h1><p class="lead">الگوی این حرف را ببین. سپس همان نقطه‌ها را در سلول سمت راست روشن کن. شماره‌ها مطابق ساختار ثابت سلول بریل نمایش داده می‌شوند.</p><div class="letter-learning"><div class="letter-display"><div class="muted">الگوی مرجع</div><div class="letter-glyph">${item.letter}</div>${renderCell(item.dots,true,'static',true)}<div class="letter-pattern">نقطه‌های روشن: ${dotsText(item.dots)}</div></div><div class="builder-card"><h3>حالا خودت بساز</h3><p>نقطه‌ها را انتخاب کن و پاسخ را بررسی کن.</p>${renderCell(s.selectedDots,false,'lesson',true)}<div class="wrap" style="justify-content:center"><button class="btn btn-primary btn-sm" data-action="letter-check">بررسی پاسخ</button><button class="btn btn-outline btn-sm" data-action="clear-letter">پاک‌کردن</button></div>${s.letterFeedback?`<div class="feedback ${s.letterFeedback==='ok'?'good':'bad'}">${s.letterFeedback==='ok'?'درست ساختی؛ الگو با مرجع یکی است.':'هنوز دقیقاً یکسان نیست. راهنما: نقطه‌های '+dotsText(item.dots)+' باید روشن باشند.'}</div>`:''}</div></div><div class="lesson-actions"><span class="muted" style="font-size:11px">تمرین بدون محدودیت و بدون کسر امتیاز</span><button class="btn btn-primary" data-action="letter-next" ${s.letterFeedback==='ok'?'':'disabled'}>${s.letterIndex===list.length-1?'پایان این بخش':'حرف بعدی'} ←</button></div></section></div>`;
}
function wordsLesson(){
 const meta=groupLessonMeta(lessonState.id),g=meta.group,words=wordsForGroup(meta.groupIndex),s=lessonState,w=words[s.quizIndex],pattern=renderWordCells(w.chars,true);
 const options=[w.word,words[(s.quizIndex+1)%words.length].word,words[(s.quizIndex+2)%words.length].word];
 return `<div class="lesson-shell"><div class="lesson-top"><button class="back-link" data-action="back-to-path">${icon('check')} خروج از درس</button><div class="lesson-progress"><span>کلمه ${fmt(s.quizIndex+1)} از ${fmt(words.length)}</span><div class="lesson-progress-bar"><i style="width:${Math.round((s.quizIndex+1)/words.length*100)}%"></i></div></div></div><section class="card lesson-card"><div class="eyebrow">${g.name} · ترکیب حروف</div><h1>این کلمه را بخوان</h1><p class="lead">نخستین حرف کلمه در سمت راست قرار دارد. از راست به چپ پیش برو و سلول‌ها را یکی‌یکی بخوان.</p><div class="word-reading-frame">${pattern}</div><div class="answer-list" style="margin-top:18px">${options.map(a=>`<button class="answer-option ${s.wordAnswer===a?'selected':''}" data-action="word-answer" data-word="${a}">${a}</button>`).join('')}</div>${s.wordFeedback?`<div class="feedback ${s.wordFeedback==='ok'?'good':'bad'}">${s.wordFeedback==='ok'?'درست خواندی!':'این کلمه را دوباره از سلول سمت راست شروع کن.'}</div>`:''}<div class="lesson-actions"><span class="muted" style="font-size:11px">شمارهٔ نقطه‌ها در هر سلول قابل مشاهده است.</span><button class="btn btn-primary" data-action="word-check" ${s.wordAnswer?'':'disabled'}>بررسی پاسخ ←</button></div></section></div>`;
}
function groupExamPage(){
 const s=lessonState,meta=groupLessonMeta(s.id),g=meta.group,qs=s.examQuestions||makeGroupExamQuestions(meta.groupIndex),score=s.examAnswers.reduce((n,a,i)=>n+(a===qs[i].correct?1:0),0),pct=Math.round(score/qs.length*100),pass=pct>=85;
 if(s.examResult){return `<div class="lesson-shell"><section class="card result-panel"><div class="result-icon">${icon(pass?'check':'target')}</div><div class="eyebrow">نتیجهٔ ${g.name}</div><h2>${pass?'آفرین! گروه را با موفقیت گذراندی.':'این گروه هنوز به یک دور تمرین دیگر نیاز دارد.'}</h2><p>نتیجهٔ تو ${fmt(score)} از ${fmt(qs.length)} سؤال (${fmt(pct)}٪) است. حداقل قبولی ۸۵٪ است. ${pass?'حالا آموزش گروه بعدی باز می‌شود.':'پاسخ‌هایت را مرور کن و دوباره امتحان بده.'}</p><div class="height-number">${fmt(pct)}٪</div><div class="lesson-actions" style="justify-content:center"><button class="btn btn-primary" data-action="${pass?'complete-group-exam':'retry-group-exam'}">${pass?'بازگشت به مسیر':'تلاش دوباره'} ←</button><button class="btn btn-outline" data-action="back-to-path">بعداً</button></div></section></div>`;}
 const q=qs[s.examIndex],selected=s.examAnswers[s.examIndex];
 const visual=q.type==='letter'?renderCell(LETTER_BY_NAME[q.value].dots,true,'static',true):renderWordCells(q.value.chars,true);
 return `<div class="lesson-shell"><div class="lesson-top"><button class="back-link" data-action="back-to-path">${icon('check')} خروج از آزمون</button><div class="lesson-progress"><span>سؤال ${fmt(s.examIndex+1)} از ${fmt(qs.length)}</span><div class="lesson-progress-bar"><i style="width:${Math.round((s.examIndex+1)/qs.length*100)}%"></i></div></div></div><section class="card lesson-card"><div class="eyebrow">آزمون تسلط · ${g.name}</div><div class="quiz-progress">${qs.map((_,i)=>`<i class="${i<=s.examIndex?'done':''}"></i>`).join('')}</div><h1 class="quiz-question">${q.q}</h1><div class="exam-pattern-wrap">${visual}</div><div class="answer-list">${q.choices.map(ch=>`<button class="answer-option ${selected===ch?'selected':''}" data-action="exam-answer" data-answer="${safe(ch)}">${safe(ch)}</button>`).join('')}</div><div class="lesson-actions"><span class="muted" style="font-size:11px">بدون زمان‌سنج · حداقل قبولی ۸۵٪</span><button class="btn btn-primary" data-action="exam-next" ${selected===undefined?'disabled':''}>${s.examIndex===qs.length-1?'پایان آزمون':'سؤال بعد'} ←</button></div></section></div>`;
}
function extraLessonPage(){
 const s=lessonState,x=extraLessonMeta(s.id);
 if(s.step===0)return `<div class="lesson-shell"><div class="lesson-top"><button class="back-link" data-action="back-to-path">${icon('check')} بازگشت به مسیر</button><span class="muted">فصل ${fmt(x.chapterIndex+1)}</span></div><section class="card lesson-card"><div class="eyebrow">${x.title}</div><h1>${x.title}</h1><p class="lead">${x.intro}</p><div class="lesson-info-box"><h3>نکته‌های این درس</h3><ul>${x.tips.map(t=>`<li>${t}</li>`).join('')}</ul>${x.id==='c4Numbers'?`<div style="display:flex;align-items:center;gap:12px;margin-top:12px"><div>${renderCell([3,4,5,6],true,'static',true)}</div><small class="muted">نشانهٔ عدد · نقاط ۳، ۴، ۵ و ۶</small></div>`:''}</div><div class="lesson-actions"><span class="muted" style="font-size:11px">آموزش کوتاه + سنجش پایانی</span><button class="btn btn-primary" data-action="extra-start-quiz">شروع سنجش ←</button></div></section></div>`;
 const qs=s.extraQuestions||x.questions;
 if(s.quizIndex<qs.length){const q=qs[s.quizIndex],selected=s.answers[s.quizIndex];return `<div class="lesson-shell"><div class="lesson-top"><button class="back-link" data-action="back-to-path">${icon('check')} خروج از درس</button><div class="lesson-progress"><span>سؤال ${fmt(s.quizIndex+1)} از ${fmt(qs.length)}</span><div class="lesson-progress-bar"><i style="width:${Math.round((s.quizIndex+1)/qs.length*100)}%"></i></div></div></div><section class="card lesson-card"><div class="eyebrow">سنجش · ${x.title}</div><div class="quiz-progress">${qs.map((_,i)=>`<i class="${i<=s.quizIndex?'done':''}"></i>`).join('')}</div><h2 class="quiz-question">${q.q}</h2><div class="answer-list">${q.a.map((a,i)=>`<button class="answer-option ${selected===i?'selected':''}" data-action="extra-answer" data-answer="${i}">${a}</button>`).join('')}</div><div class="lesson-actions"><button class="btn btn-outline" data-action="back-to-path">خروج</button><button class="btn btn-primary" data-action="extra-next" ${selected===undefined?'disabled':''}>${s.quizIndex===qs.length-1?'پایان سنجش':'سؤال بعد'} ←</button></div></section></div>`;}
 const score=s.answers.reduce((n,a,i)=>n+(a===qs[i].correct?1:0),0),pct=Math.round(score/qs.length*100),pass=pct>=85;
 return `<div class="lesson-shell"><section class="card result-panel"><div class="result-icon">${icon(pass?'check':'target')}</div><div class="eyebrow">نتیجهٔ درس</div><h2>${pass?'درس را با موفقیت گذراندی.':'یک مرور دیگر لازم داریم.'}</h2><p>نتیجهٔ تو ${fmt(score)} از ${fmt(qs.length)} سؤال (${fmt(pct)}٪) است. حداقل قبولی ۸۵٪ است.</p><div class="height-number">${fmt(pct)}٪</div><div class="lesson-actions" style="justify-content:center"><button class="btn btn-primary" data-action="${pass?'extra-complete':'extra-retry'}">${pass?'تکمیل فصل':'تلاش دوباره'} ←</button><button class="btn btn-outline" data-action="back-to-path">بازگشت به مسیر</button></div></section></div>`;
}
function comprehensiveExamPage(){
 const s=lessonState,x=comprehensiveExamMeta(s.id),qs=s.stationQuestions||makeComprehensiveQuestions(s.id);
 const score=s.stationAnswers.reduce((n,a,i)=>n+(a===qs[i].correct?1:0),0),pct=Math.round(score/qs.length*100),pass=pct>=85;
 if(s.stationResult)return `<div class="lesson-shell"><section class="card result-panel"><div class="result-icon">${icon(pass?'check':'target')}</div><div class="eyebrow">${x.title}</div><h2>${pass?'با موفقیت از ایستگاه گذشتی!':'یک دور مرور دیگر لازم داریم.'}</h2><p>نتیجهٔ تو ${fmt(score)} از ${fmt(qs.length)} سؤال (${fmt(pct)}٪) است. حداقل قبولی ۸۵٪ است. ${pass?'با ثبت این نتیجه، بخش بعدی مسیر برایت باز می‌شود.':'پاسخ‌های نادرست را مرور کن و دوباره تلاش کن؛ پیشرفت قبلی‌ات حفظ می‌شود.'}</p><div class="height-number">${fmt(pct)}٪</div><div class="lesson-actions" style="justify-content:center"><button class="btn btn-primary" data-action="station-complete" ${pass?'':'disabled'}>${pass?'ثبت قبولی و ادامهٔ مسیر':'نیازمند حداقل ۸۵٪' } ←</button><button class="btn btn-outline" data-action="station-retry">تلاش دوباره</button></div></section></div>`;
 const q=qs[s.stationIndex],selected=s.stationAnswers[s.stationIndex];
 let visual='';if(q.type==='letter')visual=renderCell(LETTER_BY_NAME[q.value].dots,true,'static',true);else if(q.type==='word')visual=renderWordCells(Array.from(q.value),true);else if(q.type==='pattern')visual=renderCell(q.dots,true,'static',true);
 return `<div class="lesson-shell"><div class="lesson-top"><button class="back-link" data-action="back-to-path">${icon('check')} خروج از آزمون</button><div class="lesson-progress"><span>سؤال ${fmt(s.stationIndex+1)} از ${fmt(qs.length)}</span><div class="lesson-progress-bar"><i style="width:${Math.round((s.stationIndex+1)/qs.length*100)}%"></i></div></div></div><section class="card lesson-card"><div class="eyebrow">${x.title} · آزمون بدون زمان‌سنج</div><div class="quiz-progress">${qs.map((_,i)=>`<i class="${i<=s.stationIndex?'done':''}"></i>`).join('')}</div><h1 class="quiz-question">${q.q}</h1>${visual?`<div class="exam-pattern-wrap">${visual}</div>`:''}<div class="answer-list">${q.a.map((a,i)=>`<button class="answer-option ${selected===i?'selected':''}" data-action="station-answer" data-answer="${i}">${a}</button>`).join('')}</div><div class="lesson-actions"><span class="muted" style="font-size:11px">${x.scope} · حداقل قبولی ۸۵٪</span><button class="btn btn-primary" data-action="station-next" ${selected===undefined?'disabled':''}>${s.stationIndex===qs.length-1?'پایان آزمون':'سؤال بعد'} ←</button></div></section></div>`;
}
function lessonPage(){
 if(!lessonState)return '';
 if(lessonState.id==='intro')return introLesson();
 if(comprehensiveExamMeta(lessonState.id))return comprehensiveExamPage();
 const meta=groupLessonMeta(lessonState.id);
 if(meta){if(meta.kind==='letters1'||meta.kind==='letters2')return letterLesson();if(meta.kind==='words')return wordsLesson();if(meta.kind==='exam')return groupExamPage();}
 if(extraLessonMeta(lessonState.id))return extraLessonPage();
 return `${pageHeading('درس','این درس در نقشه تعریف نشده است.')}<section class="card card-pad"><button class="btn btn-outline" data-action="back-to-path">بازگشت به مسیر</button></section>`;
}
function startLesson(id){
 if(!lessonUnlocked(id)){toast('اول درس‌های قبلی را با موفقیت بگذران تا این بخش باز شود.');return;}
 const meta=groupLessonMeta(id),extra=extraLessonMeta(id),station=comprehensiveExamMeta(id);
 lessonState={id,step:0,selectedDot:0,dotFeedback:'',quizIndex:0,answers:[],letterIndex:0,selectedDots:[],letterFeedback:'',wordAnswer:'',wordFeedback:'',examIndex:0,examAnswers:[],examQuestions:meta&&meta.kind==='exam'?makeGroupExamQuestions(meta.groupIndex):[],examResult:false,extraQuestions:extra?extra.questions.map((q,i)=>{const shift=(i+Array.from(extra.id).reduce((n,c)=>n+c.charCodeAt(0),0))%q.a.length;return {...q,a:q.a.slice(shift).concat(q.a.slice(0,shift)),correct:(q.correct-shift+q.a.length)%q.a.length};}):[],stationQuestions:station?makeComprehensiveQuestions(id):[],stationIndex:0,stationAnswers:[],stationResult:false};
 if(extra)lessonState.answers=[];
 currentPage='lesson';render();window.scrollTo({top:0,behavior:'auto'});
}
function reviewPage(){
 const p=profile(),learned=p.learnedLetters||[],due=learned.filter(ch=>{const x=p.letterStats[ch];return x&&x.due&&x.due<=Date.now();}),letters=learned.length?learned:['ا','آ','ب'];
 return `${pageHeading('مرور و تمرین','مرور هوشمند برای نگه‌داشتن آموخته‌ها؛ تمرین آزاد برای محک زدن مهارت‌ها.','یادگیری پایدار')}<div class="tabs"><button class="tab-button ${reviewTab==='smart'?'active':''}" data-action="review-tab" data-tab="smart">مرور هوشمند</button><button class="tab-button ${reviewTab==='free'?'active':''}" data-action="review-tab" data-tab="free">تمرین آزاد</button></div>${reviewTab==='smart'?`<div class="review-grid"><section class="card card-pad"><div class="section-title"><h2>مرورهای پیشنهادی</h2><small>${fmt(due.length)} مورد موعدرسیده</small></div>${learned.length?due.length?due.map(ch=>`<div class="review-item"><div><strong>حرف «${ch}»</strong><small>مرور کوتاه · ${dotsText(LETTER_BY_NAME[ch]?.dots||[])}</small></div><button class="btn btn-secondary btn-sm" data-action="start-practice-letter" data-letter="${ch}">مرور کن</button></div>`).join(''):`<div class="empty-state"><h3>فعلاً مرور فوری نداری.</h3><p>مرور بعدی به شکل خودکار بر اساس پاسخ‌های تو زمان‌بندی می‌شود. می‌توانی آن را به تعویق بیندازی و سراغ تمرین آزاد بروی.</p><button class="btn btn-outline btn-sm" data-action="review-tab" data-tab="free">رفتن به تمرین آزاد</button></div>`:`<div class="empty-state"><h3>هنوز حرفی برای مرور ثبت نشده.</h3><p>پس از یادگیری حروف، سابقهٔ درست و غلط، میزان کمک و زمان مرور بعدی در این بخش ثبت می‌شود.</p><button class="btn btn-primary btn-sm" data-action="start-next">شروع اولین درس</button></div>`}</section><section class="card card-pad"><div class="section-title"><h2>روش مرور</h2><small>مرور فاصله‌دار</small></div><div class="lesson-info-box"><h3>هرچه مستقل‌تر پاسخ بدهی…</h3><p>فاصلهٔ مرور بعدی بیشتر می‌شود. پاسخ با راهنما یا اشتباه، باعث می‌شود همان حرف زودتر دوباره به تمرین برگردد. مرور پیشنهادی اجباری نیست.</p></div><div class="review-item"><div><strong>نمونهٔ فاصله‌ها</strong><small>۱ روز ← ۳ روز ← ۷ روز</small></div>${icon('clock')}</div></section></div>`:`<div class="review-grid"><section class="card card-pad"><div class="section-title"><h2>انتخاب حرف برای تمرین</h2><small>${learned.length?'فقط حروف یادگرفته‌شده':'پیش‌نمایش اولیه'}</small></div><div class="practice-controls">${letters.map(ch=>`<button class="practice-letter ${practiceLetter===ch?'active':''}" data-action="practice-letter" data-letter="${ch}">${ch}</button>`).join('')}</div><div class="builder-card"><h3>حرف «${practiceLetter}» را بساز</h3><p>${learned.includes(practiceLetter)?'تمرین آزاد؛ نتیجه در سابقه ثبت می‌شود.':'پیش‌نمایش برای آشنایی؛ تا زمان آموزش، در پیشرفت حساب نمی‌شود.'}</p>${renderCell(practiceDots,false,'practice',true)}<div class="wrap" style="justify-content:center"><button class="btn btn-primary btn-sm" data-action="practice-check">بررسی پاسخ</button><button class="btn btn-outline btn-sm" data-action="practice-clear">پاک‌کردن</button></div></div><div id="practice-feedback"></div></section><section class="card card-pad"><div class="section-title"><h2>گزارش سادهٔ عملکرد</h2></div><div class="stats-overview"><div class="overview-item"><b>${fmt(learned.length)}</b><span>حرف یادگرفته</span></div><div class="overview-item"><b>${fmt(p.attempts)}</b><span>تلاش ثبت‌شده</span></div><div class="overview-item"><b>${p.attempts?fmt(Math.round(p.correct/p.attempts*100))+'٪':'—'}</b><span>پاسخ درست</span></div><div class="overview-item"><b>${fmt(due.length)}</b><span>مرور موعدرسیده</span></div></div><p class="muted" style="font-size:11px;margin:15px 0 0">در نسخهٔ کامل، این گزارش نقاط قوت و حروف نیازمند تمرین را هم دقیق‌تر نشان می‌دهد.</p></section></div>`}`;
}
function achievementsPage(){
 const p=profile(),lv=levelFor(p.height),next=lv.next,percent=next?Math.max(0,Math.min(100,(p.height-lv.current.height)/(next.height-lv.current.height)*100)):100;
 return `${pageHeading('دستاوردها','پیشرفتت را با ارتفاع پرواز، رشد شخصیت راهنما و نشان‌های یادگیری دنبال کن.','رشد و تسلط')}<section class="card achievement-hero"><div class="section-title"><div><h2>مسیر رشد جغد راهنما</h2><p>از جوجهٔ تازه‌وارد تا استاد جغد؛ رشد با یادگیری واقعی اتفاق می‌افتد.</p></div><span class="badge" style="background:var(--soft-green);color:var(--dark)">هفت مرحله</span></div><img class="growth-image" src="assets/owl-growth-track.jpg" alt="هفت مرحلهٔ رشد شخصیت جغد از جوجه تا استاد جغد"><div class="level-summary"><div><div class="eyebrow">سطح فعلی تو</div><strong>${lv.current.name}</strong><div class="height-bar"><span style="width:${percent}%"></span></div><small class="muted">${next?`${fmt(next.height-p.height)} متر تا ${next.name}`:'بالاترین مرحله را به دست آورده‌ای.'}</small></div><div class="height-number">${fmt(p.height)} <small style="font-size:11px">متر</small></div></div></section>
 <section class="card card-pad" style="margin-top:16px"><div class="section-title"><h2>هفت مرحلهٔ پرواز</h2><small>ارتفاع، نشانهٔ پیشرفت است؛ نه معیار بازشدن درس‌ها</small></div><div class="level-track">${LEVELS.map((x,i)=>`<div class="level-chip ${i===lv.index?'current':i<lv.index?'passed':''}"><span class="level-n">مرحلهٔ ${fmt(i+1)}</span><strong>${x.name}</strong><small>${fmt(x.height)} متر</small></div>`).join('')}</div></section>
 <section class="card card-pad" style="margin-top:16px"><div class="section-title"><h2>نشان‌ها</h2><small>${fmt(p.badges.length)} از ${fmt(BADGES.length)} نشان</small></div><div class="badge-grid">${BADGES.map(b=>`<div class="badge-card ${p.badges.includes(b.id)?'':'locked'}"><div class="badge-emblem">${icon(b.icon)}</div><strong>${b.name}</strong><small>${p.badges.includes(b.id)?b.desc:'هنوز دریافت نشده'}</small></div>`).join('')}</div></section>
 <section class="card card-pad" style="margin-top:16px"><div class="section-title"><h2>آمار یادگیری</h2><small>خلاصهٔ عملکرد</small></div><div class="stats-overview"><div class="overview-item"><b>${fmt(p.completedLessons.length)}</b><span>درس تکمیل‌شده</span></div><div class="overview-item"><b>${fmt(p.learnedLetters.length)}</b><span>حرف یادگرفته</span></div><div class="overview-item"><b>${p.attempts?fmt(Math.round(p.correct/p.attempts*100))+'٪':'—'}</b><span>درستی پاسخ‌ها</span></div><div class="overview-item"><b>${fmt(p.badges.length)}</b><span>نشان دریافت‌شده</span></div></div></section>`;
}
function settingSegment(label,key,options,current){return `<div class="setting-row"><div><strong>${label}</strong></div><div class="segmented">${options.map(([value,text])=>`<button class="${current===value?'active':''}" data-action="set-setting" data-key="${key}" data-value="${value}">${text}</button>`).join('')}</div></div>`;}
function toggleSetting(label,desc,key,current){return `<div class="setting-row"><div><strong>${label}</strong><small>${desc}</small></div><button class="switch ${current?'on':''}" aria-pressed="${!!current}" data-action="toggle-setting" data-key="${key}" type="button"></button></div>`;}
function profilePage(){
 const p=profile(),s=p.settings;
 return `${pageHeading('پروفایل و تنظیمات','اطلاعات محلی، ظاهر برنامه و مدیریت پروفایل‌ها.','فضای شخصی')}<div class="profile-layout"><section class="card profile-card"><div class="profile-identity"><div class="profile-big-avatar">${safe((p.name||'ی').slice(0,1))}</div><div><h2>${safe(p.name)}</h2><p>${levelFor(p.height).current.name} · ${fmt(p.height)} متر ارتفاع پرواز</p></div></div><label class="field-label" for="profile-name">نام نمایشی</label><input id="profile-name" class="field" maxlength="30" value="${safe(p.name)}"><label class="field-label" for="profile-pass">رمز اختیاری برای تعویض پروفایل</label><input id="profile-pass" class="field" type="password" placeholder="${p.passwordHash?'برای تغییر رمز وارد کن':'بدون رمز'}" autocomplete="new-password"><div class="profile-actions"><button class="btn btn-primary btn-sm" data-action="save-profile">ذخیرهٔ تغییرات</button><button class="btn btn-outline btn-sm" data-action="open-profiles">تعویض پروفایل</button></div><div class="settings-section" style="margin-top:18px"><h3>پروفایل‌های این دستگاه</h3><div class="profile-list">${db.profiles.map(x=>`<div class="profile-row"><div><strong>${safe(x.name)} ${x.id===db.active?'· فعال':''}</strong><small>${fmt(x.height)} متر · ${fmt(x.completedLessons.length)} درس</small></div>${x.id!==db.active?`<button class="btn btn-outline btn-sm" data-action="switch-profile" data-id="${x.id}">انتخاب</button>`:'<span class="muted" style="font-size:10px">در حال استفاده</span>'}</div>`).join('')}</div><div class="profile-actions"><button class="btn btn-secondary btn-sm" data-action="open-profiles">ساخت یا مدیریت پروفایل</button></div></div><div class="settings-section"><h3>پشتیبان‌گیری</h3><p class="muted" style="font-size:11px">فایل پشتیبان می‌تواند همهٔ پروفایل‌ها و پیشرفتشان را نگه دارد.</p><div class="profile-actions"><button class="btn btn-outline btn-sm" data-action="export-data">خروجی پشتیبان JSON</button><button class="btn btn-outline btn-sm" data-action="import-click">بازیابی پشتیبان</button></div><input id="backup-file" type="file" accept="application/json,.json" hidden></div></section>
 <section class="card profile-card"><div class="settings-section"><h3>ظاهر و خوانایی</h3>${settingSegment('رنگ‌بندی','theme',[['olive','زیتونی'],['forest','سبز تیره'],['sand','کرم گرم']],s.theme)}${settingSegment('اندازهٔ نوشته','textSize',[['normal','معمولی'],['large','درشت']],s.textSize)}${settingSegment('فاصلهٔ اجزا','density',[['balanced','متعادل'],['spacious','بازتر']],s.density)}</div><div class="settings-section"><h3>رفتار برنامه</h3>${toggleSetting('نمایش شمارهٔ نقطه‌ها','شماره‌ها در تمرین سلول نمایش داده شوند.', 'showDotNumbers',s.showDotNumbers)}${toggleSetting('کاهش حرکت و انیمیشن','برای تجربهٔ آرام‌تر و کم‌تحرک‌تر.', 'reduceMotion',s.reduceMotion)}</div><div class="settings-section"><h3>دربارهٔ ذخیره‌سازی</h3><div class="lesson-info-box"><h3>ذخیره روی همین دستگاه</h3><p>پیشرفت، ارتفاع، نشان‌ها، مرورها و تنظیمات به‌صورت خودکار در همین مرورگر ذخیره می‌شوند. نسخهٔ فعلی حساب آنلاین یا همگام‌سازی ابری ندارد.</p></div><p class="muted" style="font-size:10px;margin:12px 0 0">رمز پروفایل فقط برای قفل محلی تعویض پروفایل است و جایگزین امنیت حساب کاربری یا رمزگذاری دستگاه نیست.</p></div></section></div>`;
}
function render(){applySettings();updateNav();const root=document.getElementById('page-content');let html='';if(currentPage==='home')html=homePage();else if(currentPage==='path')html=pathPage();else if(currentPage==='lesson')html=lessonPage();else if(currentPage==='review')html=reviewPage();else if(currentPage==='achievements')html=achievementsPage();else if(currentPage==='profile')html=profilePage();root.innerHTML=html;}

// A fresh cell always contains six positions in this exact fixed order.
function assertBrailleLayout(){
 const positions={1:[0,0],2:[1,0],3:[2,0],4:[0,1],5:[1,1],6:[2,1]};
 const expected={
  'آ':[3,4,5],'ا':[1],'ب':[1,2],'پ':[1,2,3,4],'ت':[2,3,4,5],'ث':[1,4,5,6],
  'ج':[2,4,5],'چ':[1,4],'ح':[1,5,6],'خ':[1,3,4,6],'د':[1,4,5],'ذ':[2,3,4,6],
  'ر':[1,2,3,5],'ز':[1,3,5,6],'ژ':[3,4,6],'س':[2,3,4],'ش':[1,4,6],
  'ص':[1,2,3,4,6],'ض':[1,2,4,6],'ط':[2,3,4,5,6],'ظ':[1,2,3,4,5,6],
  'ع':[1,2,3,5,6],'غ':[1,2,6],'ف':[1,2,4],'ق':[1,2,3,4,5],'ک':[1,3],
  'گ':[1,2,4,5],'ل':[1,2,3],'م':[1,3,4],'ن':[1,3,4,5],'ه':[1,2,5],
  'و':[2,4,5,6],'ی':[2,4],'ی (صورت دوم)':[1,3,5]
 };
 for(const [letter,ds] of Object.entries(expected)){const actual=LETTER_BY_NAME[letter]?.dots;if(!actual||actual.slice().sort().join(',')!==ds.slice().sort().join(','))throw new Error('Braille reference mismatch: '+letter);}
 if(DOT_LAYOUT.join(',')!=='1,4,2,5,3,6'||Object.keys(positions).length!==6||positions[1][0]!==0||positions[1][1]!==0||positions[6][0]!==2||positions[6][1]!==1)throw new Error('Braille cell layout mismatch');
}
function renderCell(active=[],compact=false,mode='button',numbers=true){
 const cls=`braille-grid${compact?' compact':''}`;
 return `<div class="${cls}" dir="ltr" role="group" aria-label="سلول شش‌نقطه‌ای بریل">${DOT_LAYOUT.map(n=>{
  const on=active.includes(n), show=numbers&&profile().settings.showDotNumbers;
  if(mode==='static')return `<div class="dot-static ${on?'is-on':''}" aria-label="نقطه ${n}">${show?`<span class="dot-number">${n}</span>`:''}</div>`;
  const action=mode==='practice'?'practice-toggle-dot':mode==='lesson'?'letter-toggle-dot':'intro-select-dot';
  return `<button type="button" class="dot-button ${on?'is-on':''}" data-action="${action}" data-dot="${n}" aria-label="نقطهٔ ${n}" aria-pressed="${on}">${show?`<span class="dot-number">${n}</span>`:''}</button>`;
 }).join('')}</div>`;
}

async function hashPassword(value){
 if(!value)return '';
 if(!window.crypto?.subtle)throw new Error('این مرورگر امکان ساخت قفل محلی امن را فراهم نکرد. بدون رمز ادامه بده یا مرورگر دیگری را امتحان کن.');
 const salt=crypto.getRandomValues(new Uint8Array(16));
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(value),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:120000,hash:'SHA-256'},key,256);
 const hex=bytes=>Array.from(new Uint8Array(bytes)).map(x=>x.toString(16).padStart(2,'0')).join('');
 return `pbkdf2-sha256$120000$${hex(salt)}$${hex(bits)}`;
}
async function verifyPassword(value,stored){
 if(!stored)return true;
 if(!window.crypto?.subtle)return false;
 const [scheme,rounds,saltHex,hashHex]=stored.split('$');
 if(scheme!=='pbkdf2-sha256'||!rounds||!saltHex||!hashHex)return false;
 const fromHex=hex=>new Uint8Array(hex.match(/.{2}/g).map(x=>parseInt(x,16)));
 const salt=fromHex(saltHex),key=await crypto.subtle.importKey('raw',new TextEncoder().encode(value),'PBKDF2',false,['deriveBits']);
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:Number(rounds),hash:'SHA-256'},key,256);
 const digest=Array.from(new Uint8Array(bits)).map(x=>x.toString(16).padStart(2,'0')).join('');
 return digest===hashHex;
}
function showProfiles(){
 const root=document.getElementById('modal-root');root.innerHTML=`<div class="modal-backdrop" data-action="close-modal"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="profiles-title"><h2 id="profiles-title">پروفایل‌های این دستگاه</h2><p>هر پروفایل، ارتفاع، نشان‌ها، پیشرفت و تنظیمات مستقل خودش را دارد.</p><div class="profile-list">${db.profiles.map(p=>`<div class="profile-row"><div><strong>${safe(p.name)} ${p.id===db.active?'· فعال':''}</strong><small>${fmt(p.height)} متر · ${fmt(p.completedLessons.length)} درس</small></div>${p.id!==db.active?`<button class="btn btn-outline btn-sm" data-action="modal-switch" data-id="${p.id}">انتخاب</button>`:'<span class="muted" style="font-size:10px">فعال</span>'}</div>`).join('')}</div><div class="settings-section" style="margin-top:16px"><h3>پروفایل تازه</h3><label class="field-label" for="new-profile-name">نام</label><input id="new-profile-name" class="field" placeholder="مثلاً آیدین"><label class="field-label" for="new-profile-password">رمز اختیاری</label><input id="new-profile-password" class="field" type="password" autocomplete="new-password" placeholder="می‌توانی خالی بگذاری"></div><div class="modal-actions"><button class="btn btn-outline btn-sm" data-action="close-modal">بستن</button><button class="btn btn-primary btn-sm" data-action="create-profile">ساخت پروفایل</button></div></section></div>`;
}
function closeModal(){document.getElementById('modal-root').innerHTML='';}
async function switchProfile(id){const target=db.profiles.find(x=>x.id===id);if(!target)return true;if(target.passwordHash){const input=prompt('رمز این پروفایل را وارد کن:');if(input===null)return false;if(!await verifyPassword(input,target.passwordHash)){toast('رمز درست نیست.');return false;}}db.active=id;saveDB();closeModal();go('home');toast('پروفایل عوض شد.');return true;}
function addHeight(n){const p=profile();p.height=Math.min(1000,(p.height||0)+n);}
function award(id){const p=profile();if(!p.badges.includes(id))p.badges.push(id);}
function updateLetterStats(letter,correct){const p=profile(),x=p.letterStats[letter]||{correct:0,wrong:0,streak:0,due:0};if(correct){x.correct++;x.streak++;x.due=Date.now()+(x.streak===1?86400000:x.streak===2?3*86400000:7*86400000);}else{x.wrong++;x.streak=0;x.due=Date.now()+3600000;}p.letterStats[letter]=x;}
function finishIntro(){const p=profile();if(!p.completedLessons.includes('intro')){p.completedLessons.push('intro');p.completedChapters.push('c1');addHeight(50);award('first-lesson');award('first-dot');}saveDB();openChapter='c2';go('path');toast('فصل اول تکمیل شد؛ الفبای فارسی باز شد.');}
function finishLetterLesson(){
 const meta=groupLessonMeta(lessonState.id),g=meta.group,list=g.parts[meta.kind==='letters1'?0:1],p=profile();
 for(const ch of list){if(!p.learnedLetters.includes(ch))p.learnedLetters.push(ch);updateLetterStats(ch,true);}
 if(!p.completedLessons.includes(lessonState.id)){p.completedLessons.push(lessonState.id);addHeight(25);award('first-letter');}
 saveDB();openChapter='c2';go('path');toast(`${g.name}: حروف این بخش ثبت شد.`);
}
function finishWordLesson(){
 const meta=groupLessonMeta(lessonState.id),p=profile();
 if(!p.completedLessons.includes(lessonState.id)){p.completedLessons.push(lessonState.id);addHeight(35);award('first-word');award('writer');}
 saveDB();openChapter='c2';go('path');toast(`${meta.group.name}: کلمات با موفقیت خوانده شدند.`);
}
function finishGroupExam(){
 const meta=groupLessonMeta(lessonState.id),p=profile(),id=meta.group.ids.exam;
 if(!p.completedLessons.includes(id)){p.completedLessons.push(id);addHeight(50);}
 if(meta.groupIndex===GROUPS.length-1&&!p.completedChapters.includes('c2')){p.completedChapters.push('c2');addHeight(80);}
 saveDB();openChapter=meta.groupIndex===GROUPS.length-1?'c3':'c2';go('path');
 toast(meta.groupIndex===GROUPS.length-1?'آفرین! فصل الفبای فارسی تکمیل شد.':'آزمون با موفقیت گذشت؛ گروه بعدی باز شد.');
}
function finishComprehensiveExam(){
 const x=comprehensiveExamMeta(lessonState.id),p=profile();
 if(!p.completedLessons.includes(x.id)){p.completedLessons.push(x.id);addHeight(x.height);award('quiz');}
 if(x.id==='finalExam')award('master');
 saveDB();openChapter=x.id==='grandExam1'?'c4':x.id==='grandExam2'?'c6':'c7';go('path');
 toast(x.id==='finalExam'?'تبریک! آزمون نهایی را با موفقیت گذراندی.':'آزمون جامع قبول شد؛ فصل بعد باز شد.');
}
function finishExtraLesson(){
 const x=extraLessonMeta(lessonState.id),p=profile();
 if(!p.completedLessons.includes(x.id)){p.completedLessons.push(x.id);if(!p.completedChapters.includes(CHAPTERS[x.chapterIndex].id))p.completedChapters.push(CHAPTERS[x.chapterIndex].id);addHeight(80);}
 saveDB();openChapter=CHAPTERS[x.chapterIndex+1]?.id||'c7';go('path');toast(`${CHAPTERS[x.chapterIndex].name} تکمیل شد؛ فصل بعد باز شد.`);
}
function exportData(){const blob=new Blob([JSON.stringify({app:'brailamooz',version:'0.3',exportedAt:new Date().toISOString(),database:db},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='brailamooz-backup.json';a.click();URL.revokeObjectURL(url);toast('فایل پشتیبان آماده شد.');}
async function importData(file){try{const data=JSON.parse(await file.text()),next=data.database||data;if(!Array.isArray(next.profiles)||!next.profiles.length)throw new Error('ساختار فایل معتبر نیست.');next.profiles.forEach(p=>{p.settings={...defaultSettings(),...(p.settings||{})};p.completedLessons=p.completedLessons||[];p.completedChapters=p.completedChapters||[];p.learnedLetters=p.learnedLetters||[];p.badges=p.badges||[];p.letterStats=p.letterStats||{};});if(!next.profiles.some(p=>p.id===next.active))next.active=next.profiles[0].id;db=next;saveDB();closeModal();go('home');toast('پشتیبان بازیابی شد.');}catch(e){toast('فایل پشتیبان قابل بازیابی نیست.');}}

async function handleAction(el,event){
 const a=el.dataset.action;
 if(a==='nav'){go(el.dataset.page);return;}
 if(el.dataset.page){go(el.dataset.page);return;}
 if(a==='start-next'){const next=currentNextLesson();if(next.id)startLesson(next.id);else go('path');return;}
 if(a==='start-lesson'){startLesson(el.dataset.id);return;}
 if(a==='back-to-path'){go('path');return;}
 if(a==='lesson-next'){if(lessonState.id==='intro'&&lessonState.step===0)lessonState.step=1;else if(lessonState.id==='intro'&&lessonState.step===1)lessonState.step=2;render();return;}
 if(a==='lesson-prev'){if(lessonState.id==='intro'&&lessonState.step>0){lessonState.step--;render();}return;}
 if(a==='intro-select-dot'){lessonState.selectedDot=Number(el.dataset.dot);lessonState.dotFeedback=lessonState.selectedDot===5?'ok':'bad';render();return;}
 if(a==='quiz-answer'){lessonState.answers[lessonState.quizIndex]=Number(el.dataset.answer);render();return;}
 if(a==='quiz-next'){if(lessonState.answers[lessonState.quizIndex]===undefined)return;lessonState.quizIndex++;lessonState.quizFeedback='';render();return;}
 if(a==='complete-intro'){finishIntro();return;}
 if(a==='retry-quiz'){lessonState.quizIndex=0;lessonState.answers=[];render();return;}
 if(a==='letter-toggle-dot'){const n=Number(el.dataset.dot);lessonState.selectedDots=lessonState.selectedDots.includes(n)?lessonState.selectedDots.filter(x=>x!==n):[...lessonState.selectedDots,n];lessonState.letterFeedback='';render();return;}
 if(a==='clear-letter'){lessonState.selectedDots=[];lessonState.letterFeedback='';render();return;}
 if(a==='letter-check'){if(lessonState.letterFeedback==='ok')return;const meta=groupLessonMeta(lessonState.id),list=meta.group.parts[meta.kind==='letters1'?0:1],item=LETTER_BY_NAME[list[lessonState.letterIndex]];const ok=lessonState.selectedDots.slice().sort((x,y)=>x-y).join(',')===item.dots.slice().sort((x,y)=>x-y).join(',');const p=profile();p.attempts++;if(ok){p.correct++;addHeight(10);updateLetterStats(item.letter,true);lessonState.letterFeedback='ok';}else{updateLetterStats(item.letter,false);lessonState.letterFeedback='bad';}saveDB();render();return;}
 if(a==='letter-next'){if(lessonState.letterFeedback!=='ok')return;const meta=groupLessonMeta(lessonState.id),total=meta.group.parts[meta.kind==='letters1'?0:1].length;if(lessonState.letterIndex<total-1){lessonState.letterIndex++;lessonState.selectedDots=[];lessonState.letterFeedback='';render();}else finishLetterLesson();return;}
 if(a==='word-answer'){lessonState.wordAnswer=el.dataset.word;lessonState.wordFeedback='';render();return;}
 if(a==='word-check'){const meta=groupLessonMeta(lessonState.id),words=wordsForGroup(meta.groupIndex),expected=words[lessonState.quizIndex].word,ok=lessonState.wordAnswer===expected;if(ok){profile().correct++;addHeight(8);lessonState.wordFeedback='ok';}else lessonState.wordFeedback='bad';profile().attempts++;saveDB();render();if(ok){setTimeout(()=>{if(!lessonState||lessonState.id!==meta.group.ids.words)return;if(lessonState.quizIndex<words.length-1){lessonState.quizIndex++;lessonState.wordAnswer='';lessonState.wordFeedback='';render();}else finishWordLesson();},650);}return;}
 if(a==='exam-answer'){lessonState.examAnswers[lessonState.examIndex]=el.dataset.answer;render();return;}
 if(a==='exam-next'){if(lessonState.examAnswers[lessonState.examIndex]===undefined)return;lessonState.examIndex++;if(lessonState.examIndex>=lessonState.examQuestions.length)lessonState.examResult=true;render();return;}
 if(a==='complete-group-exam'){finishGroupExam();return;}
 if(a==='retry-group-exam'){lessonState.examIndex=0;lessonState.examAnswers=[];lessonState.examResult=false;render();return;}
 if(a==='station-answer'){lessonState.stationAnswers[lessonState.stationIndex]=Number(el.dataset.answer);render();return;}
 if(a==='station-next'){if(lessonState.stationAnswers[lessonState.stationIndex]===undefined)return;lessonState.stationIndex++;if(lessonState.stationIndex>=lessonState.stationQuestions.length)lessonState.stationResult=true;render();return;}
 if(a==='station-complete'){const qs=lessonState.stationQuestions||[],score=lessonState.stationAnswers.reduce((n,v,i)=>n+(v===qs[i].correct?1:0),0);if(Math.round(score/qs.length*100)>=85)finishComprehensiveExam();else toast('برای قبولی باید حداقل ۸۵٪ بگیری.');return;}
 if(a==='station-retry'){lessonState.stationIndex=0;lessonState.stationAnswers=[];lessonState.stationResult=false;render();return;}
 if(a==='extra-start-quiz'){lessonState.step=1;lessonState.quizIndex=0;lessonState.answers=[];render();return;}
 if(a==='extra-answer'){lessonState.answers[lessonState.quizIndex]=Number(el.dataset.answer);render();return;}
 if(a==='extra-next'){if(lessonState.answers[lessonState.quizIndex]===undefined)return;lessonState.quizIndex++;render();return;}
 if(a==='extra-complete'){const x=extraLessonMeta(lessonState.id),qs=lessonState.extraQuestions||x.questions,score=lessonState.answers.reduce((n,a,i)=>n+(a===qs[i].correct?1:0),0);if(Math.round(score/qs.length*100)>=85)finishExtraLesson();else toast('برای تکمیل فصل باید حداقل ۸۵٪ بگیری.');return;}
 if(a==='extra-retry'){lessonState.step=1;lessonState.quizIndex=0;lessonState.answers=[];render();return;}
 if(a==='toggle-chapter'){openChapter=openChapter===el.dataset.id?'':el.dataset.id;render();return;}
 if(a==='review-tab'){reviewTab=el.dataset.tab;render();return;}
 if(a==='practice-letter'){practiceLetter=el.dataset.letter;practiceDots=[];render();return;}
 if(a==='practice-toggle-dot'){const n=Number(el.dataset.dot);practiceDots=practiceDots.includes(n)?practiceDots.filter(x=>x!==n):[...practiceDots,n];render();return;}
 if(a==='practice-clear'){practiceDots=[];render();return;}
 if(a==='practice-check'){const ref=LETTER_BY_NAME[practiceLetter],ok=practiceDots.slice().sort().join(',')===ref.dots.slice().sort().join(','),p=profile(),learned=p.learnedLetters.includes(practiceLetter);if(learned)p.attempts++;if(ok){if(learned){p.correct++;addHeight(8);updateLetterStats(practiceLetter,true);}document.getElementById('practice-feedback').innerHTML=`<div class="feedback good">درست است! ${learned?'۸ متر به ارتفاع پروازت اضافه شد.':'این پیش‌نمایش بود و در آمار و پیشرفت ثبت نشد.'}</div>`;}else{if(learned)updateLetterStats(practiceLetter,false);document.getElementById('practice-feedback').innerHTML='<div class="feedback bad">هنوز یکسان نیست؛ نقطه‌های روشن الگوی مرجع را دوباره مقایسه کن.</div>';}saveDB();return;}
 if(a==='start-practice-letter'){practiceLetter=el.dataset.letter;practiceDots=[];reviewTab='free';go('review');return;}
 if(a==='set-setting'){const key=el.dataset.key,val=el.dataset.value;profile().settings[key]=val;saveDB();render();return;}
 if(a==='toggle-setting'){const key=el.dataset.key;profile().settings[key]=!profile().settings[key];saveDB();render();return;}
 if(a==='save-profile'){const name=document.getElementById('profile-name')?.value.trim();const pass=document.getElementById('profile-pass')?.value||'';if(name)profile().name=name;if(pass){try{profile().passwordHash=await hashPassword(pass);}catch(e){toast(e.message);return;}}saveDB();render();toast('تنظیمات پروفایل ذخیره شد.');return;}
 if(a==='open-profiles'){showProfiles();return;}
 if(a==='close-modal'){if(el.tagName==='BUTTON'||(el.classList.contains('modal-backdrop')&&event.target===el))closeModal();return;}
 if(a==='create-profile'){const name=document.getElementById('new-profile-name')?.value.trim();const pass=document.getElementById('new-profile-password')?.value||'';if(!name){toast('برای پروفایل نام وارد کن.');return;}let hash='';try{hash=await hashPassword(pass);}catch(e){toast(e.message);return;}const p=newProfile(name,hash);db.profiles.push(p);db.active=p.id;saveDB();closeModal();go('home');toast('پروفایل تازه ساخته شد.');return;}
 if(a==='modal-switch'||a==='switch-profile'){await switchProfile(el.dataset.id);return;}
 if(a==='export-data'){exportData();return;}
 if(a==='import-click'){document.getElementById('backup-file')?.click();return;}
}

document.addEventListener('click',async event=>{const el=event.target.closest('[data-action],[data-page]');if(!el)return;event.preventDefault();try{await handleAction(el,event);}catch(err){console.error(err);toast('یک خطای غیرمنتظره رخ داد. دوباره امتحان کن.');}});
document.addEventListener('change',event=>{if(event.target.id==='backup-file'&&event.target.files?.[0])importData(event.target.files[0]);});

// Seed the UI with the first profile and validate all dot patterns before rendering.
assertBrailleLayout();
saveDB();
render();
