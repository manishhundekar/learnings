public class CampusCafe {
    public static void main(String[] args) {
        MenuItem[] menu = {
            new Food("D1", "Masala Dosa", 60, 5, true),
            new Food("P1", "Paneer Roll", 80, 3, true),
            new Food("S1", "Veg Sandwich", 50, 4, true),
            new Beverage("C1", "Filter Coffee", 25, 10, 'S'),
            new Beverage("M1", "Mango Shake", 70, 2, 'S')
        };
        System.out.println("------------------- MENU -------------------");
        for (MenuItem item : menu) System.out.println(item); // toString() of the real object runs
        System.out.println("Building a large coffee:");
        MenuItem.showSteps = true;
        var large = new Beverage("C1", "Filter Coffee", 25, 10, 'L'); // var infers Beverage
        MenuItem.showSteps = false;
        MenuItem asItem = large; // upcast: a Beverage IS-A MenuItem
        System.out.printf("  price() via a MenuItem ref: Rs.%.2f%n", asItem.price());

        Order order = new Order("Aarav");
        order.addItem(menu[0], 2);
        order.addItem(menu[1]);
        order.addItem(menu[3], 2);
        Bill bill = order.checkout();
        bill.print();

        char[] modes = {'U', 'K', 'C'};
        String[] labels = {"UPI ", "Card", "Cash"};
        System.out.println("Payment options:");
        for (int i = 0; i < modes.length; i++) {
            System.out.printf("  %s Rs.%.2f%n", labels[i], pay(bill, modes[i]));
        }

        Order next = new Order("Diya");
        System.out.println("Next in queue: " + next.getCustomer() + " gets token " + next.getToken());
    }

    static double pay(Bill bill, char mode) {
        return switch (mode) {
            case 'K' -> bill.getTotal() + 5;
            case 'C' -> Math.round(bill.getTotal());
            default -> bill.getTotal();
        };
    }
}

abstract class MenuItem {
    static boolean showSteps = false; // when true, constructors announce themselves
    private final String code, name;
    private final double basePrice; private int stock;
    MenuItem(String code, String name, double basePrice, int stock) {
        this.code = code; this.name = name; this.basePrice = basePrice; this.stock = stock;
        if (showSteps) System.out.println("  1) MenuItem constructor: " + name);
    }
    abstract String category();
    double price() { return basePrice; }
    String getName() { return name; }
    int getStock() { return stock; }
    final void reduceStock(int qty) { stock -= qty; } // final: one stock rule for every item
    @Override public String toString() {
        return String.format("%s  %-14s %-8s Rs.%6.2f  stock %2d", code, name, category(), price(), stock);
    }
}

class Food extends MenuItem {
    private final boolean veg;
    Food(String code, String name, double price, int stock, boolean veg) {
        super(code, name, price, stock);
        this.veg = veg;
    }
    String category() { return veg ? "Food/Veg" : "Food"; }
}

class Beverage extends MenuItem {
    private final char size; // S, M or L
    Beverage(String code, String name, double price, int stock, char size) {
        super(code, name, price, stock); // the MenuItem part is built first
        this.size = size;
        if (showSteps) System.out.println("  2) Beverage constructor: size " + size);
    }
    String category() { return "Drink/" + size; }
    @Override double price() { return super.price() + (size == 'L' ? 20 : size == 'M' ? 10 : 0); } // size surcharge
}

class Order {
    static int nextToken = 101;
    private final String customer; private final int token;
    private final Line[] lines = new Line[10];
    private int top = 0;
    static class Line {
        final MenuItem item; final int qty;
        Line(MenuItem item, int qty) { this.item = item; this.qty = qty; }
        double amount() { return item.price() * qty; }
        String describe() { return String.format("  %d x %-14s Rs.%7.2f", qty, item.getName(), amount()); }
    }
    Order(String customer) { this.customer = customer; this.token = nextToken++; }
    String getCustomer() { return customer; }
    int getToken() { return token; }
    void addItem(MenuItem item) { addItem(item, 1); }
    void addItem(MenuItem item, int qty) {
        item.reduceStock(qty);
        lines[top++] = new Line(item, qty);
    }
    double subtotal() { return sumFrom(0); }
    private double sumFrom(int i) {
        if (i == top) return 0; // base case: no lines left
        return lines[i].amount() + sumFrom(i + 1);
    }
    Bill checkout() { return new Bill(this); }
    void printLines() {
        System.out.println("Token " + token + " | Customer: " + customer);
        for (int i = 0; i < top; i++) System.out.println(lines[i].describe());
    }
}

class Bill {
    static final double GST_RATE = 0.05;
    private final Order order;
    private final double subtotal, discount, gst, total;
    Bill(Order order) {
        this.order = order;
        subtotal = order.subtotal();
        discount = subtotal >= 200 ? subtotal * 0.10 : 0;
        gst = (subtotal - discount) * GST_RATE;
        total = subtotal - discount + gst;
    }
    double getTotal() { return total; }
    void print() {
        order.printLines();
        System.out.printf("Subtotal Rs.%.2f | Discount Rs.%.2f | GST Rs.%.2f%n", subtotal, discount, gst);
        System.out.printf("TOTAL Rs.%.2f | %s%n", total, total >= 250 ? "Free cookie" : "No cookie (spend Rs.250)");
    }
}
