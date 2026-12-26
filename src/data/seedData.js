export const THEME_PRESETS = [
  {
    id: 'ntb-dev',
    name: 'NTB Development',
    bg: '#08101C',
    surface: '#0F1B2D',
    card: '#15253D',
    accent: '#00B4D8',
    accentText: '#04121E',
    light: false,
  },
  {
    id: 'midnight-violet',
    name: 'Midnight Violet',
    bg: '#0B0B14',
    surface: '#141426',
    card: '#1B1B33',
    accent: '#8B5CF6',
    accentText: '#FFFFFF',
    light: false,
  },
  {
    id: 'fresh-kitchen',
    name: 'Fresh Kitchen',
    bg: '#0B140F',
    surface: '#122119',
    card: '#1A2E23',
    accent: '#22C55E',
    accentText: '#052E16',
    light: false,
  },
  {
    id: 'warm-harvest',
    name: 'Warm Harvest',
    bg: '#160F0A',
    surface: '#211710',
    card: '#2E2016',
    accent: '#F59E0B',
    accentText: '#1A130D',
    light: false,
  },
  {
    id: 'clean-light',
    name: 'Clean Light',
    bg: '#F1F5F9',
    surface: '#FFFFFF',
    card: '#F8FAFC',
    accent: '#0284C7',
    accentText: '#FFFFFF',
    light: true,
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

export const DEFAULT_FOLDERS = ['Favorites', 'Pinterest', 'Quick Weeknights', 'Budget Meals'];

export const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const MEAL_SLOTS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

export const RECIPE_POOL = [
  {
    "id": "b01",
    "title": "Sheet-Pan Pancakes & Apples",
    "mealType": "Breakfast",
    "prepMinutes": 15,
    "estimatedCost": 14.98,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Pancakes",
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Pancake Mix (32 oz)",
        "qty": "1 box",
        "aisle": "Pantry",
        "price": 3.5,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Gala Apples",
        "qty": "3 lb bag",
        "aisle": "Produce",
        "price": 3.99,
        "storeBrandPrice": 3.29,
        "snapEligible": true
      },
      {
        "name": "Large Eggs",
        "qty": "12 ct",
        "aisle": "Dairy",
        "price": 3.2,
        "storeBrandPrice": 2.89,
        "snapEligible": true
      },
      {
        "name": "Maple Syrup",
        "qty": "12 oz",
        "aisle": "Pantry",
        "price": 4.29,
        "storeBrandPrice": 3.19,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "b02",
    "title": "Scrambled Eggs & Buttered Toast",
    "mealType": "Breakfast",
    "prepMinutes": 10,
    "estimatedCost": 10.68,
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
        "qty": "12 ct",
        "aisle": "Dairy",
        "price": 3.2,
        "storeBrandPrice": 2.89,
        "snapEligible": true
      },
      {
        "name": "Whole Wheat Bread",
        "qty": "1 loaf",
        "aisle": "Bakery",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Salted Butter",
        "qty": "1 lb",
        "aisle": "Dairy",
        "price": 4.49,
        "storeBrandPrice": 3.69,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "b03",
    "title": "Berry Yogurt Parfaits",
    "mealType": "Breakfast",
    "prepMinutes": 5,
    "estimatedCost": 12.47,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Quick",
      "No-Cook"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Vanilla Greek Yogurt",
        "qty": "32 oz",
        "aisle": "Dairy",
        "price": 4.99,
        "storeBrandPrice": 3.99,
        "snapEligible": true
      },
      {
        "name": "Strawberries",
        "qty": "1 lb",
        "aisle": "Produce",
        "price": 3.49,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      },
      {
        "name": "Honey Oat Granola",
        "qty": "1 bag",
        "aisle": "Pantry",
        "price": 3.99,
        "storeBrandPrice": 2.89,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "b04",
    "title": "Breakfast Sausage & Cheese Biscuits",
    "mealType": "Breakfast",
    "prepMinutes": 20,
    "estimatedCost": 10.77,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Refrigerated Biscuits",
        "qty": "8 ct",
        "aisle": "Dairy",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Breakfast Sausage Patties",
        "qty": "12 oz",
        "aisle": "Meat",
        "price": 4.49,
        "storeBrandPrice": 3.49,
        "snapEligible": true
      },
      {
        "name": "Cheddar Cheese Slices",
        "qty": "12 ct",
        "aisle": "Dairy",
        "price": 3.29,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "b05",
    "title": "Cinnamon Apple Oatmeal Bowls",
    "mealType": "Breakfast",
    "prepMinutes": 10,
    "estimatedCost": 10.27,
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
        "qty": "42 oz",
        "aisle": "Pantry",
        "price": 3.99,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      },
      {
        "name": "Gala Apples",
        "qty": "3 lb bag",
        "aisle": "Produce",
        "price": 3.99,
        "storeBrandPrice": 3.29,
        "snapEligible": true
      },
      {
        "name": "Brown Sugar",
        "qty": "1 bag",
        "aisle": "Pantry",
        "price": 2.29,
        "storeBrandPrice": 1.69,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "b06",
    "title": "Ham & Cheese Breakfast Burritos",
    "mealType": "Breakfast",
    "prepMinutes": 15,
    "estimatedCost": 15.17,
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
        "qty": "10 ct",
        "aisle": "Bakery",
        "price": 3.49,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Large Eggs",
        "qty": "12 ct",
        "aisle": "Dairy",
        "price": 3.2,
        "storeBrandPrice": 2.89,
        "snapEligible": true
      },
      {
        "name": "Deli Ham",
        "qty": "8 oz",
        "aisle": "Meat",
        "price": 3.99,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      },
      {
        "name": "Shredded Cheddar Cheese",
        "qty": "16 oz",
        "aisle": "Dairy",
        "price": 4.49,
        "storeBrandPrice": 3.49,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "b07",
    "title": "French Toast Sticks & Syrup",
    "mealType": "Breakfast",
    "prepMinutes": 15,
    "estimatedCost": 9.98,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Texas Toast Bread",
        "qty": "1 loaf",
        "aisle": "Bakery",
        "price": 3.29,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Large Eggs",
        "qty": "12 ct",
        "aisle": "Dairy",
        "price": 3.2,
        "storeBrandPrice": 2.89,
        "snapEligible": true
      },
      {
        "name": "Whole Milk",
        "qty": "1 gal",
        "aisle": "Dairy",
        "price": 3.49,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "b08",
    "title": "Peanut Butter Banana Toast",
    "mealType": "Breakfast",
    "prepMinutes": 5,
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
        "qty": "1 loaf",
        "aisle": "Bakery",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Creamy Peanut Butter",
        "qty": "16 oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Bananas",
        "qty": "1 bunch",
        "aisle": "Produce",
        "price": 1.5,
        "storeBrandPrice": 1.29,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "b09",
    "title": "Bagels & Cream Cheese Platter",
    "mealType": "Breakfast",
    "prepMinutes": 5,
    "estimatedCost": 9.97,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Quick",
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Plain Bagels",
        "qty": "6 ct",
        "aisle": "Bakery",
        "price": 3.49,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Cream Cheese",
        "qty": "8 oz",
        "aisle": "Dairy",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Strawberries",
        "qty": "1 lb",
        "aisle": "Produce",
        "price": 3.49,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "b10",
    "title": "Potato & Egg Breakfast Skillet",
    "mealType": "Breakfast",
    "prepMinutes": 25,
    "estimatedCost": 9.18,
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
        "qty": "28 oz",
        "aisle": "Frozen",
        "price": 3.49,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Large Eggs",
        "qty": "12 ct",
        "aisle": "Dairy",
        "price": 3.2,
        "storeBrandPrice": 2.89,
        "snapEligible": true
      },
      {
        "name": "Shredded Cheddar Cheese",
        "qty": "8 oz",
        "aisle": "Dairy",
        "price": 2.49,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "b11",
    "title": "Blueberry Muffin & Fruit Morning",
    "mealType": "Breakfast",
    "prepMinutes": 20,
    "estimatedCost": 6.49,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Blueberry Muffin Mix",
        "qty": "2 boxes",
        "aisle": "Pantry",
        "price": 3.0,
        "storeBrandPrice": 2.2,
        "snapEligible": true
      },
      {
        "name": "Fresh Blueberries",
        "qty": "1 pint",
        "aisle": "Produce",
        "price": 3.49,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "b12",
    "title": "Egg & Veggie Muffin Cups",
    "mealType": "Breakfast",
    "prepMinutes": 25,
    "estimatedCost": 8.68,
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
        "qty": "12 ct",
        "aisle": "Dairy",
        "price": 3.2,
        "storeBrandPrice": 2.89,
        "snapEligible": true
      },
      {
        "name": "Baby Spinach",
        "qty": "8 oz",
        "aisle": "Produce",
        "price": 2.99,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      },
      {
        "name": "Colby Jack Cheese",
        "qty": "8 oz",
        "aisle": "Dairy",
        "price": 2.49,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "l01",
    "title": "Chicken & Cheese Quesadillas",
    "mealType": "Lunch",
    "prepMinutes": 15,
    "estimatedCost": 14.97,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Cheese Quesadillas",
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Flour Tortillas",
        "qty": "20 ct",
        "aisle": "Bakery",
        "price": 3.99,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      },
      {
        "name": "Colby Jack Shredded Cheese",
        "qty": "16 oz",
        "aisle": "Dairy",
        "price": 4.49,
        "storeBrandPrice": 3.49,
        "snapEligible": true
      },
      {
        "name": "Rotisserie or Cooked Chicken",
        "qty": "1 lb",
        "aisle": "Meat",
        "price": 6.49,
        "storeBrandPrice": 5.49,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "l02",
    "title": "Turkey & Cheddar Deli Wraps",
    "mealType": "Lunch",
    "prepMinutes": 10,
    "estimatedCost": 15.26,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Quick",
      "No-Cook"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Flour Tortillas",
        "qty": "10 ct",
        "aisle": "Bakery",
        "price": 3.49,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Deli Turkey Breast",
        "qty": "16 oz",
        "aisle": "Meat",
        "price": 5.99,
        "storeBrandPrice": 4.49,
        "snapEligible": true
      },
      {
        "name": "Cheddar Cheese Slices",
        "qty": "12 ct",
        "aisle": "Dairy",
        "price": 3.29,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Shredded Lettuce",
        "qty": "1 bag",
        "aisle": "Produce",
        "price": 2.49,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "l03",
    "title": "Grilled Cheese & Tomato Soup",
    "mealType": "Lunch",
    "prepMinutes": 15,
    "estimatedCost": 8.28,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly",
      "Budget"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "White Sandwich Bread",
        "qty": "1 loaf",
        "aisle": "Bakery",
        "price": 2.49,
        "storeBrandPrice": 1.59,
        "snapEligible": true
      },
      {
        "name": "American Cheese Slices",
        "qty": "16 ct",
        "aisle": "Dairy",
        "price": 3.29,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      },
      {
        "name": "Tomato Soup",
        "qty": "2 cans",
        "aisle": "Pantry",
        "price": 2.5,
        "storeBrandPrice": 1.8,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "l04",
    "title": "Ham & Swiss Sliders",
    "mealType": "Lunch",
    "prepMinutes": 20,
    "estimatedCost": 11.97,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Hawaiian Sweet Rolls",
        "qty": "12 ct",
        "aisle": "Bakery",
        "price": 3.99,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      },
      {
        "name": "Deli Ham",
        "qty": "12 oz",
        "aisle": "Meat",
        "price": 4.99,
        "storeBrandPrice": 3.99,
        "snapEligible": true
      },
      {
        "name": "Swiss Cheese Slices",
        "qty": "8 ct",
        "aisle": "Dairy",
        "price": 2.99,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "l05",
    "title": "Easy Mac & Cheese + Carrots",
    "mealType": "Lunch",
    "prepMinutes": 15,
    "estimatedCost": 7.98,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Mac & Cheese",
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Mac & Cheese Box",
        "qty": "2 boxes",
        "aisle": "Pantry",
        "price": 3.0,
        "storeBrandPrice": 1.98,
        "snapEligible": true
      },
      {
        "name": "Baby Carrots",
        "qty": "1 lb bag",
        "aisle": "Produce",
        "price": 1.99,
        "storeBrandPrice": 1.49,
        "snapEligible": true
      },
      {
        "name": "Ranch Dressing",
        "qty": "16 oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "l06",
    "title": "Mini English Muffin Pizzas",
    "mealType": "Lunch",
    "prepMinutes": 15,
    "estimatedCost": 9.97,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "English Muffins",
        "qty": "6 ct",
        "aisle": "Bakery",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Pizza Sauce",
        "qty": "1 jar",
        "aisle": "Pantry",
        "price": 2.49,
        "storeBrandPrice": 1.79,
        "snapEligible": true
      },
      {
        "name": "Mozzarella Cheese",
        "qty": "16 oz",
        "aisle": "Dairy",
        "price": 4.49,
        "storeBrandPrice": 3.49,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "l07",
    "title": "Chicken Caesar Salad Bowls",
    "mealType": "Lunch",
    "prepMinutes": 10,
    "estimatedCost": 14.96,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Quick"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Romaine Lettuce",
        "qty": "2 heads",
        "aisle": "Produce",
        "price": 3.49,
        "storeBrandPrice": 2.79,
        "snapEligible": true
      },
      {
        "name": "Cooked Chicken Strips",
        "qty": "12 oz",
        "aisle": "Meat",
        "price": 5.99,
        "storeBrandPrice": 4.99,
        "snapEligible": true
      },
      {
        "name": "Caesar Dressing",
        "qty": "12 oz",
        "aisle": "Pantry",
        "price": 3.29,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      },
      {
        "name": "Croutons",
        "qty": "1 bag",
        "aisle": "Pantry",
        "price": 2.19,
        "storeBrandPrice": 1.49,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "l08",
    "title": "PB&J Uncrustables-Style Boxes",
    "mealType": "Lunch",
    "prepMinutes": 10,
    "estimatedCost": 8.77,
    "budgetFriendly": true,
    "allergens": [
      "Peanuts"
    ],
    "tags": [
      "Quick",
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Whole Wheat Bread",
        "qty": "1 loaf",
        "aisle": "Bakery",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Creamy Peanut Butter",
        "qty": "16 oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Strawberry Jelly",
        "qty": "18 oz",
        "aisle": "Pantry",
        "price": 2.79,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "l09",
    "title": "Bean & Cheese Nacho Trays",
    "mealType": "Lunch",
    "prepMinutes": 12,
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
        "qty": "1 bag",
        "aisle": "Pantry",
        "price": 3.49,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      },
      {
        "name": "Refried Beans",
        "qty": "2 cans",
        "aisle": "Pantry",
        "price": 2.6,
        "storeBrandPrice": 1.98,
        "snapEligible": true
      },
      {
        "name": "Shredded Cheddar Cheese",
        "qty": "16 oz",
        "aisle": "Dairy",
        "price": 4.49,
        "storeBrandPrice": 3.49,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "l10",
    "title": "Chicken Noodle Soup & Crackers",
    "mealType": "Lunch",
    "prepMinutes": 12,
    "estimatedCost": 7.49,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Warm",
      "Budget"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Chicken Noodle Soup",
        "qty": "3 cans",
        "aisle": "Pantry",
        "price": 4.5,
        "storeBrandPrice": 3.0,
        "snapEligible": true
      },
      {
        "name": "Saltine Crackers",
        "qty": "1 box",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "l11",
    "title": "Tuna Salad & Crackers",
    "mealType": "Lunch",
    "prepMinutes": 10,
    "estimatedCost": 10.73,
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
        "qty": "3 cans",
        "aisle": "Pantry",
        "price": 3.75,
        "storeBrandPrice": 2.97,
        "snapEligible": true
      },
      {
        "name": "Mayonnaise",
        "qty": "15 oz",
        "aisle": "Pantry",
        "price": 3.49,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Ritz-Style Crackers",
        "qty": "1 box",
        "aisle": "Pantry",
        "price": 3.49,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "l12",
    "title": "Pizza Pinwheels",
    "mealType": "Lunch",
    "prepMinutes": 15,
    "estimatedCost": 9.97,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Flour Tortillas",
        "qty": "10 ct",
        "aisle": "Bakery",
        "price": 3.49,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Pepperoni Slices",
        "qty": "6 oz",
        "aisle": "Meat",
        "price": 3.99,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      },
      {
        "name": "Mozzarella Cheese",
        "qty": "8 oz",
        "aisle": "Dairy",
        "price": 2.49,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "l13",
    "title": "DIY Lunchable Snack Plates",
    "mealType": "Lunch",
    "prepMinutes": 5,
    "estimatedCost": 13.26,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "No-Cook",
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Deli Turkey Breast",
        "qty": "8 oz",
        "aisle": "Meat",
        "price": 3.99,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      },
      {
        "name": "Colby Jack Cheese Cubes",
        "qty": "8 oz",
        "aisle": "Dairy",
        "price": 3.29,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Crackers",
        "qty": "1 box",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Green Grapes",
        "qty": "1 lb",
        "aisle": "Produce",
        "price": 2.99,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "d01",
    "title": "Sheet-Pan Chicken Fajita Bowls",
    "mealType": "Dinner",
    "prepMinutes": 25,
    "estimatedCost": 21.0,
    "budgetFriendly": false,
    "allergens": [],
    "tags": [
      "Tacos",
      "Sheet-Pan Meals"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Boneless Chicken Breast",
        "qty": "2.5 lb",
        "aisle": "Meat",
        "price": 8.5,
        "storeBrandPrice": 7.2,
        "snapEligible": true
      },
      {
        "name": "Long-Grain White Rice",
        "qty": "2 lb",
        "aisle": "Pantry",
        "price": 2.4,
        "storeBrandPrice": 1.85,
        "snapEligible": true
      },
      {
        "name": "Shredded Cheddar Cheese",
        "qty": "16 oz",
        "aisle": "Dairy",
        "price": 4.5,
        "storeBrandPrice": 3.49,
        "snapEligible": true
      },
      {
        "name": "Canned Black Beans",
        "qty": "2 cans",
        "aisle": "Pantry",
        "price": 2.6,
        "storeBrandPrice": 1.98,
        "snapEligible": true
      },
      {
        "name": "Tortillas",
        "qty": "10 ct",
        "aisle": "Bakery",
        "price": 3.0,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "d02",
    "title": "One-Pot Baked Ziti & Garlic Bread",
    "mealType": "Dinner",
    "prepMinutes": 30,
    "estimatedCost": 16.4,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Pasta",
      "Budget"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Ziti Pasta",
        "qty": "2 boxes",
        "aisle": "Pantry",
        "price": 3.2,
        "storeBrandPrice": 2.5,
        "snapEligible": true
      },
      {
        "name": "Marinara Sauce",
        "qty": "2 jars",
        "aisle": "Pantry",
        "price": 5.4,
        "storeBrandPrice": 3.98,
        "snapEligible": true
      },
      {
        "name": "Mozzarella Cheese",
        "qty": "16 oz",
        "aisle": "Dairy",
        "price": 4.8,
        "storeBrandPrice": 3.79,
        "snapEligible": true
      },
      {
        "name": "Frozen Garlic Bread",
        "qty": "1 loaf",
        "aisle": "Frozen",
        "price": 3.0,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "d03",
    "title": "Build-Your-Own Turkey Tacos",
    "mealType": "Dinner",
    "prepMinutes": 20,
    "estimatedCost": 18.75,
    "budgetFriendly": false,
    "allergens": [],
    "tags": [
      "Tacos",
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Ground Turkey",
        "qty": "2 lb",
        "aisle": "Meat",
        "price": 8.98,
        "storeBrandPrice": 7.49,
        "snapEligible": true
      },
      {
        "name": "Taco Seasoning Packet",
        "qty": "2 ct",
        "aisle": "Pantry",
        "price": 2.0,
        "storeBrandPrice": 1.29,
        "snapEligible": true
      },
      {
        "name": "Hard Taco Shells",
        "qty": "18 ct",
        "aisle": "Pantry",
        "price": 3.29,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Shredded Lettuce",
        "qty": "1 bag",
        "aisle": "Produce",
        "price": 2.49,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Sour Cream",
        "qty": "16 oz",
        "aisle": "Dairy",
        "price": 1.99,
        "storeBrandPrice": 1.59,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "d04",
    "title": "Spaghetti & Meatballs",
    "mealType": "Dinner",
    "prepMinutes": 25,
    "estimatedCost": 14.86,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Pasta",
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Spaghetti Pasta",
        "qty": "16 oz",
        "aisle": "Pantry",
        "price": 1.59,
        "storeBrandPrice": 1.19,
        "snapEligible": true
      },
      {
        "name": "Frozen Meatballs",
        "qty": "28 oz",
        "aisle": "Frozen",
        "price": 6.99,
        "storeBrandPrice": 5.49,
        "snapEligible": true
      },
      {
        "name": "Marinara Sauce",
        "qty": "24 oz",
        "aisle": "Pantry",
        "price": 2.79,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Parmesan Cheese",
        "qty": "8 oz",
        "aisle": "Dairy",
        "price": 3.49,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "d05",
    "title": "Crispy Chicken Strips & Potato Wedges",
    "mealType": "Dinner",
    "prepMinutes": 30,
    "estimatedCost": 13.27,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Chicken Strips",
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Frozen Chicken Strips",
        "qty": "25 oz",
        "aisle": "Frozen",
        "price": 8.49,
        "storeBrandPrice": 6.99,
        "snapEligible": true
      },
      {
        "name": "Russet Potatoes",
        "qty": "3 lb",
        "aisle": "Produce",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      },
      {
        "name": "Frozen Green Beans",
        "qty": "16 oz",
        "aisle": "Frozen",
        "price": 1.79,
        "storeBrandPrice": 1.29,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "d06",
    "title": "Slow Cooker Pulled Pork Sandwiches",
    "mealType": "Dinner",
    "prepMinutes": 15,
    "estimatedCost": 14.97,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Slow Cooker"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Pork Shoulder Roast",
        "qty": "3 lb",
        "aisle": "Meat",
        "price": 9.99,
        "storeBrandPrice": 8.49,
        "snapEligible": true
      },
      {
        "name": "BBQ Sauce",
        "qty": "18 oz",
        "aisle": "Pantry",
        "price": 2.49,
        "storeBrandPrice": 1.79,
        "snapEligible": true
      },
      {
        "name": "Hamburger Buns",
        "qty": "8 ct",
        "aisle": "Bakery",
        "price": 2.49,
        "storeBrandPrice": 1.69,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "d07",
    "title": "Creamy Chicken Alfredo",
    "mealType": "Dinner",
    "prepMinutes": 25,
    "estimatedCost": 15.75,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Pasta"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Fettuccine Pasta",
        "qty": "16 oz",
        "aisle": "Pantry",
        "price": 1.79,
        "storeBrandPrice": 1.29,
        "snapEligible": true
      },
      {
        "name": "Boneless Chicken Breast",
        "qty": "1.5 lb",
        "aisle": "Meat",
        "price": 5.99,
        "storeBrandPrice": 4.99,
        "snapEligible": true
      },
      {
        "name": "Alfredo Sauce",
        "qty": "2 jars",
        "aisle": "Pantry",
        "price": 5.98,
        "storeBrandPrice": 4.48,
        "snapEligible": true
      },
      {
        "name": "Frozen Broccoli Florets",
        "qty": "16 oz",
        "aisle": "Frozen",
        "price": 1.99,
        "storeBrandPrice": 1.49,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "d08",
    "title": "Beef & Broccoli Rice Bowls",
    "mealType": "Dinner",
    "prepMinutes": 25,
    "estimatedCost": 15.76,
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
        "qty": "1.5 lb",
        "aisle": "Meat",
        "price": 7.49,
        "storeBrandPrice": 6.29,
        "snapEligible": true
      },
      {
        "name": "Frozen Broccoli Florets",
        "qty": "24 oz",
        "aisle": "Frozen",
        "price": 2.79,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      },
      {
        "name": "Soy Sauce",
        "qty": "10 oz",
        "aisle": "Pantry",
        "price": 2.49,
        "storeBrandPrice": 1.69,
        "snapEligible": true
      },
      {
        "name": "Jasmine Rice",
        "qty": "2 lb",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "d09",
    "title": "Cheeseburger Sliders & Tater Tots",
    "mealType": "Dinner",
    "prepMinutes": 25,
    "estimatedCost": 17.46,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Ground Beef",
        "qty": "1.5 lb",
        "aisle": "Meat",
        "price": 7.49,
        "storeBrandPrice": 6.29,
        "snapEligible": true
      },
      {
        "name": "Slider Buns",
        "qty": "12 ct",
        "aisle": "Bakery",
        "price": 3.49,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "American Cheese Slices",
        "qty": "12 ct",
        "aisle": "Dairy",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      },
      {
        "name": "Frozen Tater Tots",
        "qty": "32 oz",
        "aisle": "Frozen",
        "price": 3.49,
        "storeBrandPrice": 2.69,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "d10",
    "title": "Honey Mustard Baked Chicken & Rice",
    "mealType": "Dinner",
    "prepMinutes": 35,
    "estimatedCost": 12.38,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Sheet-Pan Meals"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Chicken Thighs",
        "qty": "2.5 lb",
        "aisle": "Meat",
        "price": 6.99,
        "storeBrandPrice": 5.49,
        "snapEligible": true
      },
      {
        "name": "Honey Mustard Dressing",
        "qty": "12 oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "White Rice",
        "qty": "2 lb",
        "aisle": "Pantry",
        "price": 2.4,
        "storeBrandPrice": 1.85,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "d11",
    "title": "Homemade Pepperoni Flatbread Pizzas",
    "mealType": "Dinner",
    "prepMinutes": 20,
    "estimatedCost": 15.96,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Naan or Flatbread",
        "qty": "4 ct",
        "aisle": "Bakery",
        "price": 4.99,
        "storeBrandPrice": 3.99,
        "snapEligible": true
      },
      {
        "name": "Pizza Sauce",
        "qty": "1 jar",
        "aisle": "Pantry",
        "price": 2.49,
        "storeBrandPrice": 1.79,
        "snapEligible": true
      },
      {
        "name": "Mozzarella Cheese",
        "qty": "16 oz",
        "aisle": "Dairy",
        "price": 4.49,
        "storeBrandPrice": 3.49,
        "snapEligible": true
      },
      {
        "name": "Pepperoni Slices",
        "qty": "6 oz",
        "aisle": "Meat",
        "price": 3.99,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "d12",
    "title": "Taco Mac & Cheese Skillet",
    "mealType": "Dinner",
    "prepMinutes": 25,
    "estimatedCost": 8.99,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Tacos",
      "Mac & Cheese"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Ground Beef",
        "qty": "1 lb",
        "aisle": "Meat",
        "price": 4.99,
        "storeBrandPrice": 4.19,
        "snapEligible": true
      },
      {
        "name": "Mac & Cheese Box",
        "qty": "2 boxes",
        "aisle": "Pantry",
        "price": 3.0,
        "storeBrandPrice": 1.98,
        "snapEligible": true
      },
      {
        "name": "Taco Seasoning Packet",
        "qty": "1 ct",
        "aisle": "Pantry",
        "price": 1.0,
        "storeBrandPrice": 0.69,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "d13",
    "title": "Teriyaki Chicken & Veggie Stir Fry",
    "mealType": "Dinner",
    "prepMinutes": 25,
    "estimatedCost": 13.27,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Grilled Chicken"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Boneless Chicken Breast",
        "qty": "2 lb",
        "aisle": "Meat",
        "price": 7.49,
        "storeBrandPrice": 6.29,
        "snapEligible": true
      },
      {
        "name": "Teriyaki Sauce",
        "qty": "12 oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      },
      {
        "name": "Frozen Stir-Fry Veggies",
        "qty": "20 oz",
        "aisle": "Frozen",
        "price": 2.79,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "d14",
    "title": "Chili & Cornbread Night",
    "mealType": "Dinner",
    "prepMinutes": 35,
    "estimatedCost": 11.49,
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
        "name": "Ground Beef",
        "qty": "1 lb",
        "aisle": "Meat",
        "price": 4.99,
        "storeBrandPrice": 4.19,
        "snapEligible": true
      },
      {
        "name": "Kidney & Chili Beans",
        "qty": "2 cans",
        "aisle": "Pantry",
        "price": 2.5,
        "storeBrandPrice": 1.98,
        "snapEligible": true
      },
      {
        "name": "Diced Tomatoes",
        "qty": "2 cans",
        "aisle": "Pantry",
        "price": 2.5,
        "storeBrandPrice": 1.98,
        "snapEligible": true
      },
      {
        "name": "Cornbread Muffin Mix",
        "qty": "2 boxes",
        "aisle": "Pantry",
        "price": 1.5,
        "storeBrandPrice": 1.18,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "d15",
    "title": "Baked Tilapia, Lemon Rice & Peas",
    "mealType": "Dinner",
    "prepMinutes": 25,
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
        "qty": "2 lb",
        "aisle": "Frozen",
        "price": 8.99,
        "storeBrandPrice": 7.49,
        "snapEligible": true
      },
      {
        "name": "Long-Grain White Rice",
        "qty": "2 lb",
        "aisle": "Pantry",
        "price": 2.4,
        "storeBrandPrice": 1.85,
        "snapEligible": true
      },
      {
        "name": "Frozen Sweet Peas",
        "qty": "16 oz",
        "aisle": "Frozen",
        "price": 1.79,
        "storeBrandPrice": 1.29,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "s01",
    "title": "Apple Slices, Cheese & Pretzels",
    "mealType": "Snack",
    "prepMinutes": 5,
    "estimatedCost": 11.27,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Apple Slices",
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Gala Apples",
        "qty": "3 lb bag",
        "aisle": "Produce",
        "price": 3.99,
        "storeBrandPrice": 3.29,
        "snapEligible": true
      },
      {
        "name": "String Cheese",
        "qty": "12 ct",
        "aisle": "Dairy",
        "price": 4.29,
        "storeBrandPrice": 3.29,
        "snapEligible": true
      },
      {
        "name": "Mini Pretzels",
        "qty": "16 oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "s02",
    "title": "Homemade Popcorn Bowls",
    "mealType": "Snack",
    "prepMinutes": 5,
    "estimatedCost": 7.48,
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
        "qty": "32 oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      },
      {
        "name": "Salted Butter",
        "qty": "1 lb",
        "aisle": "Dairy",
        "price": 4.49,
        "storeBrandPrice": 3.69,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "s03",
    "title": "Carrots, Cucumbers & Ranch Dip",
    "mealType": "Snack",
    "prepMinutes": 5,
    "estimatedCost": 6.48,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "No-Cook"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Baby Carrots",
        "qty": "1 lb",
        "aisle": "Produce",
        "price": 1.99,
        "storeBrandPrice": 1.49,
        "snapEligible": true
      },
      {
        "name": "Cucumbers",
        "qty": "2 ct",
        "aisle": "Produce",
        "price": 1.5,
        "storeBrandPrice": 1.2,
        "snapEligible": true
      },
      {
        "name": "Ranch Dressing",
        "qty": "16 oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "s04",
    "title": "Strawberry Banana Smoothies",
    "mealType": "Snack",
    "prepMinutes": 5,
    "estimatedCost": 9.28,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Frozen Strawberries",
        "qty": "16 oz",
        "aisle": "Frozen",
        "price": 3.49,
        "storeBrandPrice": 2.69,
        "snapEligible": true
      },
      {
        "name": "Bananas",
        "qty": "1 bunch",
        "aisle": "Produce",
        "price": 1.5,
        "storeBrandPrice": 1.29,
        "snapEligible": true
      },
      {
        "name": "Vanilla Yogurt",
        "qty": "32 oz",
        "aisle": "Dairy",
        "price": 4.29,
        "storeBrandPrice": 3.29,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "s05",
    "title": "Goldfish & Grape Cups",
    "mealType": "Snack",
    "prepMinutes": 3,
    "estimatedCost": 9.98,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "No-Cook",
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Cheddar Fish Crackers",
        "qty": "1 carton",
        "aisle": "Pantry",
        "price": 4.99,
        "storeBrandPrice": 3.49,
        "snapEligible": true
      },
      {
        "name": "Seedless Grapes",
        "qty": "2 lb",
        "aisle": "Produce",
        "price": 4.99,
        "storeBrandPrice": 3.99,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "s06",
    "title": "Tortilla Chips & Mild Salsa",
    "mealType": "Snack",
    "prepMinutes": 2,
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
        "qty": "1 bag",
        "aisle": "Pantry",
        "price": 3.49,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      },
      {
        "name": "Mild Salsa",
        "qty": "16 oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "s07",
    "title": "Ants on a Log (Celery & PB)",
    "mealType": "Snack",
    "prepMinutes": 5,
    "estimatedCost": 8.27,
    "budgetFriendly": true,
    "allergens": [
      "Peanuts"
    ],
    "tags": [
      "No-Cook"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Celery Stalks",
        "qty": "1 bag",
        "aisle": "Produce",
        "price": 2.29,
        "storeBrandPrice": 1.79,
        "snapEligible": true
      },
      {
        "name": "Creamy Peanut Butter",
        "qty": "16 oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 1.99,
        "snapEligible": true
      },
      {
        "name": "Raisins",
        "qty": "12 oz",
        "aisle": "Pantry",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "s08",
    "title": "Cheese Cubes & Club Crackers",
    "mealType": "Snack",
    "prepMinutes": 3,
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
        "qty": "8 oz",
        "aisle": "Dairy",
        "price": 2.99,
        "storeBrandPrice": 2.19,
        "snapEligible": true
      },
      {
        "name": "Club Crackers",
        "qty": "1 box",
        "aisle": "Pantry",
        "price": 3.49,
        "storeBrandPrice": 2.29,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "s09",
    "title": "Berry Applesauce Pouches",
    "mealType": "Snack",
    "prepMinutes": 2,
    "estimatedCost": 8.48,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "No-Cook",
      "Kid-Friendly"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Applesauce Cups",
        "qty": "12 ct",
        "aisle": "Pantry",
        "price": 4.99,
        "storeBrandPrice": 3.69,
        "snapEligible": true
      },
      {
        "name": "Blueberries",
        "qty": "1 pint",
        "aisle": "Produce",
        "price": 3.49,
        "storeBrandPrice": 2.99,
        "snapEligible": true
      }
    ]
  },
  {
    "id": "s10",
    "title": "Cinnamon Sugar Tortilla Crisps",
    "mealType": "Snack",
    "prepMinutes": 12,
    "estimatedCost": 5.98,
    "budgetFriendly": true,
    "allergens": [],
    "tags": [
      "Kid-Friendly",
      "Budget"
    ],
    "sourceUrl": "",
    "folder": "All Recipes",
    "ingredients": [
      {
        "name": "Flour Tortillas",
        "qty": "10 ct",
        "aisle": "Bakery",
        "price": 3.49,
        "storeBrandPrice": 2.49,
        "snapEligible": true
      },
      {
        "name": "Cinnamon Sugar Blend",
        "qty": "1 jar",
        "aisle": "Pantry",
        "price": 2.49,
        "storeBrandPrice": 1.79,
        "snapEligible": true
      }
    ]
  }
];
