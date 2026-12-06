/* Шинэчлэлт: шинэ боломж, засвар, аюулгүй байдал. Өгөгдлийн сан ашиглахгүй (квот 0).
   Шинэ хувилбар гаргах бүрд ЭХЭНД нь нэмнэ. [төрөл, mn, en, ru]; төрөл: new | fix | sec | legal */
const UPDATES=[
{d:'2026-12-06',v:'v32',t:['Шинэ нүүр хуудас','New home page','Новая главная'],i:[
 ["new", "Нүүр хуудас шинэ, цэгцтэй бүтэцтэй боллоо: хэсэг бүр гарчиг, товч тайлбартай", "The home page has a new, tidier layout: every section has a title and a short explanation", "Главная страница стала аккуратнее: у каждого раздела заголовок и короткое описание"],
 ["new", "\"Яаж ажилладаг вэ?\" 3 алхам хажуу хажуудаа, боломжууд утсан дээр 2 баганаар", "\"How it works\" shows 3 steps side by side; features use 2 columns on phones", "«Как это работает» — 3 шага в ряд; возможности на телефоне в 2 колонки"],
 ["new", "Түгээмэл асуултад \"Үнэгүй юу?\" нэмэгдлээ", "Added \"Is it free?\" to the FAQ", "В частые вопросы добавлено «Это бесплатно?»"],
 ["fix", "\"Нэрээ авах\" товчны бичиг таслагдах, тоонууд замбараагүй харагдах, доош гүйлгэхэд хэсэг хоосон харагдах алдааг зассан", "Fixed the cut-off \"Get my name\" button, messy counters and sections that looked empty while scrolling", "Исправлены обрезанная кнопка «Занять имя», неаккуратные счётчики и пустые разделы при прокрутке"]]},
{d:'2026-12-05',v:'v31',t:['Хурдан нэвтрэлт, GIF, Дэмжих','Faster sign-in, GIFs, Support','Быстрый вход, GIF, Поддержка'],i:[
 ["new", "Имэйлээр нэвтрэхэд 4 оронтой санамсаргүй код, илүү гоё имэйлээр ирдэг боллоо", "Email sign-in now uses a random 4-digit code in a nicer email", "Для входа по email теперь приходит случайный 4-значный код в красивом письме"],
 ["new", "\"Миний мэдээлэл\" хэсгээс имэйлээ солих боломжтой; Discord-ын имэйл өөрчлөгдвөл автоматаар шинэчлэгдэнэ", "Change your email in \"My info\"; if your Discord email changes, it is updated automatically", "Email можно сменить в «Мои данные»; при смене email в Discord он обновится автоматически"],
 ["new", "Мэдэгдэл анхнаасаа асаалттай: нэг товшоод зөвшөөрнө", "Notifications are now on by default: allow them with one tap", "Уведомления теперь включены по умолчанию: разрешите одним касанием"],
 ["new", "\"Видео\" блок → \"GIF\" блок: GIF эсвэл богино видео дуугүй, давтагдаж тоглоно", "The Video block is now a GIF block: GIFs or short videos play muted on loop", "Блок «Видео» стал блоком «GIF»: GIF или короткие видео играют без звука по кругу"],
 ["new", "\"Апп суулгах\" дарахад шууд суулгах цонх гарна", "\"Install app\" now opens the install prompt right away", "«Установить приложение» сразу открывает окно установки"],
 ["new", "Google хайлтад хуудасны нэр гарчиг, bio-ийн эхний үгс тайлбар болж харагдана", "In Google search your page shows your name as the title and the start of your bio as the description", "В поиске Google видны ваше имя как заголовок и начало био как описание"],
 ["new", "\"Дэмжих\" буцаж ирлээ — Monpay-ээр 99337256 дугаар руу шилжүүлж болно", "\"Support\" is back — you can also send via Monpay to 99337256", "Раздел «Поддержать» вернулся — можно перевести через Monpay на номер 99337256"],
 ["new", "Баталгаажсан хэрэглэгч: 25 холбоос, 8 видео/дуу, онцгой хүрээ, нэрийн эффект, холбоос бүрийн дарсан хувь", "Verified users get 25 links, 8 videos/songs, special frames, name effects and per-link click rates", "Подтверждённым: 25 ссылок, 8 видео/песен, особые рамки, эффекты имени и процент кликов"],
 ["fix", "biof+ хаагдлаа. Төлбөр төлсөн бол support@biof.site-д хандвал бүрэн буцаан олгоно", "biof+ has been discontinued. If you paid, email support@biof.site for a full refund", "biof+ закрыт. Если вы платили, напишите на support@biof.site — вернём деньги полностью"],
 ["fix", "Жишээ хуудас biof.site/biof боллоо, нүүрэнд \"Өнөөдөр шинээр бүртгүүлсэн\" тоо", "The example page is now biof.site/biof; the home page shows \"Signed up today\"", "Пример страницы теперь biof.site/biof; на главной — «Зарегистрировались сегодня»"],
 ["fix", "Тохиргооны товчны бичиг товчноосоо халихгүй болж, сайт илүү хурдан, зөөлөн ажилладаг боллоо", "Option button labels no longer overflow, and the site is faster and smoother", "Подписи кнопок больше не вылезают, сайт стал быстрее и плавнее"],
 ["legal", "Үйлчилгээний нөхцөл (2, 8, 10, 14), Нууцлалын бодлого (код, мэдэгдэл, biof+) шинэчлэгдлээ", "Updated Terms (2, 8, 10, 14) and Privacy Policy (codes, notifications, biof+)", "Обновлены Условия (2, 8, 10, 14) и Политика (коды, уведомления, biof+)"]]},
{d:'2026-12-05',v:'v30',t:['Илүү хялбар тохиргоо','Simpler settings','Более простые настройки'],i:[
 ['new','"Чимэх" хэсэг ойлгомжтой бүлгүүдэд хуваагдаж, дарж нээдэг боллоо (Загвар, Зураг ба дуу, Өнгө гэх мэт)','The Customize tab is now split into clear sections you tap to open (Templates, Pictures and music, Colours…)','Вкладка «Оформление» разделена на понятные раскрывающиеся разделы (Шаблоны, Фото и музыка, Цвета…)'],
 ['new','Хэлбэр, байрлал зэрэг сонголтыг жагсаалт биш товчоор шууд сонгоно','Shape, alignment and similar options are now simple buttons instead of drop-down lists','Форму, выравнивание и др. теперь выбирают кнопками, а не списком'],
 ['new','Утсан дээр самбарын табууд цэгцтэй хүснэгт болж, бүгд нэг дор харагдана','On phones the dashboard tabs are now a tidy grid, all visible at once','На телефоне вкладки панели — аккуратная сетка, все видны сразу'],
 ['new','Холбоос нэмэхэд эхлээд түгээмэл 9 платформ харагдана, бусдыг нь нэг товчоор нээнэ','Adding links shows the 9 most popular platforms first; the rest are one tap away','При добавлении ссылок сначала 9 популярных платформ, остальные — по кнопке'],
 ['fix','Emoji-гоор хийсэн дүрсүүдийг цэвэр SVG дүрсээр сольсон','Replaced emoji used as icons with clean SVG icons','Эмодзи-иконки заменены на чёткие SVG'],
 ['fix','Холбоосын мөр, дарсан тооны жагсаалт, текст таслагдах зэрэг байрлалын алдааг зассан','Fixed alignment of link rows, the click list and text breaking mid-word','Исправлено выравнивание строк ссылок, списка кликов и перенос слов']]},
{d:'2026-12-05',v:'v29',t:['Зураг, текст, видео блок','Image, text and video blocks','Блоки с фото, текстом и видео'],i:[
 ['new','Хуудсандаа гоё зураг, өөрийн бичвэр, богино видео оруулах боломжтой боллоо (Самбар → Холбоосууд)','You can now add beautiful images, your own text and short videos to your page (Dashboard → Links)','Теперь на страницу можно добавлять фото, свой текст и короткие видео (Панель → Ссылки)'],
 ['new','Видеог автоматаар (дуугүй) эсвэл дарж тоглуулахыг өөрөө сонгоно. YouTube видеонд ч мөн адил','Choose whether videos autoplay (muted) or play on tap. Works for YouTube videos too','Выбирайте: видео играет автоматически (без звука) или по нажатию. Работает и для YouTube'],
 ['new','Зурагт дарахад нээгдэх холбоос, тайлбар нэмж болно','Images can have a caption and a link that opens on tap','К фото можно добавить подпись и ссылку'],
 ['fix','"Үүсгэн байгуулагч" тэмдгийг "Анхны дэмжигч" болгож нэрийг нь зассан','Renamed the founder badge to "Early supporter"','Значок основателя переименован в «Ранний сторонник»'],
 ['legal','Үйлчилгээний нөхцөл, Нууцлалын бодлогод блокийн тухай нэмэлт','Terms and Privacy Policy updated for blocks','Условия и Политика дополнены разделом о блоках']]},
{d:'2026-12-05',v:'v28',t:['biof+ гарлаа ✦','biof+ is here ✦','Встречайте biof+ ✦'],i:[
 ['new','biof+: biof-ийг дэмжээд 6 онцгой хүрээ, 3 нэрийн эффект, biof+ тэмдэг, 25 холбоос, 8 видео/дуу, холбоос бүрийн дарсан хувь авна','biof+: support biof and get 6 exclusive frames, 3 name effects, a biof+ badge, 25 links, 8 videos/songs and click rates per link','biof+: поддержите biof и получите 6 особых рамок, 3 эффекта имени, значок biof+, 25 ссылок, 8 видео/песен и процент кликов'],
 ['new','Хугацаа: 7 хоног 1,500₮, 14 хоног 2,500₮, 1 сар 3,900₮, 3 сар 9,900₮. Анх удаа 7 хоног 990₮','Plans: 7 days 1,500₮, 14 days 2,500₮, 1 month 3,900₮, 3 months 9,900₮. First time: 7 days for 990₮','Тарифы: 7 дней 1 500₮, 14 дней 2 500₮, 1 месяц 3 900₮, 3 месяца 9 900₮. Впервые: 7 дней за 990₮'],
 ['new','Найздаа biof+ бэлэглэх боломжтой; эхний 100 дэмжигч "Анхны дэмжигч" тэмдэг авна','You can gift biof+ to a friend; the first 100 supporters get an "Early supporter" badge','biof+ можно подарить другу; первые 100 сторонников получат значок «Ранний сторонник»'],
 ['new','Pay-to-win биш: тэргүүлэгчид, хайлт, баталгаажуулалтад давуу тал өгөхгүй. Автоматаар мөнгө татахгүй','Not pay-to-win: no advantage in leaderboards, search or verification. No automatic charges','Не pay-to-win: без преимуществ в рейтингах, поиске и подтверждении. Без автосписаний'],
 ['legal','Үйлчилгээний нөхцөлд biof+ хэсэг (14), Нууцлалын бодлогод захиалгын мэдээлэл нэмэгдлээ','Added a biof+ section (14) to the Terms and order data to the Privacy Policy','В Условия добавлен раздел biof+ (14), в Политику — данные заказов']]},
{d:'2026-12-05',v:'v27',t:['Мэдэгдэл шууд ирдэг боллоо','Instant notifications','Мгновенные уведомления'],i:[
 ['fix','Push мэдэгдэл "тохируулагдаж байна" дээр гацдаг байсныг зассан; одоо хэдэн секундэд ирнэ','Fixed push notifications stuck on "being set up"; they now arrive within seconds','Исправлено зависание push-уведомлений на «настраивается»; теперь приходят за секунды'],
 ['new','Мэдэгдэл асаахад туршилтын мэдэгдэл шууд ирж, ажиллаж байгааг харуулна','Turning on notifications shows a test notification right away','При включении сразу приходит тестовое уведомление']]},
{d:'2026-12-05',v:'v26',t:['Аюулгүй байдлын шалгалт','Security review','Проверка безопасности'],i:[
 ['sec','Зөвхөн зураг, видео, дуу оруулах боломжтой (html, svg г.м. хориотой)','Only images, videos and audio can be uploaded (html, svg etc. blocked)','Можно загружать только изображения, видео и аудио (html, svg и т. п. запрещены)'],
 ['sec','Хэн хэнд like дарсан, хуудасны өдрийн статистик бусдад харагдахгүй','Who liked whom and daily page stats are no longer readable by others','Кто кого лайкнул и дневная статистика больше не видны другим'],
 ['sec','Шинээр нээсэн олон бүртгэлээр бусдын хуудсыг мэдэгдлээр нууж чадахгүй','Brand-new accounts can no longer mass-report a page into hiding','Новые аккаунты не могут массово скрыть страницу жалобами'],
 ['sec','Бусад хамгаалалт: сервер функцуудын хатуужуулалт, HTTPS хүчээр, хуурамч түлхүүрээс хамгаалалт','Other hardening: server functions, forced HTTPS, safer lookups','Прочее: усиление серверных функций, принудительный HTTPS, безопасные поиски']]},
{d:'2026-12-04',v:'v25',t:['Push мэдэгдэл','Push notifications','Push-уведомления'],i:[
 ['new','Push мэдэгдэл: шинэ дагагч, like, баталгаажуулалт ирэхэд утас, компьютер дээр мэдэгдэнэ (Миний мэдээлэл → Мэдэгдэл)','Push notifications for new followers, likes and verification (My info → Notifications)','Push-уведомления о подписчиках, лайках и подтверждении (Мои данные → Уведомления)'],
 ['fix','Хуудас нээгдэхэд хуучин загварын профайл түр харагддаг байсныг зассан','Fixed a plain version of profiles briefly showing while loading','Исправлен краткий показ упрощённого профиля при загрузке'],
 ['legal','Нууцлалд: push мэдэгдлийн мэдээлэл, дамжуулагч үйлчилгээ, хадгалах хугацаа','Privacy: push notification data, delivery services and retention','Конфиденциальность: данные push, сервисы доставки и сроки хранения']]},
{d:'2026-12-03',v:'v24',t:['Google хайлт, холбоосын гарчиг, шинэ боломжууд','Google search, link headings, new features','Поиск Google, заголовки ссылок, новое'],i:[
 ['fix','Хуудсууд Google-д илүү сайн гарна: профайл шууд HTML-ээр харагдана, хоосон ижил хуудас гэж үнэлэгдэхгүй','Pages show up better on Google: profiles are in the HTML right away, no longer seen as empty duplicates','Страницы лучше индексируются в Google: профиль сразу в HTML, без пустых дубликатов'],
 ['new','Холбоосын гарчиг: холбоосуудаа "Сошиал", "Хөгжим" гэх мэтээр бүлэглэх','Link headings: group links into sections like "Socials" or "Music"','Заголовки: группируйте ссылки, например «Соцсети», «Музыка»'],
 ['new','Шинээр нэмсэн холбоос 7 хоног "Шинэ" тэмдэгтэй харагдана','Newly added links show a "New" badge for 7 days','Новые ссылки 7 дней показывают значок «Новое»'],
 ['new','Ээлжилдэг статус (| тэмдгээр), дэвсгэрийг харанхуйлах/бүдгэрүүлэх, профайл зургийн шинэ хэлбэр (дусал, навч)','Rotating status (use |), darken/blur background, new avatar shapes (blob, leaf)','Сменяющийся статус (через |), затемнение/размытие фона, новые формы аватара'],
 ['new','Хуудас нээгдэх агшинд профайл шууд харагдана (хурдан)','Profiles appear instantly when the page opens','Профиль виден сразу при открытии страницы']]},
{d:'2026-11-23',v:'v23',t:['Банкуудын албан ёсны лого','Official bank logos','Официальные логотипы банков'],i:[
 ['new','Бүх банк албан ёсны логотой боллоо: Хаан, Голомт, SocialPay, ХХБ, Төрийн, Хас, Капитрон, Богд, М банк, Ариг, Чингис хаан, Monpay, Мост мони','All banks now show their official logos: Khan, Golomt, SocialPay, TDB, State, Xac, Capitron, Bogd, M Bank, Arig, Chinggis Khaan, Monpay, Most Money','У всех банков официальные логотипы: Хаан, Голомт, SocialPay, TDB, Госбанк, Хас, Капитрон, Богд, M Bank, Ариг, Чингисхан, Monpay, Most Money'],
 ['legal','Нөхцөлд: банкуудын лого нь тэдний барааны тэмдэг, зөвхөн таниулах зорилгоор','Terms: bank logos are trademarks of their owners, shown only for identification','Условия: логотипы банков — товарные знаки владельцев, только для узнаваемости']]},
{d:'2026-11-23',v:'v22',t:['Банкны тэмдэг, "Шинэ" таб буцлаа','Bank marks, "New" tab is back','Значки банков, вкладка «Новые»'],i:[
 ['new','Банк бүр өөрийн өнгөт тэмдэгтэй боллоо (данс, банкны апп сонгох цонх, тохиргоо)','Each bank now has its own colored mark (accounts, bank app picker, settings)','У каждого банка свой цветной значок (счета, выбор приложения, настройки)'],
 ['new','Тэргүүлэгчид: "Шинэ" (саяхан нээгдсэн) ба "Идэвхтэй" (саяхан хуудсаа янзалсан) тусдаа таб','Leaderboard: separate "New" (recently created) and "Active" (recently updated) tabs','Лидеры: отдельные вкладки «Новые» и «Активные»'],
 ['fix','Утсан дээр табын нэр тасрахгүй; Мост мони, Чингис хаан банк нэмэгдлээ','Tab names no longer cut off on phones; added Most Money and Chinggis Khaan Bank','Названия вкладок не обрезаются; добавлены Most Money и Банк Чингисхан']]},
{d:'2026-11-23',v:'v21',t:['Банкны апп, шинэ хэрэглэгчийн хаяг, жишээ хуудас','Bank apps, usernames, demo page','Банковские приложения, имена, пример'],i:[
 ['new','Данс дээр дарахад банкны аппаа сонгоход данс хуулагдаж, апп шууд нээгдэнэ','Tap a bank account, pick your bank app: the number is copied and the app opens','Нажмите на счёт, выберите банк: номер копируется, приложение открывается'],
 ['new','Шинээр нэвтэрсэн хүнээс хуудасныхаа хаягийг сонгохыг асууна','New users are asked to choose their page address','Новых пользователей просим выбрать адрес страницы'],
 ['new','Тэргүүлэгчид: "Шинэчлэгдсэн" — саяхан хуудсаа бодитоор шинэчилсэн хүмүүс','Leaderboard: "Recently updated" shows people who actually updated their page','Лидеры: «Обновлённые» — те, кто недавно обновил страницу'],
 ['new','Илүү гоё жишээ хуудас, зөөлөн хөдөлгөөнүүд, зочинд "Өөрийнхөө хуудсыг үүсгэх" жижиг санал (унтраах боломжтой)','Nicer demo page, smoother animations, a small "create your own" suggestion for visitors (can be turned off)','Красивее пример, плавные анимации, небольшое предложение для посетителей (можно отключить)'],
 ['fix','Дуу урьдчилан ачаалагдаж, видеотойгоо зэрэг эхэлнэ; "Дэмжих" дарахад тэр хэсэг рүү гүйлгэнэ; утсан дээр зааврын 7-р алхам','Music preloads and starts in sync with the video; "Support" scrolls to its section; tutorial step 7 on phones','Музыка предзагружается и стартует вместе с видео; «Поддержать» прокручивает к разделу; шаг 7 гида на телефоне'],
 ['sec','Бүртгэл устгахад 3 удаа баталгаажуулж, нэрээ бичүүлнэ','Account deletion needs 3 confirmations and your username','Удаление аккаунта: 3 подтверждения и имя пользователя'],
 ['legal','Нөхцөл, Нууцлалд: шинэчилсэн хугацаа нийтэд, зочны санал, банкны апп, устгах журам','Terms and Privacy: public update time, visitor suggestion, bank apps, deletion steps','Условия и Политика: время обновления, предложение, банковские приложения, удаление']]},
{d:'2026-11-23',v:'v20',t:['Аюулгүй байдал, имэйл хаах товч','Security, email switch','Безопасность, переключатель email'],i:[
 ['fix','Тэмдгийн тайлбар: дахин эсвэл өөр газар дарахад хаагдана','Badge details close when you tap the badge again or anywhere else','Подсказка значка закрывается повторным нажатием или нажатием в другом месте'],
 ['sec','Профайлын эрх, тэмдэг, үзэлт, like-ийг зөвхөн сервер өөрчилнө; хэт том мэдээлэл, хэт олон хадгалалтыг хязгаарлана','Roles, badges, views and likes can only be changed by the server; oversized data and save spam are limited','Роли, значки, просмотры и лайки меняет только сервер; ограничены слишком большие данные и частые сохранения'],
 ['sec','Админ бот довтолгооны үед имэйлээр бүртгүүлэх, нэвтрэхийг түр хааж болно','Admins can temporarily close email sign-up and login during bot attacks','Админ может временно закрыть регистрацию и вход по email при атаке ботов'],
 ['legal','Нөхцөл, Нууцлалд имэйл нэвтрэлтийг түр хаах, аюулгүй байдлын хязгаарын тухай нэмэгдлээ','Terms and Privacy mention temporary email closure and security limits','В Условиях и Политике описаны временное закрытие email и ограничения безопасности']]},
{d:'2026-11-22',v:'v19',t:['Засварууд, 3D хөдөлгөөн','Fixes, 3D motion','Исправления, 3D-эффект'],i:[
 ['fix','Хуудас солиход "Transition was aborted" алдаа гардаг байсныг зассан','Fixed the "Transition was aborted" error when switching pages','Исправлена ошибка «Transition was aborted» при переходе'],
 ['new','3D хөдөлгөөн: компьютер дээр хулганыг хаана ч дагана; утсан дээр "дарж" эсвэл "утсаа хазайлгаж" сонгоно','3D motion: follows the mouse anywhere on desktop; on phones choose "tap" or "tilt your phone"','3D-эффект: на ПК следует за мышью везде; на телефоне — «нажатие» или «наклон»'],
 ['new','Орох дэлгэцийг асаах/унтраах','Entry screen on/off switch','Переключатель экрана входа'],
 ['fix','HTTPS цоож зөвхөн өөрийн холбоос дээр харагдана','HTTPS lock shows only on custom links','Замок HTTPS только у своих ссылок'],
 ['fix','Нөхцөл зөвшөөрөх чагт дутуу бол анхааруулга цонхон дотор гарна; жишээ хуудасны холбоос хүрээнээс гардаг байсныг зассан','Missing consent tick is now shown inside the dialog; fixed links overflowing the sample page','Ошибка о флажке согласия теперь в окне; исправлен выход ссылок за рамку примера'],
 ['fix','"Харилцагч хадгалах" товчийг хассан','Removed the "Save contact" button','Кнопка «Сохранить контакт» удалена']]},
{d:'2026-11-22',v:'v18',t:['Story зураг, хөдөлгөөн, буцаах товч','Story images, motion, undo','Сторис, анимации, отмена'],i:[
 ['new','Нэг товшоод Instagram/Facebook story-д зориулсан QR-тай зураг үүсгэх','One-tap Story image with your QR code for Instagram/Facebook','Картинка для сторис с QR-кодом в одно нажатие'],
 ['new','Холбоосын гарч ирэх хөдөлгөөн (4 төрөл), хулгана аваачихад эффект (4 төрөл)','Link entrance animations (4) and hover effects (4)','Анимации появления ссылок (4) и эффекты наведения (4)'],
 ['new','"Зурагнаасаа өнгө авах" ба "Санамсаргүй загвар" товч','"Colors from my photo" and "Random style" buttons','Кнопки «Цвета из моего фото» и «Случайный стиль»'],
 ['new','Холбоосын хуваарь: хэзээ гарч ирэх, хэзээ алга болохыг тохируулах','Link scheduling: choose when a link appears and disappears','Расписание ссылок: когда показывать и скрывать'],
 ['new','Миний цагийг харуулах, "Харилцагч хадгалах" (.vcf) товч','Show your local time and a "Save contact" (.vcf) button','Показ вашего времени и кнопка «Сохранить контакт» (.vcf)'],
 ['new','Тохиргоонд буцаах/дахин хийх (Ctrl+Z, Ctrl+Y), Ctrl+S-ээр хадгалах','Undo/redo in the dashboard (Ctrl+Z, Ctrl+Y), save with Ctrl+S','Отмена/повтор в панели (Ctrl+Z, Ctrl+Y), сохранение Ctrl+S'],
 ['legal','Нууцлал: цагийн бүс (асаасан үед) нийтэд харагдана; Story, өнгө, .vcf төхөөрөмж дээр үүснэ; хуваарьтай холбоос нууц биш','Privacy: time zone is public when enabled; Story, colors and .vcf are made on your device; scheduled links are not secret','Конфиденциальность: часовой пояс публичен при включении; сторис, цвета и .vcf создаются на устройстве; ссылки по расписанию не секретны']]},
{d:'2026-11-21',v:'v17',t:['Табууд компьютер дээр, илүү хурдан','Tabs on desktop, faster','Вкладки на ПК, быстрее'],i:[
 ['fix','Тохиргооны табууд компьютер дээр бүгд харагдана (хулганы дугуйгаар ч гүйлгэнэ)','Dashboard tabs are all visible on desktop (mouse wheel scroll too)','Все вкладки панели видны на ПК (прокрутка колесом мыши)'],
 ['new','Шинэчлэлт гарвал мэдэгдэл гарч, хадгалаагүй өөрчлөлтийг хадгалаад дахин ачаална','Update notice that keeps your unsaved changes and reloads','Уведомление об обновлении с сохранением несохранённых изменений'],
 ['new','Хадгалаагүй өөрчлөлт цонх хаагдсан ч алга болохгүй (3 хоног хадгална)','Unsaved changes survive closing the tab (kept for 3 days)','Несохранённые изменения не теряются при закрытии вкладки (3 дня)'],
 ['new','Илүү хурдан ачаалал: фонт сайт дээрээ, хуудас хооронд жигд шилжилт, урьдчилан ачаалах','Faster loading: self-hosted fonts, smooth page transitions, prefetching','Быстрее: свои шрифты, плавные переходы, предзагрузка'],
 ['legal','Нэвтрэх табд чагт шаардахгүй (зөвшөөрөлгүй бол нэвтэрсний дараа асууна); үндсэн фонтын хүсэлт Google руу явахгүй','No checkbox on the login tab (we ask after login if needed); main fonts no longer requested from Google','Без флажка на вкладке входа (спросим после входа при необходимости); основные шрифты не запрашиваются у Google']]},
{d:'2026-11-20',v:'v16',t:['Илүү гоё хуудас, 3 хэл','Nicer pages, 3 languages','Красивее страницы, 3 языка'],i:[
 ['new','Градиент дэвсгэр, хайрцаггүй хэлбэр, текстийг зүүн тийш байрлуулах','Gradient backgrounds, card-less layout, left alignment','Градиентный фон, режим без карточки, выравнивание влево'],
 ['new','Холбоосыг зөвхөн дүрсээр эгнүүлэх, холбоос бүрт тайлбар','Icon-only link row and link descriptions','Ссылки-иконки в ряд и описания ссылок'],
 ['new','Дууны нэр тоглуулагчийн хажууд харагдана','Song title next to the music player','Название песни рядом с плеером'],
 ['new','"Шинэчлэлт" хуудас (энэ хуудас)','This "Updates" page','Страница «Обновления»'],
 ['fix','Англи, Орос хэл дээр 450 гаруй текст орчуулагдлаа','Over 450 texts translated to English and Russian','Переведено более 450 строк на английский и русский'],
 ['legal','Бүртгүүлэхдээ нөхцөл зөвшөөрөх, нөхцөл шинэчлэгдэхэд мэдэгдэх; Нөхцөл, Нууцлалын бодлого 3 хэлээр','Consent at signup, notice when terms change; Terms and Privacy in 3 languages','Согласие при регистрации, уведомление об изменении условий; Условия и Политика на 3 языках']]},
{d:'2026-11-19',v:'v15',t:['Статус, тоолуур, онцлох холбоос','Status, countdown, featured link','Статус, отсчёт, выделенная ссылка'],i:[
 ['new','Статус, тоолуур, онцлох холбоос, үзэлтийг нуух, хулганы мөр, like-д конфетти','Status, countdown, featured link, hide views, cursor trail, like confetti','Статус, отсчёт, выделенная ссылка, скрытие просмотров, след курсора, конфетти'],
 ['new','Сайтын мэдэгдэл, тэргүүлэгчдэд "Шинэ" таб, 10/100 дагагчийн тэмдэг','Site announcements, "New" leaderboard tab, 10/100 follower badges','Объявления, вкладка «Новые», значки 10/100 подписчиков'],
 ['sec','Баталгаажаагүй имэйлд профайл үүсгэхгүй; имэйл бүртгэлтэй эсэхийг илчлэхгүй','No profiles for unconfirmed emails; no email enumeration','Нет профилей для неподтверждённых email; email не раскрывается'],
 ['sec','IP хаягийг зөвхөн хэш хэлбэрээр хадгална','IP addresses are stored only as hashes','IP-адреса хранятся только в виде хэша'],
 ['fix','Төрсөн огноо хасагдсан','Birthday field removed','Поле дня рождения удалено']]},
{d:'2026-11-19',v:'v13',t:['Апп ба хурд','App and speed','Приложение и скорость'],i:[
 ['new','Апп болгон суулгах, илүү хурдан ачаалал','Install as an app, faster loading','Установка как приложение, быстрая загрузка'],
 ['new','Данс холбоос, QR код, дагах, холбоос дарсан тоо, хуваалцах','Bank links, QR codes, follow, link click stats, share','Счета, QR-коды, подписки, клики по ссылкам, «Поделиться»'],
 ['fix','Курсорын цагираг товч дээр үсэрдэг алдаа, tour явахад scroll түгжигддэг алдаа','Cursor ring jump on buttons; scroll lock during the guide','Прыжок кольца курсора; блокировка прокрутки во время гида']]},
{d:'2026-11-15',v:'v12',t:['Эффектүүд ба MP3','Effects and MP3','Эффекты и MP3'],i:[
 ['new','Хөдөлгөөнт дэвсгэр, нэрний эффект, профайл зургийн хүрээ','Animated backgrounds, name effects, avatar frames','Анимированный фон, эффекты имени, рамки аватара'],
 ['new','Видеоноос дууг MP3 болгох, хүн хайх, найз урих, 7 хоногийн имэйл тайлан','Video to MP3, people search, invites, weekly email report','Видео в MP3, поиск людей, приглашения, еженедельный отчёт'],
 ['sec','Скриптүүдийг сайтаасаа ачаалдаг болсон (CDN-ээс хамааралгүй)','Scripts are now served from biof itself (no CDN dependency)','Скрипты загружаются с самого biof (без CDN)']]},
{d:'2026-11-14',v:'v10',t:['Модератор, загвар, SEO','Moderators, templates, SEO','Модераторы, шаблоны, SEO'],i:[
 ['new','Модератор, баталгаажсан тэмдэг хүсэх, нийтийн загварууд, YouTube/Spotify/SoundCloud','Moderators, verification requests, community templates, YouTube/Spotify/SoundCloud','Модераторы, заявки на подтверждение, шаблоны, YouTube/Spotify/SoundCloud'],
 ['new','Google хайлтад хуудсууд гарч, лого харагдана','Pages and logo now appear in Google search','Страницы и логотип появляются в Google'],
 ['fix','Мэдэгдэх (report) ажиллахгүй байсан алдаа','Reporting did not work','Не работали жалобы']]},
{d:'2026-11-14',v:'v9',t:['Имэйл нэвтрэлт','Email login','Вход по email'],i:[
 ['new','Имэйлээр бүртгүүлэх, профайл зураг тайрах, автомат шахалт','Email signup, avatar cropping, automatic compression','Регистрация по email, обрезка аватара, автосжатие'],
 ['new','Давж заалдах, мэдэгдлийн сонголт, олноор тэмдэг олгох','Appeals, report categories, bulk badges','Апелляции, категории жалоб, массовые значки'],
 ['fix','Хадгалахад нүүр рүү үсэрдэг алдаа, гацдаг заавар','Jumping to home after saving; stuck guide','Переход на главную после сохранения; зависание гида']]}
];
const UTAG={new:['Шинэ','New','Новое','spark'],fix:['Засвар','Fix','Исправление','check'],sec:['Аюулгүй байдал','Security','Безопасность','shield'],legal:['Хууль, нууцлал','Legal','Право','lock']};
function updates(v){
 const L=typeof LANG!='undefined'?LANG:'mn',X=L=='en'?1:L=='ru'?2:0,xi=X+1;
 try{localStorage.updSeen=UPDATES[0].d+UPDATES[0].v}catch{}
 v.innerHTML=`<div class="dash upd"><h1 class="sec2" style="margin:12px 0 6px">${['Шинэчлэлт','Updates','Обновления'][X]}</h1><p class="mu" style="text-align:center;margin-bottom:18px">${['biof-д юу шинээр нэмэгдэж, юу засагдсаныг эндээс харна.','See what is new and what got fixed on biof.','Что нового и что исправлено в biof.'][X]}</p>${UPDATES.map(u=>`<div class="cd upc"><div class="uph"><b>${e(u.t[X])}</b><small class="mu">${e(u.v)} · ${e(u.d)}</small></div><ul class="upl">${u.i.map(r=>`<li><span class="ut ut-${r[0]}">${ic(UTAG[r[0]][3],13)}${UTAG[r[0]][X]}</span><span class="sel">${e(r[xi])}</span></li>`).join('')}</ul></div>`).join('')}</div>`;
}
/* Цэсэнд "шинэ" цэг: сүүлд үзсэнээс хойш шинэчлэлт гарсан бол */
const updNew=()=>{try{return localStorage.updSeen!=UPDATES[0].d+UPDATES[0].v}catch{return false}};
