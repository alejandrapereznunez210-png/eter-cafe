export type Product = {
  id: string
  name: string
  price: number
  desc: string
  img: string
  temp: "Calientes" | "Frías"
  cat: string
}

const p = (
  id: string,
  temp: Product["temp"],
  cat: string,
  name: string,
  price: number,
  desc: string,
): Product => ({ id, temp, cat, name, price, desc, img: `/img/${id}.jpg` })

export const PRODUCTS: Product[] = [
  p("americano", "Calientes", "Cafés", "Americano", 30, "Café preparado con agua caliente, shot de espresso, canela y azúcar opcionales."),
  p("moka", "Calientes", "Cafés", "Moka", 35, "Café con leche y suave chocolate, para los que aman lo dulce."),
  p("capu-vainilla", "Calientes", "Capuchinos", "Capuchino de Vainilla", 30, "Mezcla cremosa de capuchino en polvo con dulce vainilla."),
  p("capu-pumpkin", "Calientes", "Capuchinos", "Capuchino Pumpkin Spice", 35, "Capuchino con un toque cálido de especias aromáticas de calabaza."),
  p("latte-vainilla", "Calientes", "Lattes", "Latte de Vainilla", 35, "Shot de espresso, leche cremosa, vainilla y azúcar al gusto."),
  p("matcha", "Calientes", "Matcha", "Matcha Tradicional", 35, "Matcha premium con leche de tu elección, textura suave y pura."),
  p("matcha-pumpkin", "Calientes", "Matcha", "Matcha Pumpkin Spice", 38, "Matcha tradicional con especias cálidas de la temporada."),
  p("manzanilla", "Calientes", "Tés", "Té de Manzanilla", 25, "Infusión suave y aromática de flor de manzanilla silvestre."),
  p("taro", "Frías", "Bebidas sin café", "Taro", 30, "Bebida de taro suave y cremoso con tu leche favorita."),
  p("pumpkin", "Frías", "Bebidas sin café", "Pumpkin Spice", 35, "Nuestra mezcla de especias cálidas y reconfortantes, sin café."),
  p("fresa", "Frías", "Malteadas", "Malteada de Fresa", 35, "Bebida cremosa con auténtico sabor a fresa."),
  p("malt-vainilla", "Frías", "Malteadas", "Malteada de Vainilla", 35, "Clásica malteada con el suave aroma de la vainilla."),
  p("chocolate", "Frías", "Malteadas", "Malteada de Chocolate", 35, "Malteada con un rico e intenso sabor a chocolate."),
  p("chocolate-caliente", "Calientes", "Bebidas sin café", "Chocolate caliente", 35, "Bebida preparada con chocolate y leche, de sabor dulce."),
]

export const catsOf = () =>
  Array.from(new Set(PRODUCTS.map((x) => x.cat)))
