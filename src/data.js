// Каталог MARA: вигаданий магазин, справжні речі брендів Darc Sport, YoungLA і Gymreapers.
// Фото взято з публічних каталогів брендів (tools/fetch-products.mjs), ціни перераховано в гривні приблизно.
// views: які фото є в img/p/<id>-<view>.webp; перше фото йде на картку, друге показується при наведенні.

export const CATS = [
  { id: 'pants', name: 'Штани й шорти', short: 'Штани', latin: 'Pants', cover: 'stone-code-pants', note: 'Мішкуваті джогери, капрі до литки й шорти з футеру. Принти й вишивка на всю ногу.' },
  { id: 'rash', name: 'Рашгарди', short: 'Рашгарди', latin: 'Compression', cover: 'wlvs-compression', note: 'Компресійні лонгсліви: щільно сидять, тримають м\'язи в теплі й не задираються в тязі.' },
  { id: 'tees', name: 'Футболки', short: 'Футболки', latin: 'Tees', cover: 'crown-of-thorns-tee', note: 'Оверсайз з щільної бавовни, на спині великі готичні принти.' },
  { id: 'hoodies', name: 'Худі', short: 'Худі', latin: 'Hoodies', cover: 'for-our-sins-hoodie', note: 'Бавовняний футер, кишеня-кенгуру: у ньому їдеш до залу й не мерзнеш.' },
  { id: 'zips', name: 'Зіпки', short: 'Зіпки', latin: 'Zip-ups', cover: 'nfgu-zip', note: 'Широкі в плечах, з вінтажним фарбуванням і потертостями.' },
  { id: 'acc', name: 'Аксесуари й подарунки', short: 'Аксесуари', latin: 'Extras', cover: 'tee-box-set', note: 'Шапки, лямки для тяги, сумка в зал і новорічний бокс з футболками.' },
];

export const BRANDS = {
  darc: 'Darc Sport',
  yla: 'YoungLA',
  gr: 'Gymreapers',
};

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const TEE_FACTS = [['Склад', '100% бавовна щільного плетіння'], ['Посадка', 'Оверсайз'], ['Друк', 'Шовкографія'], ['На моделі', 'Зріст 188 см, розмір XL']];
const HOODIE_FACTS = [['Склад', '100% бавовна, футер'], ['Посадка', 'В розмір'], ['Кишеня', 'Кенгуру'], ['Друк', 'Шовкографія']];

export const PRODUCTS = [
  {
    id: 'stone-code-pants', brand: 'darc', cat: 'pants', name: 'Спортивні штани', model: 'Stone Code', price: 2690, color: 'Вовчий сірий', views: ['front', 'back', 'on', 'onb', 'detail'], badge: 'Новинка',
    desc: 'Легкі штани з футеру. По обох ногах ідуть готичні літери кольору кістки: NFGU на одній, MMXV на другій.',
    facts: [['Склад', '100% бавовна, футер'], ['Посадка', 'В розмір'], ['Довжина', '77 см по внутрішньому шву'], ['Кишені', 'Дві прорізні спереду']],
    sizes: SIZES,
  },
  {
    id: 'spinea-capri', brand: 'darc', cat: 'pants', name: 'Капрі з футеру', model: 'Spinea Chroma', price: 2490, color: 'Світло-сірий', views: ['front', 'back', 'on', 'onb', 'look'],
    desc: 'Широкі штани до середини литки з необробленим краєм. Колючий візерунок вишитий прямо по тканині.',
    facts: [['Склад', 'Бавовняний футер'], ['Посадка', 'В розмір'], ['Оздоблення', 'Вишивка'], ['Фарбування', 'Після пошиття, відтінок трохи різниться']],
    sizes: SIZES,
  },
  {
    id: 'hollow-virtue-shorts', brand: 'darc', cat: 'pants', name: 'Шорти з футеру', model: 'Hollow Virtue', price: 2690, color: 'Чорний', views: ['front', 'back', 'on', 'detail'],
    desc: 'Шорти вище коліна, не заважають присідати. На лівій нозі метелики, черепи й напис MMXV NFGU, у поясі плетений шнурок.',
    facts: [['Склад', '100% бавовна, футер'], ['Довжина', '15 см по внутрішньому шву'], ['Друк', 'Шовкографія'], ['Пояс', 'Резинка з плетеним шнурком']],
    sizes: SIZES,
  },
  {
    id: 'revenge-joggers', brand: 'yla', cat: 'pants', name: 'Мішкуваті джогери', model: 'Revenge', price: 2490, color: 'Чорний варений', views: ['on', 'look'], badge: 'Хіт',
    desc: 'Широкі штани з потертим написом YoungLA уздовж ноги. Якщо нахилити голову набік, напис читається як Revenge.',
    facts: [['Склад', '100% бавовна'], ['Посадка', 'Мішкувата'], ['Колір', 'Варена тканина, кожна пара трохи інша']],
    sizes: SIZES,
  },
  {
    id: 'wlvs-compression', brand: 'darc', cat: 'rash', name: 'Компресійний лонгслів', model: 'Wlvs Frvr', price: 2690, color: 'Чорний', views: ['front', 'back', 'on', 'onb', 'detail'], badge: 'Хіт',
    desc: 'Рашгард з довгим рукавом. На грудях залізний хрест з вовчою головою, під коміром ззаду маленький логотип.',
    facts: [['Склад', '84% поліестер, 16% спандекс'], ['Посадка', 'Компресійна, в розмір'], ['Друк', 'Шовкографія'], ['Догляд', 'Холодне прання, сушити на вішаку']],
    sizes: SIZES,
  },
  {
    id: 'wlvs-compression-cream', brand: 'darc', cat: 'rash', name: 'Лонгслів з кантом', model: 'Wlvs Frvr', price: 2690, color: 'Чорний з кремовим', views: ['front', 'back', 'on', 'onb', 'detail'],
    desc: 'Той самий компресійний лонгслів, але з кремовими кантами вздовж рукавів і боків. Підкреслює плечі й спину.',
    facts: [['Склад', '84% поліестер, 16% спандекс'], ['Посадка', 'Компресійна, в розмір'], ['Друк', 'Шовкографія'], ['Догляд', 'Холодне прання, сушити на вішаку']],
    sizes: SIZES,
  },
  {
    id: 'crown-of-thorns-tee', brand: 'darc', cat: 'tees', name: 'Оверсайз-футболка', model: 'Crown of Thorns', price: 2090, color: 'Чорний', views: ['back', 'front', 'on', 'onb', 'detail'], badge: 'Хіт',
    desc: 'На всю спину Христос у терновому вінці, холодні сині й сірі тони. Спереду лише маленький логотип на грудях.',
    facts: TEE_FACTS, sizes: SIZES,
  },
  {
    id: 'divine-touch-tee', brand: 'darc', cat: 'tees', name: 'Оверсайз-футболка', model: 'Divine Touch', price: 2090, color: 'Чорний', views: ['back', 'front', 'on', 'onb', 'detail'],
    desc: 'На спині чорно-біла графіка Divine Touch з дрібним текстом по краю, на грудях троянда з кинджалом.',
    facts: TEE_FACTS, sizes: SIZES,
  },
  {
    id: 'mighty-protector-tee', brand: 'darc', cat: 'tees', name: 'Оверсайз-футболка', model: 'Mighty Protector', price: 2090, color: 'Чорний', views: ['back', 'front', 'on', 'onb', 'detail'], badge: 'Новинка',
    desc: 'Найбільший принт у колекції: на спині постать у готичній рамі й напис Darc на всю ширину. Спереду два маленькі логотипи.',
    facts: TEE_FACTS, sizes: SIZES,
  },
  {
    id: 'for-our-sins-tee', brand: 'darc', cat: 'tees', name: 'Коротка футболка', model: 'For Our Sins', price: 1890, color: 'Вигорілий чорний', views: ['back', 'front', 'on', 'onb', 'detail'],
    desc: 'Широка й коротка, з необробленим краєм. На спині дві постаті як зі старої гравюри, спереду метелик з черепом.',
    facts: [['Склад', '100% бавовна'], ['Крій', 'Коротка й широка, необроблений край'], ['Колір', 'Вигорілий, як після сонця'], ['Друк', 'Шовкографія']],
    sizes: SIZES,
  },
  {
    id: 'for-our-sins-hoodie', brand: 'darc', cat: 'hoodies', name: 'Худі', model: 'For Our Sins', price: 2690, color: 'Чорний', views: ['back', 'front', 'on', 'onb', 'detail'], badge: 'Хіт',
    desc: 'Той самий сюжет For Our Sins на всю спину, метелик з черепом на грудях і принти на обох рукавах.',
    facts: HOODIE_FACTS, sizes: SIZES,
  },
  {
    id: 'reapers-ascension-hoodie', brand: 'darc', cat: 'hoodies', name: 'Худі', model: 'Reaper\'s Ascension', price: 2690, color: 'Чорний', views: ['back', 'front', 'on', 'onb', 'detail'], badge: 'Лімітка',
    desc: 'На спині жнець і червоний рукописний напис, спереду вовча голова. Капюшон застібається на одну кнопку під підборіддям.',
    facts: [['Склад', '100% бавовна, футер'], ['Посадка', 'В розмір'], ['Капюшон', 'З кнопкою'], ['Друк', 'Шовкографія, червоний і білий']],
    sizes: ['XS', ...SIZES],
  },
  {
    id: 'divine-touch-hoodie', brand: 'darc', cat: 'hoodies', name: 'Худі', model: 'Divine Touch', price: 2690, color: 'Вигорілий чорний', views: ['back', 'front', 'on', 'onb', 'detail'],
    desc: 'Вигоріле чорне худі з графікою Divine Touch на спині й рукавах. Тканина виглядає так, ніби її носили кілька років.',
    facts: HOODIE_FACTS, sizes: SIZES,
  },
  {
    id: 'nfgu-zip', brand: 'darc', cat: 'zips', name: 'Укорочена зіпка', model: 'NFGU Club', price: 2690, color: 'Чорний', views: ['back', 'front'], badge: 'Новинка',
    desc: 'Зіпка трохи вище стегна, з потертостями й необробленим низом. На спині хрест, черепи й напис NFGU Club.',
    facts: [['Склад', '100% бавовна, футер'], ['Посадка', 'Широка в грудях і рукавах'], ['Довжина', 'Трохи вище стегна'], ['Обробка', 'Вінтажне фарбування, усадка вже є']],
    sizes: SIZES,
  },
  {
    id: 'chrome-wolf-zip', brand: 'darc', cat: 'zips', name: 'Зіп-худі', model: 'Chrome Wolf', price: 2690, color: 'Світло-сірий', views: ['back', 'front', 'on', 'onb', 'detail'],
    desc: 'Світло-сіра зіпка з вовком у «хромовому» стилі на всю спину. Одна світла річ, якщо весь інший гардероб чорний.',
    facts: [['Склад', '100% бавовна, футер'], ['Посадка', 'Широка в грудях і рукавах'], ['Обробка', 'Вінтажне фарбування'], ['Капюшон', 'На шнурку']],
    sizes: SIZES,
  },
  {
    id: 'wolf-cross-beanie', brand: 'darc', cat: 'acc', name: 'Шапка', model: 'Wolf Iron Cross', price: 1490, color: 'Чорний', views: ['front', 'back'],
    desc: 'Щільна шапка з нашивкою: вовча голова в залізному хресті. Ззаду великий напис Wolves.',
    facts: [['Склад', '100% акрил'], ['Розмір', 'Один, тягнеться'], ['Нашивка', 'Пришита']],
    sizes: ['One size'],
  },
  {
    id: 'barbed-beanie', brand: 'yla', cat: 'acc', name: 'Шапка', model: 'Barbed', price: 790, color: 'Чорний', views: ['front', 'look', 'on'],
    desc: 'Жакардова шапка з колючим дротом і логотипом YoungLA. Тепла, з вовною.',
    facts: [['Склад', '50% вовна, 50% поліестер'], ['Візерунок', 'Жакард, не вицвітає'], ['Розмір', 'Один']],
    sizes: ['One size'],
  },
  {
    id: 'olympia-straps', brand: 'gr', cat: 'acc', name: 'Лямки для тяги', model: 'Olympia', price: 790, color: 'Чорний', views: ['front', 'flat', 'detail', 'on'],
    desc: 'Лямки з м\'якою вставкою під зап\'ястя, щоб не різали на важкій тязі. Для тих днів, коли хват здається раніше за спину.',
    facts: [['Колір', 'Чорний'], ['Вставка', 'М\'яка, під зап\'ястя'], ['Комплект', 'Пара']],
    sizes: ['Пара'],
  },
  {
    id: 'mantra-bag', brand: 'darc', cat: 'acc', name: 'Сумка в зал', model: 'Our Mantra', price: 7390, color: 'Чорний', views: ['front', 'side', 'detail', 'set'],
    desc: 'Велика сумка з канваса з вишитим написом. Кишені на клапанах, заклепки, всередині підкладка, що не рветься.',
    facts: [['Матеріал', '100% бавовна, канвас'], ['Довжина', '51 см'], ['Ремінь', 'Регульований, до 69 см'], ['Підкладка', 'Ріпстоп']],
    sizes: ['One size'],
  },
  {
    id: 'tee-box-set', brand: 'darc', cat: 'acc', name: 'Бокс з чотирма футболками', model: 'Man vs Machine', price: 8390, old: 9160, color: 'Чорний', views: ['box', 'set', 'closed', 'on', 'detail'], badge: 'Подарунок',
    desc: 'Чотири оверсайз-футболки в чорній коробці. Якщо покласти їх поруч, принти на спинах складаються в одну картину.',
    facts: [['Всередині', '4 оверсайз-футболки'], ['Принти', 'Складаються в одну картину'], ['Склад', '100% бавовна'], ['Економія', '770 ₴ порівняно з окремими футболками']],
    sizes: ['S', 'M', 'L', 'XL', 'XXL', '3XL'],
  },
];

export const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
