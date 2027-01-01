export interface IngredientOptions {
  src: string
  /** Sample from a photo, center in x/y fractions. */
  focus?: [number, number]
  /** Crop radius as a fraction of the shorter photo edge. */
  radius?: number
  count?: number
  /** Tile diameter in fractions of the shorter field edge. */
  size?: number
  spread?: number
  tilt?: number
  wobble?: number
  stagger?: number
  open?: boolean
}
export interface IngredientController {
  set(open?: boolean, animate?: boolean): void
  destroy(): void
}
export declare function ingredientField(host: HTMLElement, options: IngredientOptions): IngredientController
