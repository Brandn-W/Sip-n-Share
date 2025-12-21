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
    comments: [
      {
        id: "c1-1",
        postId: "1",
        username: "CocktailLover",
        text: [
          {
            language: "en",
            text: "This looks amazing! I've been looking for a good mojito recipe. How important is the muddling step?",
          },
          {
            language: "es",
            text: "¡Esto se ve increíble! He estado buscando una buena receta de mojito. ¿Qué tan importante es el paso de machacar?",
          },
        ],
        likesCount: 15,
        repliesCount: 2,
        createdAt: "2025-12-19T18:45:00Z",
      },
      {
        id: "c1-2",
        postId: "1",
        username: "MixMasterMike",
        text: [
          {
            language: "en",
            text: "The muddling is crucial! It releases the mint oils and makes all the difference in flavor.",
          },
          {
            language: "es",
            text: "¡El machacado es crucial! Libera los aceites de menta y marca toda la diferencia en el sabor.",
          },
        ],
        likesCount: 8,
        repliesCount: 1,
        parentCommentId: "c1-1",
        createdAt: "2025-12-19T18:47:00Z",
      },
      {
        id: "c1-3",
        postId: "1",
        username: "CocktailLover",
        text: [
          { language: "en", text: "Thanks for the tip! I'll make sure to muddle properly." },
          {
            language: "es",
            text: "¡Gracias por el consejo! Me aseguraré de machacar correctamente.",
          },
        ],
        likesCount: 3,
        repliesCount: 0,
        parentCommentId: "c1-1",
        createdAt: "2025-12-19T18:50:00Z",
      },
      {
        id: "c1-4",
        postId: "1",
        username: "SummerDrinks",
        text: [
          {
            language: "en",
            text: "Perfect for summer! I made this last weekend and it was a hit at my party 🍹",
          },
          {
            language: "es",
            text: "¡Perfecto para el verano! Hice esto el fin de semana pasado y fue un éxito en mi fiesta 🍹",
          },
        ],
        likesCount: 22,
        repliesCount: 1,
        createdAt: "2025-12-19T19:00:00Z",
      },
      {
        id: "c1-5",
        postId: "1",
        username: "MixMasterMike",
        text: [
          { language: "en", text: "So glad you enjoyed it! Did you try any variations?" },
          { language: "es", text: "¡Me alegra que te haya gustado! ¿Probaste alguna variación?" },
        ],
        likesCount: 5,
        repliesCount: 0,
        parentCommentId: "c1-4",
        createdAt: "2025-12-19T19:05:00Z",
      },
      {
        id: "c1-6",
        postId: "1",
        username: "BartenderPro",
        text: [
          {
            language: "en",
            text: "Great recipe! I'd suggest using crushed ice instead of cubes for better dilution.",
          },
          {
            language: "es",
            text: "¡Gran receta! Sugeriría usar hielo picado en lugar de cubos para una mejor dilución.",
          },
        ],
        likesCount: 12,
        repliesCount: 0,
        createdAt: "2025-12-19T19:15:00Z",
      },
      {
        id: "c1-7",
        postId: "1",
        username: "BartenderPro",
        text: [
          {
            language: "en",
            text: "I've been using crushed ice for years - it's the best way to dilute the drink.",
          },
        ],
        likesCount: 3,
        repliesCount: 0,
        parentCommentId: "c1-6",
        createdAt: "2025-12-19T19:18:00Z",
      },
      {
        id: "c1-8",
        postId: "1",
        username: "BartenderPro",
        text: [
          {
            language: "en",
            text: "I've been using crushed ice for years - it's the best way to dilute the drink.",
          },
        ],
        likesCount: 3,
        repliesCount: 0,
        parentCommentId: "c1-7",
        createdAt: "2025-12-19T19:20:00Z",
      },
      {
        id: "c1-10",
        postId: "1",
        username: "BartenderPro",
        text: [
          {
            language: "en",
            text: "I've been using asdfqwerqwerqwer2341234 ice for years - it's the best way to dilute the drink.",
          },
        ],
        likesCount: 3,
        repliesCount: 0,
        parentCommentId: "c1-9",
        createdAt: "2025-12-19T19:24:00Z",
      },
      {
        id: "c1-9",
        postId: "1",
        username: "BartenderPro",
        text: [
          {
            language: "en",
            text: "I've been using sasdfkjasdf ice for years - it's the best way to dilute the drink.",
          },
        ],
        likesCount: 3,
        repliesCount: 0,
        parentCommentId: "c1-8",
        createdAt: "2025-12-19T19:22:00Z",
      },
    ],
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
    comments: [
      {
        id: "c2-1",
        postId: "2",
        username: "CoffeeAddict",
        text: [
          {
            language: "en",
            text: "I've been trying to recreate this at home! What brand of vanilla syrup do you recommend?",
          },
          {
            language: "es",
            text: "¡He estado tratando de recrear esto en casa! ¿Qué marca de jarabe de vainilla recomiendas?",
          },
        ],
        likesCount: 18,
        repliesCount: 2,
        createdAt: "2025-12-19T16:30:00Z",
      },
      {
        id: "c2-2",
        postId: "2",
        username: "CoffeeLoverEmma",
        text: [
          {
            language: "en",
            text: "I use Torani vanilla syrup - it's the closest to coffee shop quality! You can find it at most grocery stores.",
          },
          {
            language: "es",
            text: "Uso jarabe de vainilla Torani: ¡es lo más cercano a la calidad de cafetería! Puedes encontrarlo en la mayoría de las tiendas de comestibles.",
          },
        ],
        likesCount: 14,
        repliesCount: 1,
        parentCommentId: "c2-1",
        createdAt: "2025-12-19T16:32:00Z",
      },
      {
        id: "c2-3",
        postId: "2",
        username: "CoffeeAddict",
        text: [
          { language: "en", text: "Perfect! I'll pick some up today. Thanks!" },
          { language: "es", text: "¡Perfecto! Lo compraré hoy. ¡Gracias!" },
        ],
        likesCount: 2,
        repliesCount: 0,
        parentCommentId: "c2-1",
        createdAt: "2025-12-19T16:35:00Z",
      },
      {
        id: "c2-4",
        postId: "2",
        username: "HomeBarista",
        text: [
          {
            language: "en",
            text: "This is my go-to morning drink! So much cheaper than buying it every day.",
          },
          {
            language: "es",
            text: "¡Esta es mi bebida matutina favorita! Mucho más barato que comprarla todos los días.",
          },
        ],
        likesCount: 25,
        repliesCount: 0,
        createdAt: "2025-12-19T16:45:00Z",
      },
      {
        id: "c2-5",
        postId: "2",
        username: "LatteLover",
        text: [
          {
            language: "en",
            text: "Do you use regular milk or a plant-based alternative? I'm lactose intolerant.",
          },
          {
            language: "es",
            text: "¿Usas leche regular o una alternativa vegetal? Soy intolerante a la lactosa.",
          },
        ],
        likesCount: 9,
        repliesCount: 1,
        createdAt: "2025-12-19T17:00:00Z",
      },
      {
        id: "c2-6",
        postId: "2",
        username: "CoffeeLoverEmma",
        text: [
          {
            language: "en",
            text: "Oat milk works perfectly! It froths really well and adds a nice creamy texture.",
          },
          {
            language: "es",
            text: "¡La leche de avena funciona perfectamente! Se espuma muy bien y añade una textura cremosa agradable.",
          },
        ],
        likesCount: 11,
        repliesCount: 0,
        parentCommentId: "c2-5",
        createdAt: "2025-12-19T17:02:00Z",
      },
      {
        id: "c2-7",
        postId: "2",
        username: "CoffeeLoverEmma",
        text: [
          {
            language: "en",
            text: "I've been using Silk almond milk - it's lactose-free and tastes great!",
          },
        ],
        likesCount: 3,
        repliesCount: 0,
        parentCommentId: "c2-6",
        createdAt: "2025-12-19T17:05:00Z",
      },
    ],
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
    comments: [
      {
        id: "c4-1",
        postId: "4",
        username: "WhiskeyEnthusiast",
        text: [
          {
            language: "en",
            text: "Classic! What's your preferred bourbon for this? I've been using Maker's Mark.",
          },
          {
            language: "es",
            text: "¡Clásico! ¿Cuál es tu bourbon preferido para esto? He estado usando Maker's Mark.",
          },
        ],
        likesCount: 28,
        repliesCount: 2,
        createdAt: "2025-12-18T20:15:00Z",
      },
      {
        id: "c4-2",
        postId: "4",
        username: "CocktailExpert",
        text: [
          {
            language: "en",
            text: "Maker's Mark is excellent! I also love Woodford Reserve for a slightly richer flavor. Both work beautifully.",
          },
          {
            language: "es",
            text: "¡Maker's Mark es excelente! También me encanta Woodford Reserve para un sabor ligeramente más rico. Ambos funcionan perfectamente.",
          },
        ],
        likesCount: 19,
        repliesCount: 1,
        parentCommentId: "c4-1",
        createdAt: "2025-12-18T20:18:00Z",
      },
      {
        id: "c4-3",
        postId: "4",
        username: "WhiskeyEnthusiast",
        text: [
          {
            language: "en",
            text: "I'll have to try Woodford Reserve next time! Thanks for the recommendation.",
          },
          {
            language: "es",
            text: "¡Tendré que probar Woodford Reserve la próxima vez! Gracias por la recomendación.",
          },
        ],
        likesCount: 6,
        repliesCount: 0,
        parentCommentId: "c4-1",
        createdAt: "2025-12-18T20:20:00Z",
      },
      {
        id: "c4-4",
        postId: "4",
        username: "BarTender",
        text: [
          {
            language: "en",
            text: "The orange peel garnish is key! Make sure to express the oils over the drink before dropping it in.",
          },
          {
            language: "es",
            text: "¡La decoración de cáscara de naranja es clave! Asegúrate de exprimir los aceites sobre la bebida antes de soltarla.",
          },
        ],
        likesCount: 15,
        repliesCount: 1,
        createdAt: "2025-12-18T20:30:00Z",
      },
      {
        id: "c4-5",
        postId: "4",
        username: "CocktailExpert",
        text: [
          {
            language: "en",
            text: "Absolutely! That citrus oil adds such a nice aromatic touch. Great tip!",
          },
          {
            language: "es",
            text: "¡Absolutamente! Ese aceite cítrico añade un toque aromático tan agradable. ¡Gran consejo!",
          },
        ],
        likesCount: 8,
        repliesCount: 0,
        parentCommentId: "c4-4",
        createdAt: "2025-12-18T20:32:00Z",
      },
      {
        id: "c4-6",
        postId: "4",
        username: "ClassicCocktails",
        text: [
          {
            language: "en",
            text: "This is the gold standard of cocktails. Timeless and perfect every time.",
          },
          {
            language: "es",
            text: "Este es el estándar de oro de los cócteles. Atemporal y perfecto cada vez.",
          },
        ],
        likesCount: 31,
        repliesCount: 0,
        createdAt: "2025-12-18T21:00:00Z",
      },
      {
        id: "c4-7",
        postId: "4",
        username: "MixologyStudent",
        text: [
          {
            language: "en",
            text: "Question: Can I use simple syrup instead of a sugar cube? I don't always have cubes on hand.",
          },
          {
            language: "es",
            text: "Pregunta: ¿Puedo usar jarabe simple en lugar de un terroncito de azúcar? No siempre tengo cubos a mano.",
          },
        ],
        likesCount: 12,
        repliesCount: 2,
        createdAt: "2025-12-18T21:15:00Z",
      },
      {
        id: "c4-8",
        postId: "4",
        username: "CocktailExpert",
        text: [
          {
            language: "en",
            text: "Yes, absolutely! Use about 1/4 oz of simple syrup. The sugar cube is traditional, but syrup works great and dissolves easier.",
          },
          {
            language: "es",
            text: "¡Sí, absolutamente! Usa aproximadamente 1/4 oz de jarabe simple. El terroncito de azúcar es tradicional, pero el jarabe funciona muy bien y se disuelve más fácilmente.",
          },
        ],
        likesCount: 16,
        repliesCount: 0,
        parentCommentId: "c4-7",
        createdAt: "2025-12-18T21:17:00Z",
      },
      {
        id: "c4-9",
        postId: "4",
        username: "MixologyStudent",
        text: [
          { language: "en", text: "Perfect! That's much more convenient. Thanks!" },
          { language: "es", text: "¡Perfecto! Eso es mucho más conveniente. ¡Gracias!" },
        ],
        likesCount: 4,
        repliesCount: 0,
        parentCommentId: "c4-7",
        createdAt: "2025-12-18T21:20:00Z",
      },
    ],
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
