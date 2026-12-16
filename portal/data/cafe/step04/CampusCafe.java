public class CampusCafe {
    public static void main(String[] args) {
        MenuItem[] menu = {
            new MenuItem("D1", "Masala Dosa", 60, 5),
            new MenuItem("P1", "Paneer Roll", 80, 3),
            new MenuItem("S1", "Veg Sandwich", 50, 4),
            new MenuItem("C1", "Filter Coffee", 25, 10),
            new MenuItem("M1", "Mango Shake", 70, 2)
        };
        System.out.println("---------------- MENU ----------------");
        for (MenuItem item : menu) {
            System.out.println(item.describe());
        }

        Order order = new Order("Aarav", 101);
        order.addItem(menu[0], 2);
        order.addItem(menu[1], 1);
        order.addItem(menu[3], 2);
        double total = order.printBill();

        char[] modes = {'U', 'K', 'C'};
        System.out.println("Payment options:");
        for (char mode : modes) {
            switch (mode) {
                case 'U' -> System.out.printf("  UPI  Rs.%.2f%n", total);
                case 'K' -> System.out.printf("  Card Rs.%.2f%n", total + 5);
                case 'C' -> System.out.printf("  Cash Rs.%d.00%n", Math.round(total));
            }
        }

        MenuItem coffee = menu[3];
        MenuItem staffCup = coffee; // second reference to the SAME object
        staffCup.stock = staffCup.stock - 1;
        System.out.println("Same object? " + (coffee == staffCup) + " | coffee stock now " + coffee.stock);

        MenuItem trial = new MenuItem("X1", "Cold Coffee", 90, 0);
        System.out.println("Trial item: " + trial.describe());
        trial = null; // no reference left, object can be garbage collected
        System.out.println("Trial dropped: Cold Coffee object is now eligible for GC");
    }
}

class MenuItem {
    String code;
    String name;
    double price;
    int stock;
    MenuItem(String code, String name, double price, int stock) {
        this.code = code;
        this.name = name;
        this.price = price;
        this.stock = stock;
    }
    String describe() {
        return String.format("%s  %-14s Rs.%6.2f  stock %2d", code, name, price, stock);
    }
}

class Order {
    String customer;
    int token;
    MenuItem[] items = new MenuItem[10];
    int[] qty = new int[10];
    int count = 0;
    Order(String customer, int token) {
        this.customer = customer;
        this.token = token;
    }
    void addItem(MenuItem item, int q) {
        items[count] = item;
        qty[count] = q;
        item.stock -= q;
        count++;
    }
    double subtotal() {
        double sum = 0;
        for (int i = 0; i < count; i++) {
            sum += items[i].price * qty[i];
        }
        return sum;
    }
    double printBill() {
        System.out.println("Token " + token + " | Customer: " + customer);
        for (int i = 0; i < count; i++) {
            System.out.printf("  %d x %-14s Rs.%7.2f%n", qty[i], items[i].name, items[i].price * qty[i]);
        }
        double subtotal = subtotal();
        double discount = subtotal >= 200 ? subtotal * 0.10 : 0;
        double gst = (subtotal - discount) * 0.05;
        double total = subtotal - discount + gst;
        System.out.printf("Subtotal Rs.%.2f | Discount Rs.%.2f | GST Rs.%.2f%n", subtotal, discount, gst);
        String freebie = total >= 250 ? "Free cookie" : "No cookie (spend Rs.250)";
        System.out.printf("TOTAL Rs.%.2f | %s%n", total, freebie);
        return total;
    }
}
