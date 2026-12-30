export type Category = "Outerwear" | "Tailoring" | "Knitwear" | "Shirts" | "Dresses";
export type CollectionId = "new-arrivals" | "essential" | "modern-classics" | "outerwear-edit";

export interface Colour {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  department: "Women" | "Men";
  collections: CollectionId[];
  price: number;
  /** The first colour is the one shown in the photographs. */
  colours: Colour[];
  sizes: string[];
  soldOut?: string[];
  images: string[];
  summary: string;
  description: string;
  fabric: string;
  details: string[];
  care: string;
}

export interface Collection {
  id: CollectionId;
  name: string;
  intro: string;
}

export interface CartLine {
  key: string;
  productId: string;
  colour: string;
  size: string;
  quantity: number;
}
