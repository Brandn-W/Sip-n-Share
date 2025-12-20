import type { PostData } from "@/types/social-feed";

export const mockFeedDb: PostData[] = [
  {
    id: "1",
    username: "MixMasterMike",
    title: [
      { language: "en", text: "Classic Mojito Recipe" },
      { language: "es", text: "Receta de Mojito Clásico" },
    ],
    texts: [
      {
        language: "en",
        text: "Perfect refreshing cocktail for summer evenings! This classic mojito is my go-to drink. Fresh mint and lime make all the difference. 🍹 #cocktails #mojito #summerdrinks",
      },
      {
        language: "es",
        text: "¡Cóctel refrescante perfecto para las tardes de verano! Este mojito clásico es mi bebida favorita. La menta fresca y la lima marcan la diferencia. 🍹 #cocteles #mojito #bebidasdeverano",
      },
    ],
    prepTime: 5,
    ingredients: [
      {
        name: [
          { language: "en", text: "White rum" },
          { language: "es", text: "Ron blanco" },
        ],
        amount: "2",
        unit: "oz",
      },
      {
        name: [
          { language: "en", text: "Fresh mint leaves" },
          { language: "es", text: "Hojas de menta fresca" },
        ],
        amount: "10",
        unit: "leaves",
      },
      {
        name: [
          { language: "en", text: "Lime juice" },
          { language: "es", text: "Jugo de lima" },
        ],
        amount: "1",
        unit: "oz",
      },
      {
        name: [
          { language: "en", text: "Simple syrup" },
          { language: "es", text: "Jarabe simple" },
        ],
        amount: "0.75",
        unit: "oz",
      },
      {
        name: [
          { language: "en", text: "Club soda" },
          { language: "es", text: "Agua con gas" },
        ],
        amount: "3",
        unit: "oz",
      },
    ],
    instructions: [
      [
        { language: "en", text: "Muddle mint leaves and lime juice in a glass" },
        { language: "es", text: "Machaca las hojas de menta y el jugo de lima en un vaso" },
      ],
      [
        { language: "en", text: "Add rum and simple syrup, stir gently" },
        { language: "es", text: "Añade el ron y el jarabe simple, revuelve suavemente" },
      ],
      [
        { language: "en", text: "Fill glass with ice and top with club soda" },
        { language: "es", text: "Llena el vaso con hielo y completa con agua con gas" },
      ],
      [
        { language: "en", text: "Garnish with mint sprig and lime wedge" },
        { language: "es", text: "Decora con una ramita de menta y una rodaja de lima" },
      ],
    ],
    imageUrls: [],
    createdAt: "12/19/2025, 18:30:00",
    likesCount: 89,
    commentsCount: 12,
  },
  {
    id: "2",
    username: "CoffeeLoverEmma",
    title: [
      { language: "en", text: "Iced Caramel Macchiato" },
      { language: "es", text: "Macchiato de Caramelo Helado" },
    ],
    texts: [
      {
        language: "en",
        text: "My favorite coffee shop drink, now made at home! The perfect balance of espresso, vanilla, and caramel. So much better than store-bought! ☕ #coffee #icedcoffee #homemade",
      },
      {
        language: "es",
        text: "¡Mi bebida favorita de cafetería, ahora hecha en casa! El equilibrio perfecto entre espresso, vainilla y caramelo. ¡Mucho mejor que la comprada! ☕ #cafe #cafehelado #casero",
      },
    ],
    prepTime: 3,
    ingredients: [
      {
        name: [
          { language: "en", text: "Espresso" },
          { language: "es", text: "Espresso" },
        ],
        amount: "2",
        unit: "shots",
      },
      {
        name: [
          { language: "en", text: "Vanilla syrup" },
          { language: "es", text: "Jarabe de vainilla" },
        ],
        amount: "1",
        unit: "tbsp",
      },
      {
        name: [
          { language: "en", text: "Milk" },
          { language: "es", text: "Leche" },
        ],
        amount: "1",
        unit: "cup",
      },
      {
        name: [
          { language: "en", text: "Caramel sauce" },
          { language: "es", text: "Salsa de caramelo" },
        ],
        amount: "2",
        unit: "tbsp",
      },
      {
        name: [
          { language: "en", text: "Ice" },
          { language: "es", text: "Hielo" },
        ],
        amount: "1",
        unit: "cup",
      },
    ],
    instructions: [
      [
        { language: "en", text: "Fill glass with ice and add vanilla syrup" },
        { language: "es", text: "Llena el vaso con hielo y añade el jarabe de vainilla" },
      ],
      [
        { language: "en", text: "Pour cold milk over ice" },
        { language: "es", text: "Vierte la leche fría sobre el hielo" },
      ],
      [
        { language: "en", text: "Slowly pour espresso shots over the milk" },
        { language: "es", text: "Vierte lentamente los shots de espresso sobre la leche" },
      ],
      [
        { language: "en", text: "Drizzle caramel sauce on top" },
        { language: "es", text: "Rocía la salsa de caramelo por encima" },
      ],
    ],
    imageUrls: [],
    createdAt: "12/19/2025, 16:15:00",
    likesCount: 124,
    commentsCount: 8,
  },
  {
    id: "3",
    username: "SmoothieQueen",
    title: [
      { language: "en", text: "Tropical Mango Smoothie" },
      { language: "es", text: "Batido Tropical de Mango" },
    ],
    texts: [
      {
        language: "en",
        text: "Start your day right with this energizing tropical smoothie! Packed with vitamins and natural sweetness. Perfect for breakfast or a midday boost! 🥭 #smoothie #healthy #tropical",
      },
      {
        language: "es",
        text: "¡Comienza tu día bien con este batido tropical energizante! Lleno de vitaminas y dulzura natural. ¡Perfecto para el desayuno o un impulso a media mañana! 🥭 #batido #saludable #tropical",
      },
    ],
    prepTime: 5,
    ingredients: [
      {
        name: [
          { language: "en", text: "Mango" },
          { language: "es", text: "Mango" },
        ],
        amount: "1",
        unit: "cup",
      },
      {
        name: [
          { language: "en", text: "Pineapple chunks" },
          { language: "es", text: "Trozos de piña" },
        ],
        amount: "0.5",
        unit: "cup",
      },
      {
        name: [
          { language: "en", text: "Banana" },
          { language: "es", text: "Plátano" },
        ],
        amount: "1",
        unit: "medium",
      },
      {
        name: [
          { language: "en", text: "Coconut milk" },
          { language: "es", text: "Leche de coco" },
        ],
        amount: "0.5",
        unit: "cup",
      },
      {
        name: [
          { language: "en", text: "Greek yogurt" },
          { language: "es", text: "Yogur griego" },
        ],
        amount: "0.25",
        unit: "cup",
      },
      {
        name: [
          { language: "en", text: "Honey" },
          { language: "es", text: "Miel" },
        ],
        amount: "1",
        unit: "tbsp",
      },
    ],
    instructions: [
      [
        { language: "en", text: "Peel and chop mango, pineapple, and banana" },
        { language: "es", text: "Pela y corta el mango, la piña y el plátano" },
      ],
      [
        { language: "en", text: "Add all ingredients to blender" },
        { language: "es", text: "Añade todos los ingredientes a la licuadora" },
      ],
      [
        { language: "en", text: "Blend until smooth and creamy" },
        { language: "es", text: "Licúa hasta que quede suave y cremoso" },
      ],
      [
        { language: "en", text: "Pour into glass and enjoy immediately" },
        { language: "es", text: "Vierte en un vaso y disfruta inmediatamente" },
      ],
    ],
    imageUrls: [],
    createdAt: "12/19/2025, 08:00:00",
    likesCount: 67,
    commentsCount: 5,
  },
  {
    id: "4",
    username: "CocktailExpert",
    title: [
      { language: "en", text: "Old Fashioned Whiskey Cocktail" },
      { language: "es", text: "Cóctel Old Fashioned de Whisky" },
    ],
    texts: [
      {
        language: "en",
        text: "The king of cocktails! A timeless classic that never goes out of style. Perfect for sipping slowly and savoring every drop. 🥃 #whiskey #oldfashioned #classiccocktail",
      },
      {
        language: "es",
        text: "¡El rey de los cócteles! Un clásico atemporal que nunca pasa de moda. Perfecto para beber lentamente y saborear cada gota. 🥃 #whisky #oldfashioned #coctelclasico",
      },
    ],
    prepTime: 3,
    ingredients: [
      {
        name: [
          { language: "en", text: "Bourbon whiskey" },
          { language: "es", text: "Whisky bourbon" },
        ],
        amount: "2",
        unit: "oz",
      },
      {
        name: [
          { language: "en", text: "Sugar cube" },
          { language: "es", text: "Terroncito de azúcar" },
        ],
        amount: "1",
        unit: "cube",
      },
      {
        name: [
          { language: "en", text: "Angostura bitters" },
          { language: "es", text: "Bitters de Angostura" },
        ],
        amount: "2",
        unit: "dashes",
      },
      {
        name: [
          { language: "en", text: "Orange peel" },
          { language: "es", text: "Cáscara de naranja" },
        ],
        amount: "1",
        unit: "strip",
      },
    ],
    instructions: [
      [
        { language: "en", text: "Place sugar cube in glass and add bitters" },
        { language: "es", text: "Coloca el terroncito de azúcar en el vaso y añade los bitters" },
      ],
      [
        { language: "en", text: "Muddle until sugar is dissolved" },
        { language: "es", text: "Machaca hasta que el azúcar se disuelva" },
      ],
      [
        { language: "en", text: "Add whiskey and ice, stir for 30 seconds" },
        { language: "es", text: "Añade el whisky y hielo, revuelve durante 30 segundos" },
      ],
      [
        { language: "en", text: "Express orange peel over drink and use as garnish" },
        {
          language: "es",
          text: "Exprima la cáscara de naranja sobre la bebida y úsala como decoración",
        },
      ],
    ],
    imageUrls: [],
    createdAt: "12/18/2025, 20:00:00",
    likesCount: 145,
    commentsCount: 15,
  },
  {
    id: "5",
    username: "TeaTimeSarah",
    title: [
      { language: "en", text: "Matcha Green Tea Latte" },
      { language: "es", text: "Latte de Té Verde Matcha" },
    ],
    texts: [
      {
        language: "en",
        text: "My morning ritual! This matcha latte gives me the perfect energy boost without the jitters. So creamy and delicious! 🍵 #matcha #greentea #latte #healthy",
      },
      {
        language: "es",
        text: "¡Mi ritual matutino! Este latte de matcha me da el impulso de energía perfecto sin nerviosismo. ¡Tan cremoso y delicioso! 🍵 #matcha #teverde #latte #saludable",
      },
    ],
    prepTime: 4,
    ingredients: [
      {
        name: [
          { language: "en", text: "Matcha powder" },
          { language: "es", text: "Polvo de matcha" },
        ],
        amount: "1",
        unit: "tsp",
      },
      {
        name: [
          { language: "en", text: "Hot water" },
          { language: "es", text: "Agua caliente" },
        ],
        amount: "2",
        unit: "tbsp",
      },
      {
        name: [
          { language: "en", text: "Milk" },
          { language: "es", text: "Leche" },
        ],
        amount: "1",
        unit: "cup",
      },
      {
        name: [
          { language: "en", text: "Honey or maple syrup" },
          { language: "es", text: "Miel o jarabe de arce" },
        ],
        amount: "1",
        unit: "tsp",
      },
    ],
    instructions: [
      [
        { language: "en", text: "Sift matcha powder into a bowl" },
        { language: "es", text: "Cierne el polvo de matcha en un bol" },
      ],
      [
        { language: "en", text: "Add hot water and whisk until frothy" },
        { language: "es", text: "Añade agua caliente y bate hasta que esté espumoso" },
      ],
      [
        { language: "en", text: "Heat and froth milk using a steamer or frother" },
        { language: "es", text: "Calienta y espuma la leche usando un vaporizador o espumador" },
      ],
      [
        { language: "en", text: "Pour matcha into cup, add frothed milk and sweetener" },
        {
          language: "es",
          text: "Vierte el matcha en la taza, añade la leche espumada y el endulzante",
        },
      ],
    ],
    imageUrls: [],
    createdAt: "12/18/2025, 07:30:00",
    likesCount: 203,
    commentsCount: 18,
  },
  {
    id: "6",
    username: "BaristaPro",
    title: [
      { language: "en", text: "Espresso Martini" },
      { language: "es", text: "Martini de Espresso" },
    ],
    texts: [
      {
        language: "en",
        text: "Coffee and cocktails combined! The perfect after-dinner drink. Rich espresso flavor with a smooth vodka kick. You'll love this one! ☕🍸 #espressomartini #cocktail #coffee",
      },
      {
        language: "es",
        text: "¡Café y cócteles combinados! La bebida perfecta después de la cena. Sabor rico de espresso con un toque suave de vodka. ¡Te encantará esta! ☕🍸 #espressomartini #coctel #cafe",
      },
    ],
    prepTime: 4,
    ingredients: [
      {
        name: [
          { language: "en", text: "Vodka" },
          { language: "es", text: "Vodka" },
        ],
        amount: "1.5",
        unit: "oz",
      },
      {
        name: [
          { language: "en", text: "Espresso" },
          { language: "es", text: "Espresso" },
        ],
        amount: "1",
        unit: "shot",
      },
      {
        name: [
          { language: "en", text: "Coffee liqueur" },
          { language: "es", text: "Licor de café" },
        ],
        amount: "0.5",
        unit: "oz",
      },
      {
        name: [
          { language: "en", text: "Simple syrup" },
          { language: "es", text: "Jarabe simple" },
        ],
        amount: "0.25",
        unit: "oz",
      },
    ],
    instructions: [
      [
        { language: "en", text: "Brew a fresh shot of espresso and let cool slightly" },
        { language: "es", text: "Prepara un shot fresco de espresso y déjalo enfriar ligeramente" },
      ],
      [
        { language: "en", text: "Combine vodka, coffee liqueur, espresso, and syrup in shaker" },
        { language: "es", text: "Combina vodka, licor de café, espresso y jarabe en la coctelera" },
      ],
      [
        { language: "en", text: "Add ice and shake vigorously for 15 seconds" },
        { language: "es", text: "Añade hielo y agita vigorosamente durante 15 segundos" },
      ],
      [
        { language: "en", text: "Strain into chilled martini glass and garnish with coffee beans" },
        { language: "es", text: "Cuela en una copa de martini fría y decora con granos de café" },
      ],
    ],
    imageUrls: [],
    createdAt: "12/17/2025, 21:45:00",
    likesCount: 178,
    commentsCount: 22,
  },
];
