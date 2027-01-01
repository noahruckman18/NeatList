export const THEME_PRESETS = [
  {
    id: 'mint-lemon',
    name: 'Fresh Mint & Lemon',
    bg: '#F7FBF8',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    accent: '#4F9E84',
    accentText: '#FFFFFF',
    light: true,
  },
  {
    id: 'sage-linen',
    name: 'Sage & Linen',
    bg: '#FAF8F5',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    accent: '#5F7A61',
    accentText: '#FFFFFF',
    light: true,
  },
  {
    id: 'soft-lavender',
    name: 'Soft Lavender & Lilac',
    bg: '#F9F7FC',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    accent: '#8B72BE',
    accentText: '#FFFFFF',
    light: true,
  },
  {
    id: 'vintage-bistro',
    name: 'Vintage Bistro',
    bg: '#FBF7F0',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    accent: '#6F7D56',
    accentText: '#FFFFFF',
    light: true,
  },
  {
    id: 'scandinavian-cream',
    name: 'Scandinavian Cream',
    bg: '#F9F6F2',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    accent: '#B07D62',
    accentText: '#FFFFFF',
    light: true,
  },
  {
    id: 'midnight-mint',
    name: 'Midnight Mint (Dark)',
    bg: '#0E1714',
    surface: '#16241F',
    card: '#1D2F29',
    accent: '#58B696',
    accentText: '#071410',
    light: false,
  },
  {
    id: 'charcoal-sage',
    name: 'Charcoal Sage (Dark)',
    bg: '#121212',
    surface: '#1B1B1B',
    card: '#242424',
    accent: '#8FA891',
    accentText: '#111512',
    light: false,
  },,
  {
    id: 'espresso-oat',
    name: 'Espresso & Oat (Dark)',
    bg: '#1A1512',
    surface: '#261F1A',
    card: '#302721',
    accent: '#D4A373',
    accentText: '#1A1512',
    light: false,
  },
  {
    id: 'obsidian-rose',
    name: 'Obsidian & Rose (Dark)',
    bg: '#121214',
    surface: '#1C1C20',
    card: '#242429',
    accent: '#E091A3',
    accentText: '#121214',
    light: false,
  },
  {
    id: 'slate-honey',
    name: 'Slate & Honey (Dark)',
    bg: '#14181F',
    surface: '#1E242E',
    card: '#272F3C',
    accent: '#EAB308',
    accentText: '#14181F',
    light: false,
  },
  {
    id: 'plum-cream',
    name: 'Plum & Cream (Dark)',
    bg: '#17131D',
    surface: '#221C2B',
    card: '#2B2436',
    accent: '#C4A1E6',
    accentText: '#17131D',
    light: false,
  },
];

export const INITIAL_HOUSEHOLD = [
  {
    id: 'm1',
    name: 'Adult 1',
    role: 'Adult',
    allergies: [],
    dislikes: ['Mushrooms'],
    favorites: ['Tacos', 'Grilled Chicken'],
    spiceTolerance: 'Medium',
  },
  {
    id: 'm2',
    name: 'Adult 2',
    role: 'Adult',
    allergies: ['Shellfish'],
    dislikes: ['Cilantro'],
    favorites: ['Pasta', 'Sheet-Pan Meals'],
    spiceTolerance: 'Mild',
  },
  {
    id: 'm3',
    name: 'Kid 1',
    role: 'Kid',
    allergies: ['Peanuts'],
    dislikes: ['Spicy food', 'Bell peppers'],
    favorites: ['Mac & Cheese', 'Tacos'],
    spiceTolerance: 'None',
  },
  {
    id: 'm4',
    name: 'Kid 2',
    role: 'Kid',
    allergies: [],
    dislikes: ['Onions'],
    favorites: ['Chicken Strips', 'Apple Slices'],
    spiceTolerance: 'None',
  },
  {
    id: 'm5',
    name: 'Kid 3',
    role: 'Kid',
    allergies: [],
    dislikes: ['Tomato chunks'],
    favorites: ['Pancakes', 'Cheese Quesadillas'],
    spiceTolerance: 'None',
  },
];

export const DEFAULT_FOLDERS = ['Favorites', 'Pinterest', 'Dessert', 'High-Protein / Low-Carb', 'Toddler-Friendly', 'Quick Weeknights', 'Budget Meals'];
export const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const MEAL_SLOTS = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert'];

export const RECIPE_POOL = [
  {
    "id": "b01",
    "title": "Sheet-Pan Pancakes & Apples",
    "mealType": "Breakfast",
    "prepMinutes": 10,
    "cookMinutes": 15,
    "servings": 4,
    "estimatedCost": 14.98,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Pancakes",
      "Kid-Friendly",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Pancake Mix",
        "qty": 1,
        "unit": "box",
        "aisle": "Pantry",
        "price": 3.5,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Gala Apples",
        "qty": 3,
        "unit": "lb",
        "aisle": "Produce",
        "price": 3.99,
        "storeBrandPrice": 3.29,
        "snapEligible": true
      },
      {
        "name": "Large Eggs",
        "qty": 12,
        "unit": "ct",
        "aisle": "Dairy",
        "price": 3.2,
        "storeBrandPrice": 2.89,
        "snapEligible": true
      },
      {
        "name": "Maple Syrup",
        "qty": 1,
        "unit": "bottle",
        "aisle": "Pantry",
        "price": 4.29,
        "storeBrandPrice": 3.19,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Preheat oven to 425\u00b0F and grease a rimmed baking sheet.",
      "Whisk pancake mix, eggs, and water per box directions until just combined.",
      "Pour batter onto the sheet pan, top with diced apples, and bake 12\u201315 minutes until golden.",
      "Slice into squares and serve warm with maple syrup."
    ],
    "macros": {
      "calories": 350,
      "protein": 24,
      "carbs": 44,
      "fat": 12
    },
    "micronutrients": {
      "fiber_g": 4.2,
      "sodium_mg": 420,
      "potassium_mg": 480,
      "calcium_mg": 180,
      "iron_mg": 2.4,
      "vitamin_c_mg": 12.0,
      "vitamin_d_mcg": 1.8
    },
    "imageUrl": "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "b02",
    "title": "Scrambled Eggs & Buttered Toast",
    "mealType": "Breakfast",
    "prepMinutes": 5,
    "cookMinutes": 8,
    "servings": 4,
    "estimatedCost": 6.59,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Quick",
      "High-Protein"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Large Eggs",
        "qty": 8,
        "unit": "ct",
        "aisle": "Dairy",
        "price": 2.4,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Whole Wheat Bread",
        "qty": 1,
        "unit": "loaf",
        "aisle": "Bakery",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Salted Butter",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Dairy",
        "price": 1.2,
        "storeBrandPrice": 0.9,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Whisk eggs with a pinch of salt and pepper in a bowl.",
      "Melt butter in a nonstick skillet over medium-low heat.",
      "Pour in eggs and gently fold until softly set, about 3\u20134 minutes.",
      "Toast bread, spread with butter, and serve alongside eggs."
    ],
    "macros": {
      "calories": 385,
      "protein": 24,
      "carbs": 44,
      "fat": 18
    },
    "micronutrients": {
      "fiber_g": 4.2,
      "sodium_mg": 420,
      "potassium_mg": 480,
      "calcium_mg": 180,
      "iron_mg": 2.4,
      "vitamin_c_mg": 12.0,
      "vitamin_d_mcg": 1.8
    },
    "imageUrl": "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "b03",
    "title": "Berry Yogurt Parfaits",
    "mealType": "Breakfast",
    "prepMinutes": 5,
    "cookMinutes": 0,
    "servings": 4,
    "estimatedCost": 12.47,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Quick",
      "No-Cook",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Vanilla Greek Yogurt",
        "qty": 32,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 4.99,
        "storeBrandPrice": 3.99,
        "snapEligible": true
      },
      {
        "name": "Strawberries",
        "qty": 1,
        "unit": "lb",
        "aisle": "Produce",
        "price": 3.49,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      },
      {
        "name": "Honey Oat Granola",
        "qty": 1,
        "unit": "bag",
        "aisle": "Pantry",
        "price": 3.99,
        "storeBrandPrice": 2.89,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Wash, hull, and slice strawberries.",
      "Spoon half the yogurt into bowls or cups.",
      "Layer strawberries and granola, then top with remaining yogurt and berries."
    ],
    "macros": {
      "calories": 310,
      "protein": 14,
      "carbs": 44,
      "fat": 12
    },
    "micronutrients": {
      "fiber_g": 4.2,
      "sodium_mg": 420,
      "potassium_mg": 480,
      "calcium_mg": 180,
      "iron_mg": 2.4,
      "vitamin_c_mg": 12.0,
      "vitamin_d_mcg": 1.8
    },
    "imageUrl": "https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "b04",
    "title": "Breakfast Sausage & Cheese Biscuits",
    "mealType": "Breakfast",
    "prepMinutes": 5,
    "cookMinutes": 15,
    "servings": 4,
    "estimatedCost": 10.77,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Refrigerated Biscuits",
        "qty": 8,
        "unit": "ct",
        "aisle": "Dairy",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Breakfast Sausage Patties",
        "qty": 12,
        "unit": "oz",
        "aisle": "Meat",
        "price": 4.49,
        "storeBrandPrice": 3.49,
        "snapEligible": true
      },
      {
        "name": "Cheddar Cheese Slices",
        "qty": 8,
        "unit": "ct",
        "aisle": "Dairy",
        "price": 3.29,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Bake biscuits according to package directions.",
      "Cook sausage patties in a skillet over medium heat until browned through.",
      "Split warm biscuits and layer with sausage and a slice of cheddar cheese."
    ],
    "macros": {
      "calories": 345,
      "protein": 14,
      "carbs": 34,
      "fat": 18
    },
    "micronutrients": {
      "fiber_g": 4.2,
      "sodium_mg": 420,
      "potassium_mg": 480,
      "calcium_mg": 180,
      "iron_mg": 2.4,
      "vitamin_c_mg": 12.0,
      "vitamin_d_mcg": 1.8
    },
    "imageUrl": "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "b05",
    "title": "Cinnamon Apple Oatmeal Bowls",
    "mealType": "Breakfast",
    "prepMinutes": 5,
    "cookMinutes": 8,
    "servings": 4,
    "estimatedCost": 3.6,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Budget",
      "Warm"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Old-Fashioned Oats",
        "qty": 2,
        "unit": "cup",
        "aisle": "Pantry",
        "price": 1.5,
        "storeBrandPrice": 1.1,
        "snapEligible": true
      },
      {
        "name": "Gala Apples",
        "qty": 2,
        "unit": "ct",
        "aisle": "Produce",
        "price": 1.6,
        "storeBrandPrice": 1.3,
        "snapEligible": true
      },
      {
        "name": "Brown Sugar",
        "qty": 3,
        "unit": "tbsp",
        "aisle": "Pantry",
        "price": 0.5,
        "storeBrandPrice": 0.35,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Bring 4 cups water to a boil, then stir in oats and reduce heat to low.",
      "Simmer 5 minutes, stirring occasionally.",
      "Dice apples and fold into oatmeal with brown sugar and cinnamon."
    ],
    "macros": {
      "calories": 310,
      "protein": 14,
      "carbs": 44,
      "fat": 12
    },
    "micronutrients": {
      "fiber_g": 4.2,
      "sodium_mg": 420,
      "potassium_mg": 480,
      "calcium_mg": 180,
      "iron_mg": 2.4,
      "vitamin_c_mg": 12.0,
      "vitamin_d_mcg": 1.8
    },
    "imageUrl": "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "b06",
    "title": "Ham & Cheese Breakfast Burritos",
    "mealType": "Breakfast",
    "prepMinutes": 8,
    "cookMinutes": 8,
    "servings": 4,
    "estimatedCost": 11.09,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "High-Protein"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Flour Tortillas",
        "qty": 4,
        "unit": "ct",
        "aisle": "Bakery",
        "price": 2.2,
        "storeBrandPrice": 1.6,
        "snapEligible": true
      },
      {
        "name": "Large Eggs",
        "qty": 8,
        "unit": "ct",
        "aisle": "Dairy",
        "price": 2.4,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Deli Ham",
        "qty": 8,
        "unit": "oz",
        "aisle": "Meat",
        "price": 3.99,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      },
      {
        "name": "Shredded Cheddar Cheese",
        "qty": 8,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 2.5,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Dice ham and warm briefly in a skillet.",
      "Pour in whisked eggs and scramble until just cooked.",
      "Divide eggs and ham among tortillas, sprinkle with cheese, and roll tightly."
    ],
    "macros": {
      "calories": 385,
      "protein": 24,
      "carbs": 44,
      "fat": 18
    },
    "micronutrients": {
      "fiber_g": 4.2,
      "sodium_mg": 420,
      "potassium_mg": 480,
      "calcium_mg": 180,
      "iron_mg": 2.4,
      "vitamin_c_mg": 12.0,
      "vitamin_d_mcg": 1.8
    },
    "imageUrl": "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "b07",
    "title": "French Toast Sticks & Syrup",
    "mealType": "Breakfast",
    "prepMinutes": 8,
    "cookMinutes": 10,
    "servings": 4,
    "estimatedCost": 5.39,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Texas Toast Bread",
        "qty": 1,
        "unit": "loaf",
        "aisle": "Bakery",
        "price": 3.29,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Large Eggs",
        "qty": 4,
        "unit": "ct",
        "aisle": "Dairy",
        "price": 1.2,
        "storeBrandPrice": 0.99,
        "snapEligible": true
      },
      {
        "name": "Whole Milk",
        "qty": 1,
        "unit": "cup",
        "aisle": "Dairy",
        "price": 0.9,
        "storeBrandPrice": 0.75,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Slice bread into thick strips.",
      "Whisk eggs, milk, and cinnamon in a shallow dish.",
      "Dip bread strips and cook on a buttered griddle 2\u20133 minutes per side until golden."
    ],
    "macros": {
      "calories": 350,
      "protein": 24,
      "carbs": 44,
      "fat": 12
    },
    "micronutrients": {
      "fiber_g": 4.2,
      "sodium_mg": 420,
      "potassium_mg": 480,
      "calcium_mg": 180,
      "iron_mg": 2.4,
      "vitamin_c_mg": 12.0,
      "vitamin_d_mcg": 1.8
    },
    "imageUrl": "https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "b08",
    "title": "Peanut Butter Banana Toast",
    "mealType": "Breakfast",
    "prepMinutes": 5,
    "cookMinutes": 2,
    "servings": 4,
    "estimatedCost": 7.48,
    "budgetFriendly": true,
    "allergens": [
      "Peanuts"
    ],
    "tags": [
      "Quick"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Whole Wheat Bread",
        "qty": 1,
        "unit": "loaf",
        "aisle": "Bakery",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Creamy Peanut Butter",
        "qty": 1,
        "unit": "jar",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Bananas",
        "qty": 1,
        "unit": "bunch",
        "aisle": "Produce",
        "price": 1.5,
        "storeBrandPrice": 1.29,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Toast bread slices until lightly crisp.",
      "Spread generously with peanut butter.",
      "Top with sliced bananas and serve immediately."
    ],
    "macros": {
      "calories": 345,
      "protein": 14,
      "carbs": 44,
      "fat": 18
    },
    "micronutrients": {
      "fiber_g": 4.2,
      "sodium_mg": 420,
      "potassium_mg": 480,
      "calcium_mg": 180,
      "iron_mg": 2.4,
      "vitamin_c_mg": 12.0,
      "vitamin_d_mcg": 1.8
    },
    "imageUrl": "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "b09",
    "title": "Bagels & Cream Cheese Platter",
    "mealType": "Breakfast",
    "prepMinutes": 5,
    "cookMinutes": 3,
    "servings": 4,
    "estimatedCost": 9.97,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Quick",
      "Kid-Friendly",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Plain Bagels",
        "qty": 6,
        "unit": "ct",
        "aisle": "Bakery",
        "price": 3.49,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Cream Cheese",
        "qty": 8,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Strawberries",
        "qty": 1,
        "unit": "lb",
        "aisle": "Produce",
        "price": 3.49,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Slice and toast bagels.",
      "Serve with cream cheese and fresh sliced strawberries on the side."
    ],
    "macros": {
      "calories": 345,
      "protein": 14,
      "carbs": 44,
      "fat": 18
    },
    "micronutrients": {
      "fiber_g": 4.2,
      "sodium_mg": 420,
      "potassium_mg": 480,
      "calcium_mg": 180,
      "iron_mg": 2.4,
      "vitamin_c_mg": 12.0,
      "vitamin_d_mcg": 1.8
    },
    "imageUrl": "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "b10",
    "title": "Potato & Egg Breakfast Skillet",
    "mealType": "Breakfast",
    "prepMinutes": 10,
    "cookMinutes": 15,
    "servings": 4,
    "estimatedCost": 8.38,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Budget"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Frozen Diced Hash Browns",
        "qty": 28,
        "unit": "oz",
        "aisle": "Frozen",
        "price": 3.49,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Large Eggs",
        "qty": 8,
        "unit": "ct",
        "aisle": "Dairy",
        "price": 2.4,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Shredded Cheddar Cheese",
        "qty": 8,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 2.49,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Cook hash browns in an oiled skillet over medium-high heat until crispy.",
      "Push potatoes aside, scramble eggs in the pan, then stir together.",
      "Top with cheddar cheese, cover 1 minute to melt, and serve."
    ],
    "macros": {
      "calories": 385,
      "protein": 24,
      "carbs": 34,
      "fat": 18
    },
    "micronutrients": {
      "fiber_g": 4.2,
      "sodium_mg": 420,
      "potassium_mg": 480,
      "calcium_mg": 180,
      "iron_mg": 2.4,
      "vitamin_c_mg": 12.0,
      "vitamin_d_mcg": 1.8
    },
    "imageUrl": "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "b11",
    "title": "Blueberry Muffin & Fruit Morning",
    "mealType": "Breakfast",
    "prepMinutes": 5,
    "cookMinutes": 18,
    "servings": 4,
    "estimatedCost": 6.49,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Blueberry Muffin Mix",
        "qty": 2,
        "unit": "box",
        "aisle": "Pantry",
        "price": 3.0,
        "storeBrandPrice": 2.2,
        "snapEligible": true
      },
      {
        "name": "Fresh Blueberries",
        "qty": 1,
        "unit": "pint",
        "aisle": "Produce",
        "price": 3.49,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Prepare muffin mix per box directions.",
      "Bake in greased muffin tin at 400\u00b0F for 15\u201318 minutes.",
      "Serve warm with rinsed fresh blueberries."
    ],
    "macros": {
      "calories": 310,
      "protein": 14,
      "carbs": 34,
      "fat": 12
    },
    "micronutrients": {
      "fiber_g": 4.2,
      "sodium_mg": 420,
      "potassium_mg": 480,
      "calcium_mg": 180,
      "iron_mg": 2.4,
      "vitamin_c_mg": 12.0,
      "vitamin_d_mcg": 1.8
    },
    "imageUrl": "https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "b12",
    "title": "Egg & Veggie Muffin Cups",
    "mealType": "Breakfast",
    "prepMinutes": 10,
    "cookMinutes": 18,
    "servings": 4,
    "estimatedCost": 7.68,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "High-Protein"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Large Eggs",
        "qty": 12,
        "unit": "ct",
        "aisle": "Dairy",
        "price": 3.2,
        "storeBrandPrice": 2.89,
        "snapEligible": true
      },
      {
        "name": "Baby Spinach",
        "qty": 4,
        "unit": "oz",
        "aisle": "Produce",
        "price": 1.99,
        "storeBrandPrice": 1.49,
        "snapEligible": true
      },
      {
        "name": "Colby Jack Cheese",
        "qty": 8,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 2.49,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Preheat oven to 350\u00b0F and grease a 12-cup muffin tin.",
      "Divide chopped spinach and cheese among the cups.",
      "Whisk eggs with salt/pepper, pour into cups, and bake 18 minutes."
    ],
    "macros": {
      "calories": 385,
      "protein": 24,
      "carbs": 34,
      "fat": 18
    },
    "micronutrients": {
      "fiber_g": 4.2,
      "sodium_mg": 420,
      "potassium_mg": 480,
      "calcium_mg": 180,
      "iron_mg": 2.4,
      "vitamin_c_mg": 12.0,
      "vitamin_d_mcg": 1.8
    },
    "imageUrl": "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "l01",
    "title": "Chicken & Cheese Quesadillas",
    "mealType": "Lunch",
    "prepMinutes": 5,
    "cookMinutes": 10,
    "servings": 4,
    "estimatedCost": 14.18,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Cheese Quesadillas",
      "Kid-Friendly",
      "High-Protein",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Flour Tortillas",
        "qty": 8,
        "unit": "ct",
        "aisle": "Bakery",
        "price": 3.2,
        "storeBrandPrice": 2.4,
        "snapEligible": true
      },
      {
        "name": "Colby Jack Shredded Cheese",
        "qty": 16,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 4.49,
        "storeBrandPrice": 3.49,
        "snapEligible": true
      },
      {
        "name": "Cooked Chicken",
        "qty": 1,
        "unit": "lb",
        "aisle": "Meat",
        "price": 6.49,
        "storeBrandPrice": 5.49,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Heat a skillet over medium heat.",
      "Layer cheese and diced chicken onto half of each tortilla and fold over.",
      "Cook 2\u20133 minutes per side until golden and melted."
    ],
    "macros": {
      "calories": 455,
      "protein": 32,
      "carbs": 44,
      "fat": 21
    },
    "micronutrients": {
      "fiber_g": 5.5,
      "sodium_mg": 610,
      "potassium_mg": 540,
      "calcium_mg": 160,
      "iron_mg": 2.8,
      "vitamin_c_mg": 18.5,
      "vitamin_d_mcg": 1.2
    },
    "imageUrl": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "l02",
    "title": "Turkey & Cheddar Deli Wraps",
    "mealType": "Lunch",
    "prepMinutes": 8,
    "cookMinutes": 0,
    "servings": 4,
    "estimatedCost": 12.67,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Quick",
      "No-Cook",
      "High-Protein",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Flour Tortillas",
        "qty": 4,
        "unit": "ct",
        "aisle": "Bakery",
        "price": 2.2,
        "storeBrandPrice": 1.6,
        "snapEligible": true
      },
      {
        "name": "Deli Turkey Breast",
        "qty": 12,
        "unit": "oz",
        "aisle": "Meat",
        "price": 4.99,
        "storeBrandPrice": 3.99,
        "snapEligible": true
      },
      {
        "name": "Cheddar Cheese Slices",
        "qty": 8,
        "unit": "ct",
        "aisle": "Dairy",
        "price": 2.99,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      },
      {
        "name": "Shredded Lettuce",
        "qty": 1,
        "unit": "bag",
        "aisle": "Produce",
        "price": 2.49,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Lay tortillas flat and layer turkey, cheddar, and lettuce.",
      "Roll tightly and slice diagonally to serve."
    ],
    "macros": {
      "calories": 455,
      "protein": 32,
      "carbs": 44,
      "fat": 21
    },
    "micronutrients": {
      "fiber_g": 5.5,
      "sodium_mg": 610,
      "potassium_mg": 540,
      "calcium_mg": 160,
      "iron_mg": 2.8,
      "vitamin_c_mg": 18.5,
      "vitamin_d_mcg": 1.2
    },
    "imageUrl": "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "l03",
    "title": "Grilled Cheese & Tomato Soup",
    "mealType": "Lunch",
    "prepMinutes": 5,
    "cookMinutes": 10,
    "servings": 4,
    "estimatedCost": 7.49,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly",
      "Budget",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "White Sandwich Bread",
        "qty": 1,
        "unit": "loaf",
        "aisle": "Bakery",
        "price": 2.49,
        "storeBrandPrice": 1.59,
        "snapEligible": true
      },
      {
        "name": "American Cheese Slices",
        "qty": 8,
        "unit": "ct",
        "aisle": "Dairy",
        "price": 2.5,
        "storeBrandPrice": 1.89,
        "snapEligible": true
      },
      {
        "name": "Tomato Soup",
        "qty": 2,
        "unit": "can",
        "aisle": "Pantry",
        "price": 2.5,
        "storeBrandPrice": 1.8,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Warm tomato soup in a saucepan over medium heat.",
      "Butter bread slices, place cheese inside, and grill until golden on both sides."
    ],
    "macros": {
      "calories": 415,
      "protein": 22,
      "carbs": 44,
      "fat": 21
    },
    "micronutrients": {
      "fiber_g": 5.5,
      "sodium_mg": 610,
      "potassium_mg": 540,
      "calcium_mg": 160,
      "iron_mg": 2.8,
      "vitamin_c_mg": 18.5,
      "vitamin_d_mcg": 1.2
    },
    "imageUrl": "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "l04",
    "title": "Ham & Swiss Sliders",
    "mealType": "Lunch",
    "prepMinutes": 8,
    "cookMinutes": 12,
    "servings": 4,
    "estimatedCost": 11.97,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Hawaiian Sweet Rolls",
        "qty": 12,
        "unit": "ct",
        "aisle": "Bakery",
        "price": 3.99,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      },
      {
        "name": "Deli Ham",
        "qty": 12,
        "unit": "oz",
        "aisle": "Meat",
        "price": 4.99,
        "storeBrandPrice": 3.99,
        "snapEligible": true
      },
      {
        "name": "Swiss Cheese Slices",
        "qty": 8,
        "unit": "ct",
        "aisle": "Dairy",
        "price": 2.99,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Preheat oven to 350\u00b0F. Slice rolls in half horizontally.",
      "Layer ham and Swiss cheese, replace top rolls, and brush with melted butter.",
      "Cover with foil and bake 12 minutes until warm and melty."
    ],
    "macros": {
      "calories": 415,
      "protein": 22,
      "carbs": 34,
      "fat": 21
    },
    "micronutrients": {
      "fiber_g": 5.5,
      "sodium_mg": 610,
      "potassium_mg": 540,
      "calcium_mg": 160,
      "iron_mg": 2.8,
      "vitamin_c_mg": 18.5,
      "vitamin_d_mcg": 1.2
    },
    "imageUrl": "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "l05",
    "title": "Easy Mac & Cheese + Carrots",
    "mealType": "Lunch",
    "prepMinutes": 5,
    "cookMinutes": 10,
    "servings": 4,
    "estimatedCost": 7.98,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Mac & Cheese",
      "Kid-Friendly",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Mac & Cheese Box",
        "qty": 2,
        "unit": "box",
        "aisle": "Pantry",
        "price": 3.0,
        "storeBrandPrice": 1.98,
        "snapEligible": true
      },
      {
        "name": "Baby Carrots",
        "qty": 1,
        "unit": "lb",
        "aisle": "Produce",
        "price": 1.99,
        "storeBrandPrice": 1.49,
        "snapEligible": true
      },
      {
        "name": "Ranch Dressing",
        "qty": 1,
        "unit": "bottle",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Boil macaroni per box instructions, drain, and stir in cheese sauce.",
      "Serve with crunchy baby carrots and ranch dip."
    ],
    "macros": {
      "calories": 415,
      "protein": 22,
      "carbs": 34,
      "fat": 21
    },
    "micronutrients": {
      "fiber_g": 5.5,
      "sodium_mg": 610,
      "potassium_mg": 540,
      "calcium_mg": 160,
      "iron_mg": 2.8,
      "vitamin_c_mg": 18.5,
      "vitamin_d_mcg": 1.2
    },
    "imageUrl": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "l06",
    "title": "Mini English Muffin Pizzas",
    "mealType": "Lunch",
    "prepMinutes": 5,
    "cookMinutes": 10,
    "servings": 4,
    "estimatedCost": 9.47,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "English Muffins",
        "qty": 6,
        "unit": "ct",
        "aisle": "Bakery",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Pizza Sauce",
        "qty": 1,
        "unit": "jar",
        "aisle": "Pantry",
        "price": 2.49,
        "storeBrandPrice": 1.79,
        "snapEligible": true
      },
      {
        "name": "Mozzarella Cheese",
        "qty": 12,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 3.99,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Split English muffins on a baking sheet and toast lightly.",
      "Spread pizza sauce and top with shredded mozzarella.",
      "Bake at 400\u00b0F for 8\u201310 minutes until bubbly."
    ],
    "macros": {
      "calories": 415,
      "protein": 22,
      "carbs": 34,
      "fat": 21
    },
    "micronutrients": {
      "fiber_g": 5.5,
      "sodium_mg": 610,
      "potassium_mg": 540,
      "calcium_mg": 160,
      "iron_mg": 2.8,
      "vitamin_c_mg": 18.5,
      "vitamin_d_mcg": 1.2
    },
    "imageUrl": "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "l07",
    "title": "Chicken Caesar Salad Bowls",
    "mealType": "Lunch",
    "prepMinutes": 10,
    "cookMinutes": 0,
    "servings": 4,
    "estimatedCost": 14.96,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Quick",
      "High-Protein"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Romaine Lettuce",
        "qty": 2,
        "unit": "head",
        "aisle": "Produce",
        "price": 3.49,
        "storeBrandPrice": 2.79,
        "snapEligible": true
      },
      {
        "name": "Cooked Chicken Strips",
        "qty": 12,
        "unit": "oz",
        "aisle": "Meat",
        "price": 5.99,
        "storeBrandPrice": 4.99,
        "snapEligible": true
      },
      {
        "name": "Caesar Dressing",
        "qty": 1,
        "unit": "bottle",
        "aisle": "Pantry",
        "price": 3.29,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      },
      {
        "name": "Croutons",
        "qty": 1,
        "unit": "bag",
        "aisle": "Pantry",
        "price": 2.19,
        "storeBrandPrice": 1.49,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Chop romaine lettuce and toss with Caesar dressing.",
      "Top with sliced chicken strips and croutons."
    ],
    "macros": {
      "calories": 420,
      "protein": 32,
      "carbs": 34,
      "fat": 15
    },
    "micronutrients": {
      "fiber_g": 5.5,
      "sodium_mg": 610,
      "potassium_mg": 540,
      "calcium_mg": 160,
      "iron_mg": 2.8,
      "vitamin_c_mg": 18.5,
      "vitamin_d_mcg": 1.2
    },
    "imageUrl": "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "l08",
    "title": "PB&J Snack Boxes",
    "mealType": "Lunch",
    "prepMinutes": 8,
    "cookMinutes": 0,
    "servings": 4,
    "estimatedCost": 8.77,
    "budgetFriendly": true,
    "allergens": [
      "Peanuts"
    ],
    "tags": [
      "Quick",
      "Kid-Friendly",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Whole Wheat Bread",
        "qty": 1,
        "unit": "loaf",
        "aisle": "Bakery",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Creamy Peanut Butter",
        "qty": 1,
        "unit": "jar",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Strawberry Jelly",
        "qty": 1,
        "unit": "jar",
        "aisle": "Pantry",
        "price": 2.79,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Spread peanut butter on one slice of bread and jelly on the other.",
      "Press together, trim crusts if desired, and cut into halves."
    ],
    "macros": {
      "calories": 415,
      "protein": 22,
      "carbs": 44,
      "fat": 21
    },
    "micronutrients": {
      "fiber_g": 5.5,
      "sodium_mg": 610,
      "potassium_mg": 540,
      "calcium_mg": 160,
      "iron_mg": 2.8,
      "vitamin_c_mg": 18.5,
      "vitamin_d_mcg": 1.2
    },
    "imageUrl": "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "l09",
    "title": "Bean & Cheese Nacho Trays",
    "mealType": "Lunch",
    "prepMinutes": 5,
    "cookMinutes": 8,
    "servings": 4,
    "estimatedCost": 10.58,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Budget",
      "Quick"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Tortilla Chips",
        "qty": 1,
        "unit": "bag",
        "aisle": "Pantry",
        "price": 3.49,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      },
      {
        "name": "Refried Beans",
        "qty": 2,
        "unit": "can",
        "aisle": "Pantry",
        "price": 2.6,
        "storeBrandPrice": 1.98,
        "snapEligible": true
      },
      {
        "name": "Shredded Cheddar Cheese",
        "qty": 16,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 4.49,
        "storeBrandPrice": 3.49,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Spread tortilla chips on a parchment-lined baking sheet.",
      "Dollop warm refried beans over chips and sprinkle generously with cheese.",
      "Bake at 375\u00b0F for 7\u20138 minutes until melted."
    ],
    "macros": {
      "calories": 415,
      "protein": 22,
      "carbs": 44,
      "fat": 21
    },
    "micronutrients": {
      "fiber_g": 5.5,
      "sodium_mg": 610,
      "potassium_mg": 540,
      "calcium_mg": 160,
      "iron_mg": 2.8,
      "vitamin_c_mg": 18.5,
      "vitamin_d_mcg": 1.2
    },
    "imageUrl": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "l10",
    "title": "Chicken Noodle Soup & Crackers",
    "mealType": "Lunch",
    "prepMinutes": 3,
    "cookMinutes": 10,
    "servings": 4,
    "estimatedCost": 7.49,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Warm",
      "Budget",
      "High-Protein"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Chicken Noodle Soup",
        "qty": 3,
        "unit": "can",
        "aisle": "Pantry",
        "price": 4.5,
        "storeBrandPrice": 3.0,
        "snapEligible": true
      },
      {
        "name": "Saltine Crackers",
        "qty": 1,
        "unit": "box",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Heat soup in a saucepan until simmering.",
      "Serve in bowls with saltine crackers on the side."
    ],
    "macros": {
      "calories": 420,
      "protein": 32,
      "carbs": 34,
      "fat": 15
    },
    "micronutrients": {
      "fiber_g": 5.5,
      "sodium_mg": 610,
      "potassium_mg": 540,
      "calcium_mg": 160,
      "iron_mg": 2.8,
      "vitamin_c_mg": 18.5,
      "vitamin_d_mcg": 1.2
    },
    "imageUrl": "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "l11",
    "title": "Tuna Salad & Crackers",
    "mealType": "Lunch",
    "prepMinutes": 8,
    "cookMinutes": 0,
    "servings": 4,
    "estimatedCost": 8.44,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "High-Protein"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Canned Tuna",
        "qty": 3,
        "unit": "can",
        "aisle": "Pantry",
        "price": 3.75,
        "storeBrandPrice": 2.97,
        "snapEligible": true
      },
      {
        "name": "Mayonnaise",
        "qty": 4,
        "unit": "tbsp",
        "aisle": "Pantry",
        "price": 1.2,
        "storeBrandPrice": 0.9,
        "snapEligible": true
      },
      {
        "name": "Ritz-Style Crackers",
        "qty": 1,
        "unit": "box",
        "aisle": "Pantry",
        "price": 3.49,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Drain tuna and mix with mayonnaise, salt, and pepper.",
      "Serve chilled with butter crackers."
    ],
    "macros": {
      "calories": 455,
      "protein": 32,
      "carbs": 34,
      "fat": 21
    },
    "micronutrients": {
      "fiber_g": 5.5,
      "sodium_mg": 610,
      "potassium_mg": 540,
      "calcium_mg": 160,
      "iron_mg": 2.8,
      "vitamin_c_mg": 18.5,
      "vitamin_d_mcg": 1.2
    },
    "imageUrl": "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "l12",
    "title": "Pizza Pinwheels",
    "mealType": "Lunch",
    "prepMinutes": 8,
    "cookMinutes": 8,
    "servings": 4,
    "estimatedCost": 8.68,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Flour Tortillas",
        "qty": 4,
        "unit": "ct",
        "aisle": "Bakery",
        "price": 2.2,
        "storeBrandPrice": 1.6,
        "snapEligible": true
      },
      {
        "name": "Pepperoni Slices",
        "qty": 6,
        "unit": "oz",
        "aisle": "Meat",
        "price": 3.99,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      },
      {
        "name": "Mozzarella Cheese",
        "qty": 8,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 2.49,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Layer pepperoni and mozzarella on tortillas.",
      "Roll tightly, slice into pinwheels, and bake 8 minutes at 375\u00b0F."
    ],
    "macros": {
      "calories": 415,
      "protein": 22,
      "carbs": 44,
      "fat": 21
    },
    "micronutrients": {
      "fiber_g": 5.5,
      "sodium_mg": 610,
      "potassium_mg": 540,
      "calcium_mg": 160,
      "iron_mg": 2.8,
      "vitamin_c_mg": 18.5,
      "vitamin_d_mcg": 1.2
    },
    "imageUrl": "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "l13",
    "title": "DIY Lunchable Plates",
    "mealType": "Lunch",
    "prepMinutes": 5,
    "cookMinutes": 0,
    "servings": 4,
    "estimatedCost": 13.26,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "No-Cook",
      "Kid-Friendly",
      "High-Protein",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Deli Turkey Breast",
        "qty": 8,
        "unit": "oz",
        "aisle": "Meat",
        "price": 3.99,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      },
      {
        "name": "Colby Jack Cheese Cubes",
        "qty": 8,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 3.29,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Crackers",
        "qty": 1,
        "unit": "box",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Green Grapes",
        "qty": 1,
        "unit": "lb",
        "aisle": "Produce",
        "price": 2.99,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Arrange turkey, cheese cubes, crackers, and washed grapes on plates."
    ],
    "macros": {
      "calories": 455,
      "protein": 32,
      "carbs": 34,
      "fat": 21
    },
    "micronutrients": {
      "fiber_g": 5.5,
      "sodium_mg": 610,
      "potassium_mg": 540,
      "calcium_mg": 160,
      "iron_mg": 2.8,
      "vitamin_c_mg": 18.5,
      "vitamin_d_mcg": 1.2
    },
    "imageUrl": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "d01",
    "title": "Sheet-Pan Chicken Fajita Bowls",
    "mealType": "Dinner",
    "prepMinutes": 10,
    "cookMinutes": 20,
    "servings": 4,
    "estimatedCost": 16.99,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Tacos",
      "Sheet-Pan Meals",
      "High-Protein"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Boneless Chicken Breast",
        "qty": 2,
        "unit": "lb",
        "aisle": "Meat",
        "price": 7.49,
        "storeBrandPrice": 6.29,
        "snapEligible": true
      },
      {
        "name": "Long-Grain White Rice",
        "qty": 2,
        "unit": "lb",
        "aisle": "Pantry",
        "price": 2.4,
        "storeBrandPrice": 1.85,
        "snapEligible": true
      },
      {
        "name": "Shredded Cheddar Cheese",
        "qty": 16,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 4.5,
        "storeBrandPrice": 3.49,
        "snapEligible": true
      },
      {
        "name": "Canned Black Beans",
        "qty": 2,
        "unit": "can",
        "aisle": "Pantry",
        "price": 2.6,
        "storeBrandPrice": 1.98,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Preheat oven to 400\u00b0F. Slice chicken into strips and toss with oil and fajita seasoning.",
      "Roast on a sheet pan for 18\u201320 minutes until cooked through.",
      "Cook rice per package instructions and warm black beans.",
      "Build bowls with rice, beans, chicken, and shredded cheddar."
    ],
    "macros": {
      "calories": 535,
      "protein": 40,
      "carbs": 46,
      "fat": 24
    },
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "d02",
    "title": "One-Pot Baked Ziti & Garlic Bread",
    "mealType": "Dinner",
    "prepMinutes": 10,
    "cookMinutes": 25,
    "servings": 4,
    "estimatedCost": 14.99,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Pasta",
      "Budget",
      "High-Protein"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Ziti Pasta",
        "qty": 1,
        "unit": "lb",
        "aisle": "Pantry",
        "price": 1.79,
        "storeBrandPrice": 1.29,
        "snapEligible": true
      },
      {
        "name": "Marinara Sauce",
        "qty": 2,
        "unit": "jar",
        "aisle": "Pantry",
        "price": 5.4,
        "storeBrandPrice": 3.98,
        "snapEligible": true
      },
      {
        "name": "Mozzarella Cheese",
        "qty": 16,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 4.8,
        "storeBrandPrice": 3.79,
        "snapEligible": true
      },
      {
        "name": "Frozen Garlic Bread",
        "qty": 1,
        "unit": "loaf",
        "aisle": "Frozen",
        "price": 3.0,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Boil ziti pasta until al dente and drain.",
      "Stir pasta with marinara sauce and half the mozzarella in a baking dish.",
      "Top with remaining cheese and bake at 375\u00b0F for 20 minutes alongside garlic bread."
    ],
    "macros": {
      "calories": 495,
      "protein": 30,
      "carbs": 46,
      "fat": 24
    },
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "d03",
    "title": "Build-Your-Own Turkey Tacos",
    "mealType": "Dinner",
    "prepMinutes": 10,
    "cookMinutes": 12,
    "servings": 4,
    "estimatedCost": 16.76,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Tacos",
      "Kid-Friendly",
      "High-Protein",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Ground Turkey",
        "qty": 1.5,
        "unit": "lb",
        "aisle": "Meat",
        "price": 6.99,
        "storeBrandPrice": 5.79,
        "snapEligible": true
      },
      {
        "name": "Taco Seasoning Packet",
        "qty": 2,
        "unit": "ct",
        "aisle": "Pantry",
        "price": 2.0,
        "storeBrandPrice": 1.29,
        "snapEligible": true
      },
      {
        "name": "Hard Taco Shells",
        "qty": 18,
        "unit": "ct",
        "aisle": "Pantry",
        "price": 3.29,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Shredded Lettuce",
        "qty": 1,
        "unit": "bag",
        "aisle": "Produce",
        "price": 2.49,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Sour Cream",
        "qty": 16,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 1.99,
        "storeBrandPrice": 1.59,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Brown ground turkey in a skillet over medium-high heat.",
      "Stir in taco seasoning and water; simmer 5 minutes.",
      "Warm taco shells in the oven and serve with lettuce and sour cream."
    ],
    "macros": {
      "calories": 535,
      "protein": 40,
      "carbs": 36,
      "fat": 24
    },
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "d04",
    "title": "Spaghetti & Meatballs",
    "mealType": "Dinner",
    "prepMinutes": 5,
    "cookMinutes": 20,
    "servings": 4,
    "estimatedCost": 14.86,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Pasta",
      "Kid-Friendly",
      "High-Protein",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Spaghetti Pasta",
        "qty": 16,
        "unit": "oz",
        "aisle": "Pantry",
        "price": 1.59,
        "storeBrandPrice": 1.19,
        "snapEligible": true
      },
      {
        "name": "Frozen Meatballs",
        "qty": 28,
        "unit": "oz",
        "aisle": "Frozen",
        "price": 6.99,
        "storeBrandPrice": 5.49,
        "snapEligible": true
      },
      {
        "name": "Marinara Sauce",
        "qty": 24,
        "unit": "oz",
        "aisle": "Pantry",
        "price": 2.79,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Parmesan Cheese",
        "qty": 8,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 3.49,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Boil spaghetti until tender and drain.",
      "Simmer frozen meatballs in marinara sauce 15 minutes until heated through.",
      "Serve over pasta topped with grated Parmesan."
    ],
    "macros": {
      "calories": 495,
      "protein": 30,
      "carbs": 46,
      "fat": 24
    },
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "d05",
    "title": "Crispy Chicken Strips & Wedges",
    "mealType": "Dinner",
    "prepMinutes": 10,
    "cookMinutes": 25,
    "servings": 4,
    "estimatedCost": 13.27,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Chicken Strips",
      "Kid-Friendly",
      "High-Protein",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Frozen Chicken Strips",
        "qty": 25,
        "unit": "oz",
        "aisle": "Frozen",
        "price": 8.49,
        "storeBrandPrice": 6.99,
        "snapEligible": true
      },
      {
        "name": "Russet Potatoes",
        "qty": 3,
        "unit": "lb",
        "aisle": "Produce",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      },
      {
        "name": "Frozen Green Beans",
        "qty": 16,
        "unit": "oz",
        "aisle": "Frozen",
        "price": 1.79,
        "storeBrandPrice": 1.29,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Cut potatoes into wedges, toss with oil and salt, and bake at 425\u00b0F for 25 minutes.",
      "Bake chicken strips on a separate tray per package directions.",
      "Steam green beans and serve hot."
    ],
    "macros": {
      "calories": 500,
      "protein": 40,
      "carbs": 46,
      "fat": 18
    },
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "d06",
    "title": "Slow Cooker Pulled Pork",
    "mealType": "Dinner",
    "prepMinutes": 10,
    "cookMinutes": 360,
    "servings": 4,
    "estimatedCost": 14.97,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Slow Cooker",
      "High-Protein"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Pork Shoulder Roast",
        "qty": 3,
        "unit": "lb",
        "aisle": "Meat",
        "price": 9.99,
        "storeBrandPrice": 8.49,
        "snapEligible": true
      },
      {
        "name": "BBQ Sauce",
        "qty": 18,
        "unit": "oz",
        "aisle": "Pantry",
        "price": 2.49,
        "storeBrandPrice": 1.79,
        "snapEligible": true
      },
      {
        "name": "Hamburger Buns",
        "qty": 8,
        "unit": "ct",
        "aisle": "Bakery",
        "price": 2.49,
        "storeBrandPrice": 1.69,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Place pork roast in slow cooker and coat with half the BBQ sauce.",
      "Cook on LOW for 6\u20138 hours until shreddable.",
      "Shred with forks, stir in remaining BBQ sauce, and pile onto buns."
    ],
    "macros": {
      "calories": 500,
      "protein": 40,
      "carbs": 36,
      "fat": 18
    },
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "d07",
    "title": "Creamy Chicken Alfredo",
    "mealType": "Dinner",
    "prepMinutes": 10,
    "cookMinutes": 18,
    "servings": 4,
    "estimatedCost": 15.75,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Pasta",
      "High-Protein"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Fettuccine Pasta",
        "qty": 16,
        "unit": "oz",
        "aisle": "Pantry",
        "price": 1.79,
        "storeBrandPrice": 1.29,
        "snapEligible": true
      },
      {
        "name": "Boneless Chicken Breast",
        "qty": 1.5,
        "unit": "lb",
        "aisle": "Meat",
        "price": 5.99,
        "storeBrandPrice": 4.99,
        "snapEligible": true
      },
      {
        "name": "Alfredo Sauce",
        "qty": 2,
        "unit": "jar",
        "aisle": "Pantry",
        "price": 5.98,
        "storeBrandPrice": 4.48,
        "snapEligible": true
      },
      {
        "name": "Frozen Broccoli Florets",
        "qty": 16,
        "unit": "oz",
        "aisle": "Frozen",
        "price": 1.99,
        "storeBrandPrice": 1.49,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Cook fettuccine until al dente; add broccoli during the last 3 minutes.",
      "Saut\u00e9 diced chicken in a skillet until golden and cooked through.",
      "Toss drained pasta, broccoli, chicken, and warmed Alfredo sauce together."
    ],
    "macros": {
      "calories": 535,
      "protein": 40,
      "carbs": 46,
      "fat": 24
    },
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "d08",
    "title": "Beef & Broccoli Rice Bowls",
    "mealType": "Dinner",
    "prepMinutes": 10,
    "cookMinutes": 15,
    "servings": 4,
    "estimatedCost": 14.47,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "High-Protein"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Ground Beef",
        "qty": 1.5,
        "unit": "lb",
        "aisle": "Meat",
        "price": 7.49,
        "storeBrandPrice": 6.29,
        "snapEligible": true
      },
      {
        "name": "Frozen Broccoli Florets",
        "qty": 24,
        "unit": "oz",
        "aisle": "Frozen",
        "price": 2.79,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      },
      {
        "name": "Soy Sauce",
        "qty": 4,
        "unit": "tbsp",
        "aisle": "Pantry",
        "price": 1.2,
        "storeBrandPrice": 0.85,
        "snapEligible": true
      },
      {
        "name": "Jasmine Rice",
        "qty": 2,
        "unit": "lb",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Cook rice per package instructions.",
      "Brown ground beef in a skillet, add broccoli and soy sauce, and cook 5\u20136 minutes.",
      "Serve hot over bowls of steamed jasmine rice."
    ],
    "macros": {
      "calories": 500,
      "protein": 40,
      "carbs": 46,
      "fat": 18
    },
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "d09",
    "title": "Cheeseburger Sliders & Tots",
    "mealType": "Dinner",
    "prepMinutes": 10,
    "cookMinutes": 18,
    "servings": 4,
    "estimatedCost": 17.46,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly",
      "High-Protein",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Ground Beef",
        "qty": 1.5,
        "unit": "lb",
        "aisle": "Meat",
        "price": 7.49,
        "storeBrandPrice": 6.29,
        "snapEligible": true
      },
      {
        "name": "Slider Buns",
        "qty": 12,
        "unit": "ct",
        "aisle": "Bakery",
        "price": 3.49,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "American Cheese Slices",
        "qty": 12,
        "unit": "ct",
        "aisle": "Dairy",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      },
      {
        "name": "Frozen Tater Tots",
        "qty": 32,
        "unit": "oz",
        "aisle": "Frozen",
        "price": 3.49,
        "storeBrandPrice": 2.69,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Bake tater tots at 425\u00b0F until crispy.",
      "Cook ground beef, drain, and layer over bottom slider buns with cheese.",
      "Top with bun lids and warm in oven 5 minutes to melt."
    ],
    "macros": {
      "calories": 535,
      "protein": 40,
      "carbs": 36,
      "fat": 24
    },
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "d10",
    "title": "Honey Mustard Baked Chicken",
    "mealType": "Dinner",
    "prepMinutes": 10,
    "cookMinutes": 30,
    "servings": 4,
    "estimatedCost": 12.38,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Sheet-Pan Meals",
      "High-Protein"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Chicken Thighs",
        "qty": 2.5,
        "unit": "lb",
        "aisle": "Meat",
        "price": 6.99,
        "storeBrandPrice": 5.49,
        "snapEligible": true
      },
      {
        "name": "Honey Mustard Dressing",
        "qty": 12,
        "unit": "oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Long-Grain White Rice",
        "qty": 2,
        "unit": "lb",
        "aisle": "Pantry",
        "price": 2.4,
        "storeBrandPrice": 1.85,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Place chicken thighs in a baking dish and coat generously with honey mustard.",
      "Bake at 400\u00b0F for 28\u201330 minutes until internal temp reaches 165\u00b0F.",
      "Serve over cooked white rice."
    ],
    "macros": {
      "calories": 500,
      "protein": 40,
      "carbs": 46,
      "fat": 18
    },
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "d11",
    "title": "Pepperoni Flatbread Pizzas",
    "mealType": "Dinner",
    "prepMinutes": 5,
    "cookMinutes": 15,
    "servings": 4,
    "estimatedCost": 15.96,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly",
      "High-Protein",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Naan or Flatbread",
        "qty": 4,
        "unit": "ct",
        "aisle": "Bakery",
        "price": 4.99,
        "storeBrandPrice": 3.99,
        "snapEligible": true
      },
      {
        "name": "Pizza Sauce",
        "qty": 1,
        "unit": "jar",
        "aisle": "Pantry",
        "price": 2.49,
        "storeBrandPrice": 1.79,
        "snapEligible": true
      },
      {
        "name": "Mozzarella Cheese",
        "qty": 16,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 4.49,
        "storeBrandPrice": 3.49,
        "snapEligible": true
      },
      {
        "name": "Pepperoni Slices",
        "qty": 6,
        "unit": "oz",
        "aisle": "Meat",
        "price": 3.99,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Preheat oven to 400\u00b0F.",
      "Spread sauce on flatbreads, top with mozzarella and pepperoni.",
      "Bake 12\u201315 minutes until edges are crisp and cheese bubbles."
    ],
    "macros": {
      "calories": 495,
      "protein": 30,
      "carbs": 46,
      "fat": 24
    },
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "d12",
    "title": "Taco Mac & Cheese Skillet",
    "mealType": "Dinner",
    "prepMinutes": 5,
    "cookMinutes": 20,
    "servings": 4,
    "estimatedCost": 8.99,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Tacos",
      "Mac & Cheese",
      "High-Protein"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Ground Beef",
        "qty": 1,
        "unit": "lb",
        "aisle": "Meat",
        "price": 4.99,
        "storeBrandPrice": 4.19,
        "snapEligible": true
      },
      {
        "name": "Mac & Cheese Box",
        "qty": 2,
        "unit": "box",
        "aisle": "Pantry",
        "price": 3.0,
        "storeBrandPrice": 1.98,
        "snapEligible": true
      },
      {
        "name": "Taco Seasoning Packet",
        "qty": 1,
        "unit": "ct",
        "aisle": "Pantry",
        "price": 1.0,
        "storeBrandPrice": 0.69,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Brown ground beef and stir in taco seasoning with a splash of water.",
      "Prepare mac & cheese per box instructions, then fold in seasoned beef."
    ],
    "macros": {
      "calories": 535,
      "protein": 40,
      "carbs": 36,
      "fat": 24
    },
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "d13",
    "title": "Teriyaki Chicken Stir Fry",
    "mealType": "Dinner",
    "prepMinutes": 10,
    "cookMinutes": 15,
    "servings": 4,
    "estimatedCost": 13.27,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Grilled Chicken",
      "High-Protein"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Boneless Chicken Breast",
        "qty": 2,
        "unit": "lb",
        "aisle": "Meat",
        "price": 7.49,
        "storeBrandPrice": 6.29,
        "snapEligible": true
      },
      {
        "name": "Teriyaki Sauce",
        "qty": 12,
        "unit": "oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      },
      {
        "name": "Frozen Stir-Fry Veggies",
        "qty": 20,
        "unit": "oz",
        "aisle": "Frozen",
        "price": 2.79,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Dice chicken and saut\u00e9 in a large skillet until cooked through.",
      "Add frozen veggies and teriyaki sauce; simmer 5\u20136 minutes until glossy."
    ],
    "macros": {
      "calories": 500,
      "protein": 40,
      "carbs": 36,
      "fat": 18
    },
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "d14",
    "title": "Chili & Cornbread Night",
    "mealType": "Dinner",
    "prepMinutes": 10,
    "cookMinutes": 30,
    "servings": 4,
    "estimatedCost": 11.49,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Budget",
      "Warm",
      "High-Protein"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Ground Beef",
        "qty": 1,
        "unit": "lb",
        "aisle": "Meat",
        "price": 4.99,
        "storeBrandPrice": 4.19,
        "snapEligible": true
      },
      {
        "name": "Kidney & Chili Beans",
        "qty": 2,
        "unit": "can",
        "aisle": "Pantry",
        "price": 2.5,
        "storeBrandPrice": 1.98,
        "snapEligible": true
      },
      {
        "name": "Diced Tomatoes",
        "qty": 2,
        "unit": "can",
        "aisle": "Pantry",
        "price": 2.5,
        "storeBrandPrice": 1.98,
        "snapEligible": true
      },
      {
        "name": "Cornbread Muffin Mix",
        "qty": 2,
        "unit": "box",
        "aisle": "Pantry",
        "price": 1.5,
        "storeBrandPrice": 1.18,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Brown ground beef, then add beans, diced tomatoes, and chili powder.",
      "Simmer 20\u201325 minutes while baking cornbread mix per box directions."
    ],
    "macros": {
      "calories": 500,
      "protein": 40,
      "carbs": 46,
      "fat": 18
    },
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "d15",
    "title": "Baked Tilapia & Lemon Rice",
    "mealType": "Dinner",
    "prepMinutes": 5,
    "cookMinutes": 18,
    "servings": 4,
    "estimatedCost": 13.18,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "High-Protein"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Frozen Tilapia Fillets",
        "qty": 2,
        "unit": "lb",
        "aisle": "Frozen",
        "price": 8.99,
        "storeBrandPrice": 7.49,
        "snapEligible": true
      },
      {
        "name": "Long-Grain White Rice",
        "qty": 2,
        "unit": "lb",
        "aisle": "Pantry",
        "price": 2.4,
        "storeBrandPrice": 1.85,
        "snapEligible": true
      },
      {
        "name": "Frozen Sweet Peas",
        "qty": 16,
        "unit": "oz",
        "aisle": "Frozen",
        "price": 1.79,
        "storeBrandPrice": 1.29,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Season tilapia with butter, garlic, and salt; bake at 400\u00b0F for 15 minutes.",
      "Serve with steamed rice and buttered sweet peas."
    ],
    "macros": {
      "calories": 500,
      "protein": 40,
      "carbs": 46,
      "fat": 18
    },
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "s01",
    "title": "Apple Slices, Cheese & Pretzels",
    "mealType": "Snack",
    "prepMinutes": 5,
    "cookMinutes": 0,
    "servings": 4,
    "estimatedCost": 11.27,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Apple Slices",
      "Kid-Friendly",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Gala Apples",
        "qty": 3,
        "unit": "lb",
        "aisle": "Produce",
        "price": 3.99,
        "storeBrandPrice": 3.29,
        "snapEligible": true
      },
      {
        "name": "String Cheese",
        "qty": 12,
        "unit": "ct",
        "aisle": "Dairy",
        "price": 4.29,
        "storeBrandPrice": 3.29,
        "snapEligible": true
      },
      {
        "name": "Mini Pretzels",
        "qty": 16,
        "unit": "oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Slice apples and serve alongside string cheese and pretzels."
    ],
    "macros": {
      "calories": 215,
      "protein": 7,
      "carbs": 20,
      "fat": 14
    },
    "micronutrients": {
      "fiber_g": 3.0,
      "sodium_mg": 190,
      "potassium_mg": 290,
      "calcium_mg": 95,
      "iron_mg": 1.1,
      "vitamin_c_mg": 8.0,
      "vitamin_d_mcg": 0.6
    },
    "imageUrl": "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "s02",
    "title": "Homemade Popcorn Bowls",
    "mealType": "Snack",
    "prepMinutes": 2,
    "cookMinutes": 5,
    "servings": 4,
    "estimatedCost": 3.98,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Budget",
      "Quick"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Popcorn Kernels",
        "qty": 32,
        "unit": "oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      },
      {
        "name": "Salted Butter",
        "qty": 2,
        "unit": "tbsp",
        "aisle": "Dairy",
        "price": 0.99,
        "storeBrandPrice": 0.75,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Pop kernels in a covered pot or air popper; drizzle with melted butter and salt."
    ],
    "macros": {
      "calories": 215,
      "protein": 7,
      "carbs": 20,
      "fat": 14
    },
    "micronutrients": {
      "fiber_g": 3.0,
      "sodium_mg": 190,
      "potassium_mg": 290,
      "calcium_mg": 95,
      "iron_mg": 1.1,
      "vitamin_c_mg": 8.0,
      "vitamin_d_mcg": 0.6
    },
    "imageUrl": "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "s03",
    "title": "Carrots, Cucumbers & Ranch",
    "mealType": "Snack",
    "prepMinutes": 5,
    "cookMinutes": 0,
    "servings": 4,
    "estimatedCost": 6.48,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "No-Cook",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Baby Carrots",
        "qty": 1,
        "unit": "lb",
        "aisle": "Produce",
        "price": 1.99,
        "storeBrandPrice": 1.49,
        "snapEligible": true
      },
      {
        "name": "Cucumbers",
        "qty": 2,
        "unit": "ct",
        "aisle": "Produce",
        "price": 1.5,
        "storeBrandPrice": 1.2,
        "snapEligible": true
      },
      {
        "name": "Ranch Dressing",
        "qty": 1,
        "unit": "bottle",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Slice cucumbers and serve chilled with baby carrots and ranch."
    ],
    "macros": {
      "calories": 180,
      "protein": 7,
      "carbs": 20,
      "fat": 8
    },
    "micronutrients": {
      "fiber_g": 3.0,
      "sodium_mg": 190,
      "potassium_mg": 290,
      "calcium_mg": 95,
      "iron_mg": 1.1,
      "vitamin_c_mg": 8.0,
      "vitamin_d_mcg": 0.6
    },
    "imageUrl": "https://images.unsplash.com/photo-1564355808539-22fda35bed7e?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "s04",
    "title": "Strawberry Banana Smoothies",
    "mealType": "Snack",
    "prepMinutes": 5,
    "cookMinutes": 0,
    "servings": 4,
    "estimatedCost": 7.98,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Frozen Strawberries",
        "qty": 16,
        "unit": "oz",
        "aisle": "Frozen",
        "price": 3.49,
        "storeBrandPrice": 2.69,
        "snapEligible": true
      },
      {
        "name": "Bananas",
        "qty": 1,
        "unit": "bunch",
        "aisle": "Produce",
        "price": 1.5,
        "storeBrandPrice": 1.29,
        "snapEligible": true
      },
      {
        "name": "Vanilla Yogurt",
        "qty": 16,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Blend strawberries, bananas, yogurt, and a splash of milk until smooth."
    ],
    "macros": {
      "calories": 180,
      "protein": 7,
      "carbs": 20,
      "fat": 8
    },
    "micronutrients": {
      "fiber_g": 3.0,
      "sodium_mg": 190,
      "potassium_mg": 290,
      "calcium_mg": 95,
      "iron_mg": 1.1,
      "vitamin_c_mg": 8.0,
      "vitamin_d_mcg": 0.6
    },
    "imageUrl": "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "s05",
    "title": "Goldfish & Grape Cups",
    "mealType": "Snack",
    "prepMinutes": 3,
    "cookMinutes": 0,
    "servings": 4,
    "estimatedCost": 9.98,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "No-Cook",
      "Kid-Friendly",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Cheddar Fish Crackers",
        "qty": 1,
        "unit": "carton",
        "aisle": "Pantry",
        "price": 4.99,
        "storeBrandPrice": 3.49,
        "snapEligible": true
      },
      {
        "name": "Seedless Grapes",
        "qty": 2,
        "unit": "lb",
        "aisle": "Produce",
        "price": 4.99,
        "storeBrandPrice": 3.99,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Rinse grapes and portion into cups with cheddar crackers."
    ],
    "macros": {
      "calories": 180,
      "protein": 7,
      "carbs": 20,
      "fat": 8
    },
    "micronutrients": {
      "fiber_g": 3.0,
      "sodium_mg": 190,
      "potassium_mg": 290,
      "calcium_mg": 95,
      "iron_mg": 1.1,
      "vitamin_c_mg": 8.0,
      "vitamin_d_mcg": 0.6
    },
    "imageUrl": "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "s06",
    "title": "Tortilla Chips & Mild Salsa",
    "mealType": "Snack",
    "prepMinutes": 2,
    "cookMinutes": 0,
    "servings": 4,
    "estimatedCost": 6.48,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Quick"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Tortilla Chips",
        "qty": 1,
        "unit": "bag",
        "aisle": "Pantry",
        "price": 3.49,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      },
      {
        "name": "Mild Salsa",
        "qty": 16,
        "unit": "oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Pour salsa into a bowl and serve with tortilla chips."
    ],
    "macros": {
      "calories": 180,
      "protein": 7,
      "carbs": 30,
      "fat": 8
    },
    "micronutrients": {
      "fiber_g": 3.0,
      "sodium_mg": 190,
      "potassium_mg": 290,
      "calcium_mg": 95,
      "iron_mg": 1.1,
      "vitamin_c_mg": 8.0,
      "vitamin_d_mcg": 0.6
    },
    "imageUrl": "https://images.unsplash.com/photo-1564355808539-22fda35bed7e?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "s07",
    "title": "Ants on a Log (Celery & PB)",
    "mealType": "Snack",
    "prepMinutes": 5,
    "cookMinutes": 0,
    "servings": 4,
    "estimatedCost": 8.27,
    "budgetFriendly": true,
    "allergens": [
      "Peanuts"
    ],
    "tags": [
      "No-Cook",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Celery Stalks",
        "qty": 1,
        "unit": "bag",
        "aisle": "Produce",
        "price": 2.29,
        "storeBrandPrice": 1.79,
        "snapEligible": true
      },
      {
        "name": "Creamy Peanut Butter",
        "qty": 1,
        "unit": "jar",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Raisins",
        "qty": 12,
        "unit": "oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Fill washed celery sticks with peanut butter and dot with raisins."
    ],
    "macros": {
      "calories": 215,
      "protein": 7,
      "carbs": 20,
      "fat": 14
    },
    "micronutrients": {
      "fiber_g": 3.0,
      "sodium_mg": 190,
      "potassium_mg": 290,
      "calcium_mg": 95,
      "iron_mg": 1.1,
      "vitamin_c_mg": 8.0,
      "vitamin_d_mcg": 0.6
    },
    "imageUrl": "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "s08",
    "title": "Cheese Cubes & Club Crackers",
    "mealType": "Snack",
    "prepMinutes": 3,
    "cookMinutes": 0,
    "servings": 4,
    "estimatedCost": 6.48,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Quick"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Cheddar Cheese Block",
        "qty": 8,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      },
      {
        "name": "Club Crackers",
        "qty": 1,
        "unit": "box",
        "aisle": "Pantry",
        "price": 3.49,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Cube cheddar cheese and serve with crisp club crackers."
    ],
    "macros": {
      "calories": 215,
      "protein": 7,
      "carbs": 20,
      "fat": 14
    },
    "micronutrients": {
      "fiber_g": 3.0,
      "sodium_mg": 190,
      "potassium_mg": 290,
      "calcium_mg": 95,
      "iron_mg": 1.1,
      "vitamin_c_mg": 8.0,
      "vitamin_d_mcg": 0.6
    },
    "imageUrl": "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "s09",
    "title": "Berry Applesauce Cups",
    "mealType": "Snack",
    "prepMinutes": 2,
    "cookMinutes": 0,
    "servings": 4,
    "estimatedCost": 8.48,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "No-Cook",
      "Kid-Friendly",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Applesauce Cups",
        "qty": 12,
        "unit": "ct",
        "aisle": "Pantry",
        "price": 4.99,
        "storeBrandPrice": 3.69,
        "snapEligible": true
      },
      {
        "name": "Blueberries",
        "qty": 1,
        "unit": "pint",
        "aisle": "Produce",
        "price": 3.49,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Top chilled applesauce cups with fresh blueberries."
    ],
    "macros": {
      "calories": 180,
      "protein": 7,
      "carbs": 20,
      "fat": 8
    },
    "micronutrients": {
      "fiber_g": 3.0,
      "sodium_mg": 190,
      "potassium_mg": 290,
      "calcium_mg": 95,
      "iron_mg": 1.1,
      "vitamin_c_mg": 8.0,
      "vitamin_d_mcg": 0.6
    },
    "imageUrl": "https://images.unsplash.com/photo-1564355808539-22fda35bed7e?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "s10",
    "title": "Cinnamon Sugar Tortilla Crisps",
    "mealType": "Snack",
    "prepMinutes": 5,
    "cookMinutes": 10,
    "servings": 4,
    "estimatedCost": 4.99,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly",
      "Budget",
      "Toddler-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Flour Tortillas",
        "qty": 6,
        "unit": "ct",
        "aisle": "Bakery",
        "price": 2.5,
        "storeBrandPrice": 1.9,
        "snapEligible": true
      },
      {
        "name": "Cinnamon Sugar Blend",
        "qty": 1,
        "unit": "jar",
        "aisle": "Pantry",
        "price": 2.49,
        "storeBrandPrice": 1.79,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Cut tortillas into wedges, mist with oil, dust with cinnamon sugar, and bake 8\u201310 minutes at 375\u00b0F."
    ],
    "macros": {
      "calories": 180,
      "protein": 7,
      "carbs": 30,
      "fat": 8
    },
    "micronutrients": {
      "fiber_g": 3.0,
      "sodium_mg": 190,
      "potassium_mg": 290,
      "calcium_mg": 95,
      "iron_mg": 1.1,
      "vitamin_c_mg": 8.0,
      "vitamin_d_mcg": 0.6
    },
    "imageUrl": "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "hplc-1",
    "title": "Grilled Chicken & Avocado Lettuce Wraps",
    "mealType": "Lunch",
    "prepMinutes": 10,
    "cookMinutes": 12,
    "servings": 4,
    "estimatedCost": 14.96,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "High-Protein",
      "Low-Carb",
      "High-Protein / Low-Carb"
    ],
    "sourceUrl": "",
    "folder": "High-Protein / Low-Carb",
    "macros": {
      "calories": 340,
      "protein": 38,
      "carbs": 7,
      "fat": 18
    },
    "ingredients": [
      {
        "name": "Boneless Chicken Breast",
        "qty": 1.5,
        "unit": "lb",
        "aisle": "Meat",
        "price": 5.99,
        "storeBrandPrice": 4.99,
        "snapEligible": true
      },
      {
        "name": "Butter Lettuce Heads",
        "qty": 2,
        "unit": "head",
        "aisle": "Produce",
        "price": 3.98,
        "storeBrandPrice": 3.29,
        "snapEligible": true
      },
      {
        "name": "Ripe Avocados",
        "qty": 2,
        "unit": "ct",
        "aisle": "Produce",
        "price": 2.99,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Plain Greek Yogurt",
        "qty": 8,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 2.0,
        "storeBrandPrice": 1.59,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Season chicken breasts with garlic powder, paprika, salt, and pepper.",
      "Grill or pan-sear chicken 5\u20136 minutes per side until internal temp reaches 165\u00b0F; rest and dice.",
      "Wash and separate butter lettuce leaves into cups.",
      "Fill cups with diced chicken, sliced avocado, and a dollop of seasoned Greek yogurt."
    ],
    "micronutrients": {
      "fiber_g": 5.5,
      "sodium_mg": 610,
      "potassium_mg": 540,
      "calcium_mg": 160,
      "iron_mg": 2.8,
      "vitamin_c_mg": 18.5,
      "vitamin_d_mcg": 1.2
    },
    "imageUrl": "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "hplc-2",
    "title": "Bunless Turkey Burger Bowls",
    "mealType": "Dinner",
    "prepMinutes": 10,
    "cookMinutes": 15,
    "servings": 4,
    "estimatedCost": 16.25,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "High-Protein",
      "Low-Carb",
      "High-Protein / Low-Carb"
    ],
    "sourceUrl": "",
    "folder": "High-Protein / Low-Carb",
    "macros": {
      "calories": 390,
      "protein": 36,
      "carbs": 8,
      "fat": 22
    },
    "ingredients": [
      {
        "name": "Ground Turkey (93% Lean)",
        "qty": 1.5,
        "unit": "lb",
        "aisle": "Meat",
        "price": 6.99,
        "storeBrandPrice": 5.79,
        "snapEligible": true
      },
      {
        "name": "Romaine Lettuce Hearts",
        "qty": 1,
        "unit": "bag",
        "aisle": "Produce",
        "price": 3.49,
        "storeBrandPrice": 2.79,
        "snapEligible": true
      },
      {
        "name": "Shredded Cheddar Cheese",
        "qty": 8,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 2.49,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Dill Pickle Chips",
        "qty": 1,
        "unit": "jar",
        "aisle": "Pantry",
        "price": 2.29,
        "storeBrandPrice": 1.69,
        "snapEligible": true
      },
      {
        "name": "Cherry Tomatoes",
        "qty": 1,
        "unit": "pint",
        "aisle": "Produce",
        "price": 2.99,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Brown ground turkey in a skillet with salt, pepper, and onion powder.",
      "Assemble bowls with chopped romaine, warm turkey, cheddar, pickles, and halved cherry tomatoes.",
      "Drizzle with sugar-free burger sauce or mustard."
    ],
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "hplc-3",
    "title": "Egg White & Turkey Sausage Scramble",
    "mealType": "Breakfast",
    "prepMinutes": 5,
    "cookMinutes": 10,
    "servings": 4,
    "estimatedCost": 12.18,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "High-Protein",
      "Low-Carb",
      "High-Protein / Low-Carb",
      "Quick"
    ],
    "sourceUrl": "",
    "folder": "High-Protein / Low-Carb",
    "macros": {
      "calories": 260,
      "protein": 31,
      "carbs": 4,
      "fat": 12
    },
    "ingredients": [
      {
        "name": "Liquid Egg Whites",
        "qty": 32,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 4.99,
        "storeBrandPrice": 3.99,
        "snapEligible": true
      },
      {
        "name": "Turkey Breakfast Sausage",
        "qty": 12,
        "unit": "oz",
        "aisle": "Meat",
        "price": 4.49,
        "storeBrandPrice": 3.49,
        "snapEligible": true
      },
      {
        "name": "Baby Spinach",
        "qty": 6,
        "unit": "oz",
        "aisle": "Produce",
        "price": 2.7,
        "storeBrandPrice": 2.1,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Cook turkey sausage links or crumbles in a nonstick skillet until browned.",
      "Add baby spinach and wilt for 1 minute.",
      "Pour in egg whites and scramble gently until fluffy and set."
    ],
    "micronutrients": {
      "fiber_g": 4.2,
      "sodium_mg": 420,
      "potassium_mg": 480,
      "calcium_mg": 180,
      "iron_mg": 2.4,
      "vitamin_c_mg": 12.0,
      "vitamin_d_mcg": 1.8
    },
    "imageUrl": "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "hplc-4",
    "title": "Garlic Butter Salmon & Roasted Broccoli",
    "mealType": "Dinner",
    "prepMinutes": 10,
    "cookMinutes": 18,
    "servings": 4,
    "estimatedCost": 19.77,
    "budgetFriendly": false,
    "allergens": [],
    "tags": [
      "High-Protein",
      "Low-Carb",
      "High-Protein / Low-Carb"
    ],
    "sourceUrl": "",
    "folder": "High-Protein / Low-Carb",
    "macros": {
      "calories": 410,
      "protein": 35,
      "carbs": 9,
      "fat": 26
    },
    "ingredients": [
      {
        "name": "Salmon Fillets",
        "qty": 1.5,
        "unit": "lb",
        "aisle": "Meat",
        "price": 12.99,
        "storeBrandPrice": 10.99,
        "snapEligible": true
      },
      {
        "name": "Fresh Broccoli Crowns",
        "qty": 1.5,
        "unit": "lb",
        "aisle": "Produce",
        "price": 3.49,
        "storeBrandPrice": 2.79,
        "snapEligible": true
      },
      {
        "name": "Salted Butter",
        "qty": 3,
        "unit": "tbsp",
        "aisle": "Dairy",
        "price": 1.29,
        "storeBrandPrice": 0.99,
        "snapEligible": true
      },
      {
        "name": "Lemon",
        "qty": 1,
        "unit": "ct",
        "aisle": "Produce",
        "price": 0.79,
        "storeBrandPrice": 0.69,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Preheat oven to 400\u00b0F. Toss broccoli florets with olive oil, salt, and pepper on a sheet pan.",
      "Place salmon fillets on the same pan; top with melted butter, garlic, and lemon slices.",
      "Bake 15\u201318 minutes until salmon flakes easily with a fork."
    ],
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "hplc-5",
    "title": "Cottage Cheese & Turkey Roll-Ups",
    "mealType": "Snack",
    "prepMinutes": 5,
    "cookMinutes": 0,
    "servings": 4,
    "estimatedCost": 10.48,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "High-Protein",
      "Low-Carb",
      "High-Protein / Low-Carb",
      "No-Cook"
    ],
    "sourceUrl": "",
    "folder": "High-Protein / Low-Carb",
    "macros": {
      "calories": 190,
      "protein": 24,
      "carbs": 4,
      "fat": 8
    },
    "ingredients": [
      {
        "name": "Deli Turkey Breast",
        "qty": 12,
        "unit": "oz",
        "aisle": "Meat",
        "price": 4.99,
        "storeBrandPrice": 3.99,
        "snapEligible": true
      },
      {
        "name": "Low-Fat Cottage Cheese",
        "qty": 16,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 2.99,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      },
      {
        "name": "Sliced Cucumbers",
        "qty": 1,
        "unit": "ct",
        "aisle": "Produce",
        "price": 0.99,
        "storeBrandPrice": 0.79,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Lay deli turkey slices flat and spread a spoonful of cottage cheese onto each slice.",
      "Place a thin cucumber stick inside and roll tightly to serve."
    ],
    "micronutrients": {
      "fiber_g": 3.0,
      "sodium_mg": 190,
      "potassium_mg": 290,
      "calcium_mg": 95,
      "iron_mg": 1.1,
      "vitamin_c_mg": 8.0,
      "vitamin_d_mcg": 0.6
    },
    "imageUrl": "https://images.unsplash.com/photo-1564355808539-22fda35bed7e?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "tod-1",
    "title": "Soft Banana Oat Mini Pancakes",
    "mealType": "Breakfast",
    "prepMinutes": 5,
    "cookMinutes": 10,
    "servings": 4,
    "estimatedCost": 6.49,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Toddler-Friendly",
      "Kid-Friendly",
      "Soft Food"
    ],
    "sourceUrl": "",
    "folder": "Toddler-Friendly",
    "macros": {
      "calories": 210,
      "protein": 8,
      "carbs": 30,
      "fat": 6
    },
    "ingredients": [
      {
        "name": "Ripe Bananas",
        "qty": 3,
        "unit": "ct",
        "aisle": "Produce",
        "price": 1.29,
        "storeBrandPrice": 1.09,
        "snapEligible": true
      },
      {
        "name": "Large Eggs",
        "qty": 3,
        "unit": "ct",
        "aisle": "Dairy",
        "price": 1.2,
        "storeBrandPrice": 0.99,
        "snapEligible": true
      },
      {
        "name": "Old-Fashioned Oats",
        "qty": 1,
        "unit": "cup",
        "aisle": "Pantry",
        "price": 1.0,
        "storeBrandPrice": 0.75,
        "snapEligible": true
      },
      {
        "name": "Blueberries",
        "qty": 1,
        "unit": "pint",
        "aisle": "Produce",
        "price": 3.0,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Blend bananas, eggs, and oats until smooth (or mash well by hand).",
      "Cook small silver-dollar pancakes on a lightly buttered skillet over low-medium heat, 2 minutes per side.",
      "Serve warm with smashed or halved blueberries for easy toddler gripping."
    ],
    "micronutrients": {
      "fiber_g": 4.2,
      "sodium_mg": 420,
      "potassium_mg": 480,
      "calcium_mg": 180,
      "iron_mg": 2.4,
      "vitamin_c_mg": 12.0,
      "vitamin_d_mcg": 1.8
    },
    "imageUrl": "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "tod-2",
    "title": "Cheesy Hidden-Veggie Pasta Stars",
    "mealType": "Lunch",
    "prepMinutes": 8,
    "cookMinutes": 12,
    "servings": 4,
    "estimatedCost": 9.47,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Toddler-Friendly",
      "Kid-Friendly",
      "Budget"
    ],
    "sourceUrl": "",
    "folder": "Toddler-Friendly",
    "macros": {
      "calories": 290,
      "protein": 13,
      "carbs": 36,
      "fat": 10
    },
    "ingredients": [
      {
        "name": "Small Pasta Shapes (Stars/Shells)",
        "qty": 16,
        "unit": "oz",
        "aisle": "Pantry",
        "price": 1.79,
        "storeBrandPrice": 1.29,
        "snapEligible": true
      },
      {
        "name": "Sweet Peas (Frozen)",
        "qty": 8,
        "unit": "oz",
        "aisle": "Frozen",
        "price": 1.29,
        "storeBrandPrice": 0.99,
        "snapEligible": true
      },
      {
        "name": "Butternut Squash Puree",
        "qty": 1,
        "unit": "can",
        "aisle": "Pantry",
        "price": 2.49,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Shredded Mild Cheddar",
        "qty": 8,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 2.99,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Boil pasta until very tender for toddlers; toss in peas for the last 2 minutes.",
      "Drain and stir in warmed butternut squash puree and mild cheddar until creamy."
    ],
    "micronutrients": {
      "fiber_g": 5.5,
      "sodium_mg": 610,
      "potassium_mg": 540,
      "calcium_mg": 160,
      "iron_mg": 2.8,
      "vitamin_c_mg": 18.5,
      "vitamin_d_mcg": 1.2
    },
    "imageUrl": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "tod-3",
    "title": "Baked Chicken & Sweet Potato Bites",
    "mealType": "Dinner",
    "prepMinutes": 10,
    "cookMinutes": 20,
    "servings": 4,
    "estimatedCost": 10.97,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Toddler-Friendly",
      "Kid-Friendly",
      "Finger Food"
    ],
    "sourceUrl": "",
    "folder": "Toddler-Friendly",
    "macros": {
      "calories": 280,
      "protein": 24,
      "carbs": 22,
      "fat": 10
    },
    "ingredients": [
      {
        "name": "Ground Chicken",
        "qty": 1,
        "unit": "lb",
        "aisle": "Meat",
        "price": 4.99,
        "storeBrandPrice": 4.19,
        "snapEligible": true
      },
      {
        "name": "Sweet Potato",
        "qty": 1,
        "unit": "lb",
        "aisle": "Produce",
        "price": 1.99,
        "storeBrandPrice": 1.49,
        "snapEligible": true
      },
      {
        "name": "Whole Wheat Breadcrumbs",
        "qty": 0.5,
        "unit": "cup",
        "aisle": "Pantry",
        "price": 1.49,
        "storeBrandPrice": 0.99,
        "snapEligible": true
      },
      {
        "name": "Large Egg",
        "qty": 1,
        "unit": "ct",
        "aisle": "Dairy",
        "price": 0.5,
        "storeBrandPrice": 0.4,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Peel, microwave or steam sweet potato until soft, then mash.",
      "Mix mashed sweet potato, ground chicken, egg, and breadcrumbs; roll into soft bite-sized tots.",
      "Bake on a greased sheet pan at 375\u00b0F for 18\u201320 minutes until cooked through and soft."
    ],
    "micronutrients": {
      "fiber_g": 6.0,
      "sodium_mg": 680,
      "potassium_mg": 690,
      "calcium_mg": 210,
      "iron_mg": 3.6,
      "vitamin_c_mg": 22.0,
      "vitamin_d_mcg": 2.1
    },
    "imageUrl": "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "tod-4",
    "title": "Yogurt, Soft Pear & Cheerios Plate",
    "mealType": "Snack",
    "prepMinutes": 3,
    "cookMinutes": 0,
    "servings": 4,
    "estimatedCost": 8.47,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Toddler-Friendly",
      "No-Cook",
      "Quick"
    ],
    "sourceUrl": "",
    "folder": "Toddler-Friendly",
    "macros": {
      "calories": 150,
      "protein": 6,
      "carbs": 22,
      "fat": 4
    },
    "ingredients": [
      {
        "name": "Whole Milk Plain Yogurt",
        "qty": 16,
        "unit": "oz",
        "aisle": "Dairy",
        "price": 2.99,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      },
      {
        "name": "Soft Ripe Pears",
        "qty": 3,
        "unit": "ct",
        "aisle": "Produce",
        "price": 2.99,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Whole Grain O's Cereal",
        "qty": 1,
        "unit": "box",
        "aisle": "Pantry",
        "price": 2.49,
        "storeBrandPrice": 1.79,
        "snapEligible": true
      }
    ],
    "instructions": [
      "Dice ripe pears into small soft toddler-safe bites.",
      "Serve alongside a scoop of whole-milk yogurt and a handful of whole grain O's."
    ],
    "micronutrients": {
      "fiber_g": 3.0,
      "sodium_mg": 190,
      "potassium_mg": 290,
      "calcium_mg": 95,
      "iron_mg": 1.1,
      "vitamin_c_mg": 8.0,
      "vitamin_d_mcg": 0.6
    },
    "imageUrl": "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=800&q=80"
  }
];
