public class References {
    public static void main(String[] args) {
        MenuItem dosa = new MenuItem("Masala Dosa", 60);
        MenuItem coffee = new MenuItem("Filter Coffee", 25);
        MenuItem special = dosa;
        special.price = 55;
        System.out.println(dosa.name + " now Rs." + dosa.price);
        System.out.println("Same object? " + (dosa == special));
        dosa = null;
        System.out.println("special still sees " + special.name);
        special = null;
        System.out.println("Dosa object unreachable now; coffee is Rs." + coffee.price);
    }
}

class MenuItem {
    String name;
    double price;

    MenuItem(String name, double price) {
        this.name = name;
        this.price = price;
    }
}
