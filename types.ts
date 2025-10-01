
// FIX: Switched from `interface` to `type` for all type definitions.
// This can resolve subtle tooling/compiler issues and provides more consistent
// type declarations throughout the file, while being functionally equivalent for this use case.
export type MacroNutrient = {
  grams: number;
  calories: number;
};

export type Macros = {
  protein: MacroNutrient;
  carbohydrates: MacroNutrient;
  fat: MacroNutrient;
};

export type CalorieInfo = {
  foodName: string;
  totalCalories: number;
  macros: Macros;
};

export type CalorieError = {
  error: string;
};

export type AnalysisResult = CalorieInfo | CalorieError;
