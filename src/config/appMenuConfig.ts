export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  unit?: string;
  ingredients?: string;
  description?: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  icon: string;
  items: MenuItem[];
}

export interface AppConfig {
  appName: string;
  version: string;
  deliveryIntervals: string[];
  categories: MenuCategory[];
}

export const APP_CONFIG: AppConfig = {
  appName: "MicroKropelka & MK Śniadania",
  version: "2.1.0",
  deliveryIntervals: ["06:30 - 08:00", "08:00 - 09:30", "09:30 - 11:00", "Ekspres (do 20 min)"],
  categories: [
    {
      id: "woda",
      name: "Dostawa Wody",
      icon: "droplet",
      items: [
        { id: "w-01", name: "Woda 19L (Butla)", price: 22.00, unit: "szt.", category: "woda" },
        { id: "w-02", name: "Zgrzewka 6x 1.5L Niepowtarzalna", price: 14.50, unit: "zgrzewka", category: "woda" },
        { id: "w-03", name: "Woda Gazowana 6x 1.5L", price: 14.50, unit: "zgrzewka", category: "woda" }
      ]
    },
    {
      id: "kanapki",
      name: "Śniadania i Kanapki MK",
      icon: "sandwich",
      items: [
        { 
          id: "k-01", 
          name: "Kanapka Chrupiący Bekon & Jajko", 
          ingredients: "Boczek, jajko sadzone, majonez szczypiorkowy, pomidor, sałata", 
          price: 16.90, 
          category: "kanapki" 
        },
        { 
          id: "k-02", 
          name: "Kanapka Vege Awokado & Mozzarella", 
          ingredients: "Paste z awokado, mozzarella, suszone pomidory, rukola", 
          price: 18.50, 
          category: "kanapki" 
        },
        { 
          id: "k-03", 
          name: "Bułka Wiejska z Szynką i Serem", 
          ingredients: "Szynka tradycyjna, gouda, ogórek kiszony, masło", 
          price: 14.00, 
          category: "kanapki" 
        }
      ]
    },
    {
      id: "zestawy",
      name: "Zestawy Śniadaniowe + Napój",
      icon: "coffee",
      items: [
        { 
          id: "z-01", 
          name: "Zestaw Poranny Klasyk", 
          description: "Kanapka Bekon/Jajko + Świeżo wyciskany sok / Kawa + Woda 0.5L", 
          price: 26.00, 
          category: "zestawy" 
        },
        { 
          id: "z-02", 
          name: "Zestaw Fit Start", 
          description: "Kanapka Vege + Kawa Czarna / Zielona Herbata + Woda 0.5L", 
          price: 25.00, 
          category: "zestawy" 
        }
      ]
    }
  ]
};

export interface CartItem extends MenuItem {
  quantity: number;
}

// Logika obsługi koszyka i weryfikacji zamawiania
export class OrderService {
  cart: CartItem[];

  constructor() {
    this.cart = [];
  }

  addToCart(product: MenuItem, quantity = 1): CartItem[] {
    const existing = this.cart.find(item => item.id === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.cart.push({ ...product, quantity });
    }
    return this.cart;
  }

  removeFromCart(productId: string): CartItem[] {
    this.cart = this.cart.filter(item => item.id !== productId);
    return this.cart;
  }

  calculateTotal(): number {
    return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  validateDeliveryTime(selectedTime: string): boolean {
    if (!APP_CONFIG.deliveryIntervals.includes(selectedTime)) {
      throw new Error("Wybrano nieprawidłowy przedział czasowy dostawy.");
    }
    return true;
  }

  createOrderPayload(userAddress: string, selectedTime: string, paymentMethod: string) {
    return {
      timestamp: new Date().toISOString(),
      address: userAddress,
      deliverySlot: selectedTime,
      items: this.cart,
      totalAmount: this.calculateTotal(),
      paymentMethod: paymentMethod, // 'blik', 'card', 'crypto'
      status: "PENDING"
    };
  }
}
