const GROUP_IDS = ['veg', 'fruit', 'grains', 'protein', 'dairy', 'fats'];
const MEALS = ['breakfast', 'lunch', 'dinner', 'snack'];

const FOOD_GROUPS = [
  { id: 'veg', name: { en: 'Vegetables', ka: 'ბოსტნეული' }, portion: { en: '1 portion ≈ 80 g', ka: '1 ულუფა ≈ 80 გ' }, emoji: '🥦' },
  { id: 'fruit', name: { en: 'Fruit', ka: 'ხილი' }, portion: { en: '1 portion ≈ 80 g', ka: '1 ულუფა ≈ 80 გ' }, emoji: '🍎' },
  { id: 'grains', name: { en: 'Grains', ka: 'მარცვლეული' }, portion: { en: '1 portion = 1 slice of bread', ka: '1 ულუფა = 1 ნაჭერი პური' }, emoji: '🍞' },
  { id: 'protein', name: { en: 'Protein', ka: 'ცილა' }, portion: { en: '1 portion = 30 g meat or 1 egg', ka: '1 ულუფა = 30 გ ხორცი ან 1 კვერცხი' }, emoji: '🐟' },
  { id: 'dairy', name: { en: 'Dairy', ka: 'რძის პროდუქტები' }, portion: { en: '1 portion = 1 glass of milk', ka: '1 ულუფა = 1 ჭიქა რძე' }, emoji: '🥛' },
  { id: 'fats', name: { en: 'Oils & fats', ka: 'ზეთი და ცხიმი' }, portion: { en: '1 portion = 1 teaspoon', ka: '1 ულუფა = 1 ჩაის კოვზი' }, emoji: '🫒' },
];

// f(id, group, emoji, english name, georgian name, portion EN, portion KA, amount per portion, unit)
const f = (id, group, emoji, en, ka, portionEn, portionKa, amount, unit = 'g') => ({
  id,
  group,
  emoji: emoji || null,
  name: { en, ka },
  portion: { en: portionEn, ka: portionKa },
  amount,
  unit,
});

const FOODS = [
  // vegetables: 1 portion = ½ cup (~80 g)
  f('tomato', 'veg', '🍅', 'Tomato', 'პომიდორი', '1 small', '1 პატარა', 80),
  f('cucumber', 'veg', '🥒', 'Cucumber', 'კიტრი', '½ medium', '½ საშუალო', 80),
  f('pepper', 'veg', '🫑', 'Bell pepper', 'ბულგარული წიწაკა', '½ pepper', '½ წიწაკა', 80),
  f('carrot', 'veg', '🥕', 'Carrot', 'სტაფილო', '1 medium', '1 საშუალო', 80),
  f('cabbage', 'veg', '🥬', 'Cabbage', 'კომბოსტო', '1 cup shredded', '1 ჭიქა დაჭრილი', 80),
  f('pkhali', 'veg', '🌿', 'Spinach with walnuts', 'ისპანახის ფხალი', '½ cup', '½ ჭიქა', 80),
  f('eggplant', 'veg', '🍆', 'Eggplant', 'ბადრიჯანი', '½ cup cooked', '½ ჭიქა მომზადებული', 80),
  f('greenbeans', 'veg', '🫛', 'Green beans', 'მწვანე ლობიო', '½ cup', '½ ჭიქა', 80),
  f('beet', 'veg', undefined, 'Beetroot', 'ჭარხალი', '½ cup', '½ ჭიქა', 80),
  f('potato', 'veg', '🥔', 'Potato', 'კარტოფილი', '½ medium', '½ საშუალო', 80),
  f('broccoli', 'veg', '🥦', 'Broccoli', 'ბროკოლი', '½ cup', '½ ჭიქა', 80),
  f('cauliflower', 'veg', undefined, 'Cauliflower', 'ყვავილოვანი კომბოსტო', '½ cup', '½ ჭიქა', 80),
  f('zucchini', 'veg', '🥒', 'Zucchini', 'ყაბაყი', '½ cup cooked', '½ ჭიქა მომზადებული', 80),
  f('mushrooms', 'veg', '🍄', 'Mushrooms', 'სოკო', '½ cup', '½ ჭიქა', 80),
  f('onion', 'veg', '🧅', 'Onion', 'ხახვი', '½ medium', '½ საშუალო', 80),
  f('pumpkin', 'veg', '🎃', 'Pumpkin', 'გოგრა', '½ cup cooked', '½ ჭიქა მომზადებული', 80),
  f('corn', 'veg', '🌽', 'Sweet corn', 'ტკბილი სიმინდი', '½ cup', '½ ჭიქა', 80),
  f('lettuce', 'veg', '🥬', 'Lettuce', 'სალათის ფოთოლი', '1 cup leaves', '1 ჭიქა ფოთოლი', 40),
  f('radish', 'veg', undefined, 'Radish', 'ბოლოკი', '6–8 radishes', '6–8 ბოლოკი', 80),
  f('peas', 'veg', '🫛', 'Green peas', 'მწვანე ბარდა', '½ cup', '½ ჭიქა', 80),
  f('leek', 'veg', null, 'Leek', 'პრასი', '½ cup', '½ ჭიქა', 80),
  f('celery', 'veg', null, 'Celery', 'ნიახური', '2 stalks', '2 ღერო', 80),

  // fruit: 1 portion = ½ cup (~80 g)
  f('apple', 'fruit', '🍎', 'Apple', 'ვაშლი', '1 small', '1 პატარა', 100),
  f('pear', 'fruit', '🍐', 'Pear', 'მსხალი', '1 small', '1 პატარა', 100),
  f('mandarin', 'fruit', '🍊', 'Mandarin', 'მანდარინი', '2 small', '2 პატარა', 120),
  f('orange', 'fruit', '🍊', 'Orange', 'ფორთოხალი', '½ large', '½ დიდი', 100),
  f('banana', 'fruit', '🍌', 'Banana', 'ბანანი', '½ large', '½ დიდი', 60),
  f('grapes', 'fruit', '🍇', 'Grapes', 'ყურძენი', '15 grapes', '15 მარცვალი', 80),
  f('strawberries', 'fruit', '🍓', 'Strawberries', 'მარწყვი', '4 large', '4 დიდი', 80),
  f('blueberries', 'fruit', '🫐', 'Blueberries', 'მოცვი', '½ cup', '½ ჭიქა', 75),
  f('persimmon', 'fruit', undefined, 'Persimmon', 'ხურმა', '1 small', '1 პატარა', 100),
  f('pomegranate', 'fruit', undefined, 'Pomegranate', 'ბროწეული', '½ cup seeds', '½ ჭიქა მარცვალი', 80),
  f('kiwi', 'fruit', '🥝', 'Kiwi', 'კივი', '1 medium', '1 საშუალო', 75),
  f('peach', 'fruit', '🍑', 'Peach', 'ატამი', '1 small', '1 პატარა', 100),
  f('plum', 'fruit', undefined, 'Plums', 'ქლიავი', '2 small', '2 პატარა', 100),
  f('cherries', 'fruit', '🍒', 'Cherries', 'ბალი', '10 cherries', '10 ბალი', 80),
  f('watermelon', 'fruit', '🍉', 'Watermelon', 'საზამთრო', '½ cup cubes', '½ ჭიქა დაჭრილი', 80),
  f('melon', 'fruit', '🍈', 'Melon', 'ნესვი', '½ cup cubes', '½ ჭიქა დაჭრილი', 80),
  f('figs', 'fruit', undefined, 'Fresh figs', 'ლეღვი', '2 small', '2 პატარა', 80),
  f('apricots', 'fruit', undefined, 'Apricots', 'გარგარი', '2 apricots', '2 გარგარი', 70),
  f('quince', 'fruit', null, 'Quince', 'კომში', '½ cup cooked', '½ ჭიქა მომზადებული', 80),
  f('raspberries', 'fruit', null, 'Raspberries', 'ჟოლო', '½ cup', '½ ჭიქა', 65),
  f('blackberries', 'fruit', null, 'Blackberries', 'მაყვალი', '½ cup', '½ ჭიქა', 70),
  f('driedfruit', 'fruit', undefined, 'Dried fruit', 'ჩირი', '¼ cup', '¼ ჭიქა', 35),

  // grains: 1 portion = 1 ounce-equivalent (dry weight)
  f('wholebread', 'grains', '🍞', 'Whole-grain bread', 'მთლიანმარცვლოვანი პური', '1 slice', '1 ნაჭერი', 30),
  f('ryebread', 'grains', '🍞', 'Rye bread', 'ჭვავის პური', '1 slice', '1 ნაჭერი', 30),
  f('shoti', 'grains', '🥖', 'Georgian bread', 'შოთი / თონის პური', '1 piece (30 g)', '1 ნაჭერი (30 გ)', 30),
  f('lavash', 'grains', '🫓', 'Flatbread', 'ლავაში', '½ sheet', '½ ფურცელი', 30),
  f('pita', 'grains', '🫓', 'Whole-wheat pita', 'მთლიანმარცვლოვანი პიტა', '½ small', '½ პატარა', 30),
  f('buckwheat', 'grains', undefined, 'Buckwheat', 'წიწიბურა', '½ cup cooked', '½ ჭიქა მოხარშული', 30),
  f('oats', 'grains', '🥣', 'Oatmeal', 'შვრიის ფაფა', '½ cup cooked', '½ ჭიქა მოხარშული', 30),
  f('rice', 'grains', '🍚', 'Rice', 'ბრინჯი', '½ cup cooked', '½ ჭიქა მოხარშული', 30),
  f('brownrice', 'grains', '🍚', 'Brown rice', 'ყავისფერი ბრინჯი', '½ cup cooked', '½ ჭიქა მოხარშული', 30),
  f('pasta', 'grains', '🍝', 'Pasta', 'მაკარონი', '½ cup cooked', '½ ჭიქა მოხარშული', 30),
  f('bulgur', 'grains', undefined, 'Bulgur', 'ბულგური', '½ cup cooked', '½ ჭიქა მოხარშული', 30),
  f('quinoa', 'grains', undefined, 'Quinoa', 'კინოა', '½ cup cooked', '½ ჭიქა მოხარშული', 30),
  f('barley', 'grains', '🌾', 'Pearl barley', 'ქერის ბურღული', '½ cup cooked', '½ ჭიქა მოხარშული', 30),
  f('mchadi', 'grains', '🌽', 'Cornbread', 'მჭადი', '1 small piece', '1 პატარა ნაჭერი', 40),
  f('ghomi', 'grains', '🌽', 'Cornmeal porridge', 'ღომი', '½ cup cooked', '½ ჭიქა მოხარშული', 30),
  f('popcorn', 'grains', '🍿', 'Popcorn (plain)', 'ბატიბუტი (უმარილო)', '3 cups popped', '3 ჭიქა', 10),

  // protein: 1 portion = 1 ounce-equivalent (meat and fish raw weight)
  f('chicken', 'protein', '🍗', 'Chicken breast', 'ქათმის მკერდი', '30 g cooked', '30 გ მომზადებული', 40),
  f('turkey', 'protein', '🦃', 'Turkey', 'ინდაური', '30 g cooked', '30 გ მომზადებული', 40),
  f('beef', 'protein', '🥩', 'Lean beef', 'უცხიმო საქონლის ხორცი', '30 g cooked', '30 გ მომზადებული', 40),
  f('pork', 'protein', '🥩', 'Lean pork', 'უცხიმო ღორის ხორცი', '30 g cooked', '30 გ მომზადებული', 40),
  f('lamb', 'protein', '🍖', 'Lamb', 'ცხვრის ხორცი', '30 g cooked', '30 გ მომზადებული', 40),
  f('fish', 'protein', '🐟', 'White fish', 'თეთრი თევზი', '30 g cooked', '30 გ მომზადებული', 40),
  f('trout', 'protein', '🐟', 'Trout', 'კალმახი', '30 g cooked', '30 გ მომზადებული', 40),
  f('salmon', 'protein', '🍣', 'Salmon', 'ორაგული', '30 g cooked', '30 გ მომზადებული', 40),
  f('tuna', 'protein', '🥫', 'Tuna (canned)', 'თინუსი (კონსერვი)', '30 g drained', '30 გ', 30),
  f('sardines', 'protein', '🐟', 'Sardines (canned)', 'სარდინი (კონსერვი)', '30 g drained', '30 გ', 30),
  f('shrimp', 'protein', '🦐', 'Shrimp', 'კრევეტი', '30 g cooked', '30 გ მომზადებული', 40),
  f('egg', 'protein', '🥚', 'Egg', 'კვერცხი', '1 egg', '1 კვერცხი', 1, 'pcs'),
  f('lobio', 'protein', '🫘', 'Beans', 'ლობიო', '¼ cup cooked', '¼ ჭიქა მოხარშული', 15),
  f('lentils', 'protein', undefined, 'Lentils', 'ოსპი', '¼ cup cooked', '¼ ჭიქა მოხარშული', 15),
  f('chickpeas', 'protein', '🫘', 'Chickpeas', 'მუხუდო', '¼ cup cooked', '¼ ჭიქა მოხარშული', 15),
  f('tofu', 'protein', undefined, 'Tofu', 'ტოფუ', '¼ cup', '¼ ჭიქა', 60),
  f('walnuts', 'protein', '🌰', 'Walnuts', 'ნიგოზი', '7 halves', '7 ნახევარი', 15),
  f('hazelnuts', 'protein', '🌰', 'Hazelnuts', 'თხილი', '10 nuts', '10 თხილი', 15),
  f('almonds', 'protein', '🌰', 'Almonds', 'ნუში', '12 almonds', '12 ნუში', 15),
  f('seeds', 'protein', '🌻', 'Sunflower seeds', 'მზესუმზირის თესლი', '1 tablespoon', '1 სუფრის კოვზი', 15),
  f('peanutbutter', 'protein', '🥜', 'Peanut butter', 'არაქისის კარაქი', '1 tablespoon', '1 სუფრის კოვზი', 16),

  // dairy: 1 portion = 1 cup-equivalent
  f('milk', 'dairy', '🥛', 'Milk', 'რძე', '1 glass (250 ml)', '1 ჭიქა (250 მლ)', 250, 'ml'),
  f('matsoni', 'dairy', '🫙', 'Plain yogurt', 'მაწონი', '1 cup', '1 ჭიქა', 220),
  f('yogurt', 'dairy', '🫙', 'Greek yogurt', 'ბერძნული იოგურტი', '1 cup', '1 ჭიქა', 220),
  f('kefir', 'dairy', '🥛', 'Kefir', 'კეფირი', '1 glass (250 ml)', '1 ჭიქა (250 მლ)', 250, 'ml'),
  f('ayran', 'dairy', '🥛', 'Yogurt drink', 'აირანი', '1 glass (250 ml)', '1 ჭიქა (250 მლ)', 250, 'ml'),
  f('soymilk', 'dairy', '🥛', 'Soy milk (fortified)', 'სოიოს რძე', '1 glass (250 ml)', '1 ჭიქა (250 მლ)', 250, 'ml'),
  f('imeruli', 'dairy', '🧀', 'Fresh white cheese', 'იმერული ყველი', '60 g', '60 გ', 60),
  f('sulguni', 'dairy', '🧀', 'Mozzarella-style cheese', 'სულგუნი', '45 g', '45 გ', 45),
  f('feta', 'dairy', '🧀', 'Feta cheese', 'ბრინზა', '60 g', '60 გ', 60),
  f('hardcheese', 'dairy', '🧀', 'Hard cheese', 'მყარი ყველი', '40 g', '40 გ', 40),

  // oils & fats: 1 portion = 1 teaspoon of oil
  f('sunflower', 'fats', '🌻', 'Sunflower oil', 'მზესუმზირის ზეთი', '1 teaspoon', '1 ჩაის კოვზი', 5, 'ml'),
  f('olive', 'fats', '🫒', 'Olive oil', 'ზეითუნის ზეთი', '1 teaspoon', '1 ჩაის კოვზი', 5, 'ml'),
  f('flaxoil', 'fats', undefined, 'Flaxseed oil', 'სელის ზეთი', '1 teaspoon', '1 ჩაის კოვზი', 5, 'ml'),
  f('butter', 'fats', '🧈', 'Butter', 'კარაქი', '1 teaspoon', '1 ჩაის კოვზი', 5),
  f('avocado', 'fats', '🥑', 'Avocado', 'ავოკადო', '2 tablespoons', '2 სუფრის კოვზი', 30),
  f('olives', 'fats', '🫒', 'Olives', 'ზეთისხილი', '8 olives', '8 ზეთისხილი', 30),
  f('tahini', 'fats', undefined, 'Tahini', 'თახინი', '1 teaspoon', '1 ჩაის კოვზი', 5),
];

const FOOD_BY_ID = Object.fromEntries(FOODS.map((food) => [food.id, food]));

const MEAL_NAMES = {
  breakfast: { en: 'Breakfast', ka: 'საუზმე' },
  lunch: { en: 'Lunch', ka: 'სადილი' },
  dinner: { en: 'Dinner', ka: 'ვახშამი' },
  snack: { en: 'Snack', ka: 'წახემსება' },
};

const MEAL_EMOJI = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snack: '🍪',
};

const MEAL_IDEAS = [
  { id: 'matsoni-bowl', meal: 'breakfast', name: { en: 'Yogurt bowl', ka: 'მაწვნის ჯამი' }, foods: ['matsoni', 'blueberries', 'oats', 'walnuts'] },
  { id: 'georgian-breakfast', meal: 'breakfast', name: { en: 'Georgian breakfast', ka: 'ქართული საუზმე' }, foods: ['shoti', 'imeruli', 'tomato', 'cucumber'] },
  { id: 'oats-apple', meal: 'breakfast', name: { en: 'Oatmeal with apple', ka: 'შვრიის ფაფა ვაშლით' }, foods: ['oats', 'oats', 'apple', 'almonds', 'milk'] },
  { id: 'eggs-veg', meal: 'breakfast', name: { en: 'Eggs & veggies', ka: 'კვერცხი ბოსტნეულით' }, foods: ['egg', 'egg', 'wholebread', 'pepper', 'tomato', 'olive'] },

  { id: 'lobio-mchadi', meal: 'lunch', name: { en: 'Beans with cornbread', ka: 'ლობიო მჭადით' }, foods: ['lobio', 'lobio', 'mchadi', 'pkhali', 'cabbage'] },
  { id: 'chicken-buckwheat', meal: 'lunch', name: { en: 'Chicken & buckwheat', ka: 'ქათამი წიწიბურით' }, foods: ['chicken', 'chicken', 'chicken', 'buckwheat', 'buckwheat', 'cucumber', 'tomato', 'olive'] },
  { id: 'lentil-soup', meal: 'lunch', name: { en: 'Lentil soup', ka: 'ოსპის წვნიანი' }, foods: ['lentils', 'lentils', 'carrot', 'onion', 'wholebread', 'olive'] },
  { id: 'quinoa-salad', meal: 'lunch', name: { en: 'Quinoa & chickpea salad', ka: 'კინოა მუხუდოთი' }, foods: ['quinoa', 'quinoa', 'chickpeas', 'chickpeas', 'cucumber', 'pepper', 'olive'] },

  { id: 'trout-salad', meal: 'dinner', name: { en: 'Baked trout & salad', ka: 'გამომცხვარი კალმახი სალათით' }, foods: ['trout', 'trout', 'trout', 'potato', 'lettuce', 'tomato', 'olive'] },
  { id: 'badrijani', meal: 'dinner', name: { en: 'Eggplant with walnuts', ka: 'ბადრიჯანი ნიგვზით' }, foods: ['eggplant', 'eggplant', 'walnuts', 'walnuts', 'pomegranate', 'wholebread'] },
  { id: 'veggie-pasta', meal: 'dinner', name: { en: 'Pasta with vegetables', ka: 'მაკარონი ბოსტნეულით' }, foods: ['pasta', 'pasta', 'zucchini', 'pepper', 'tomato', 'sulguni', 'olive'] },
  { id: 'salmon-rice', meal: 'dinner', name: { en: 'Salmon, rice & broccoli', ka: 'ორაგული ბრინჯით და ბროკოლით' }, foods: ['salmon', 'salmon', 'salmon', 'brownrice', 'broccoli', 'broccoli'] },

  { id: 'fruit-nuts', meal: 'snack', name: { en: 'Fruit & nuts', ka: 'ხილი და თხილი' }, foods: ['apple', 'hazelnuts'] },
  { id: 'kefir-banana', meal: 'snack', name: { en: 'Kefir & banana', ka: 'კეფირი და ბანანი' }, foods: ['kefir', 'banana'] },
  { id: 'hummus', meal: 'snack', name: { en: 'Hummus & veggies', ka: 'ჰუმუსი ბოსტნეულით' }, foods: ['chickpeas', 'tahini', 'carrot', 'cucumber'] },
  { id: 'yogurt-berries', meal: 'snack', name: { en: 'Yogurt & strawberries', ka: 'იოგურტი მარწყვით' }, foods: ['yogurt', 'strawberries'] },
];

const PATTERNS = {
  1200: [1.5, 1, 4, 3, 2.5, 17],
  1400: [1.5, 1.5, 5, 4, 2.5, 17],
  1600: [2, 1.5, 5, 5, 3, 22],
  1800: [2.5, 1.5, 6, 5, 3, 24],
  2000: [2.5, 2, 6, 5.5, 3, 27],
  2200: [3, 2, 7, 6, 3, 29],
  2400: [3, 2, 8, 6.5, 3, 31],
  2600: [3.5, 2, 9, 6.5, 3, 34],
  2800: [3.5, 2.5, 10, 7, 3, 36],
  3000: [4, 2.5, 10, 7, 3, 44],
  3200: [4, 2.5, 10, 7, 3, 51],
};

const PATTERN_LEVELS = Object.keys(PATTERNS).map(Number);

const DAY_NAMES = [
  { en: 'Mon', ka: 'ორშ' },
  { en: 'Tue', ka: 'სამ' },
  { en: 'Wed', ka: 'ოთხ' },
  { en: 'Thu', ka: 'ხუთ' },
  { en: 'Fri', ka: 'პარ' },
  { en: 'Sat', ka: 'შაბ' },
  { en: 'Sun', ka: 'კვ' },
];

module.exports = {
  GROUP_IDS,
  MEALS,
  FOOD_GROUPS,
  FOODS,
  FOOD_BY_ID,
  MEAL_NAMES,
  MEAL_EMOJI,
  MEAL_IDEAS,
  PATTERNS,
  PATTERN_LEVELS,
  DAY_NAMES,
};
