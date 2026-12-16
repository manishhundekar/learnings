public class Dispatch {
    public static void main(String[] args) {
        MenuItem m = new Beverage("Filter Coffee", 25, 'L');
        System.out.println(m.name + " costs Rs." + m.price());
        MenuItem f = new MenuItem("Masala Dosa", 60);
        System.out.println(f.name + " costs Rs." + f.price());
    }
}

class MenuItem {
    String name; double basePrice;
    MenuItem(String name, double basePrice) {
        this.name = name;
        this.basePrice = basePrice;
    }
    double price() {
        return basePrice;
    }
}

class Beverage extends MenuItem {
    char size;
    Beverage(String name, double basePrice, char size) {
        super(name, basePrice);
        this.size = size;
    }
    @Override double price() {
        return super.price() + (size == 'L' ? 20 : 0);
    }
}
