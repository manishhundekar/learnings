// Real layout: cafe.menu (MenuItem, Food, Beverage), cafe.order (Order, Bill), cafe.pay (Payment + 3)
import java.util.ArrayList;

public class CampusCafe {
    public static void main(String[] args) throws OrderFailedException {
        MenuItem[] menu = {
            new Food("D1", "Masala Dosa", 60, 5, true),
            new Food("P1", "Paneer Roll", 80, 3, true),
            new Food("S1", "Veg Sandwich", 50, 4, true),
            new Beverage("C1", "Filter Coffee", 25, 10, 'S'),
            new Beverage("M1", "Mango Shake", 70, 2, 'S')
        };
        System.out.println("============ CAMPUS CAFE MENU ============");
        for (MenuItem item : menu) System.out.println(item); // toString() of the real object runs

        String[] kiosk = {"2", "1", "2"}; // quantities typed on the kiosk screen
        int[] picks = {0, 1, 3};
        Order order = new Order("Aarav");
        for (int i = 0; i < picks.length; i++) order.addItem(menu[picks[i]], Integer.parseInt(kiosk[i])); // "2" to 2
        Bill bill = order.checkout();
        bill.print();

        for (char mode : new char[] {'U', 'K', 'C'}) System.out.println(Payment.of(mode).receipt(bill.getTotal()));
        Tray<Food> plates = new Tray<>(); // only Food fits here
        Tray<Beverage> cups = new Tray<>();
        for (Pair<MenuItem, Integer> line : order.getLines()) {
            if (line.key() instanceof Food food) plates.add(food, line.value());
            if (line.key() instanceof Beverage drink) cups.add(drink, line.value());
        }
        Food first = plates.get(0); // no cast needed, the compiler knows it is Food
        System.out.printf("Plates tray: %d items, Rs.%.2f, first %s%n", plates.size(), plates.total(), first.getName());
        System.out.printf("Cups tray  : %d items, Rs.%.2f%n", cups.size(), cups.total());
        while (order.getStatus() != OrderStatus.SERVED) System.out.println("  > " + order.advance().label());
        System.out.println("Thank you for visiting Campus Cafe!");
    }
}

abstract class MenuItem {
    private final String code, name;
    private final double basePrice; private int stock;
    MenuItem(String code, String name, double basePrice, int stock) {
        this.code = code; this.name = name; this.basePrice = basePrice; this.stock = stock;
    }
    abstract String category();
    double price() { return basePrice; }
    String getName() { return name; }
    final void reduceStock(int qty) throws OutOfStockException { // final: one stock rule for all
        if (qty <= 0) throw new IllegalArgumentException("Quantity must be at least 1, got " + qty);
        if (qty > stock) throw new OutOfStockException(name + ": wanted " + qty + ", only " + stock + " left");
        stock -= qty;
    }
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
    }
    String category() { return "Drink/" + size; }
    @Override double price() { return super.price() + (size == 'L' ? 20 : size == 'M' ? 10 : 0); } // size surcharge
}

class Order {
    static int nextToken = 101;
    private final String customer; private final int token;
    private OrderStatus status = OrderStatus.PLACED;
    private final ArrayList<Pair<MenuItem, Integer>> lines = new ArrayList<>(); // each line: item and quantity
    Order(String customer) { this.customer = customer; this.token = nextToken++; }
    OrderStatus getStatus() { return status; }
    OrderStatus advance() { status = status.next(); return status; }
    ArrayList<Pair<MenuItem, Integer>> getLines() { return lines; }
    void addItem(MenuItem item, int qty) throws OrderFailedException {
        try {
            item.reduceStock(qty);
        } catch (OutOfStockException e) {
            throw new OrderFailedException("Token " + token + " could not add " + item.getName(), e); // chained
        }
        lines.add(new Pair<>(item, qty)); // qty autoboxed to Integer
    }
    double subtotal() { return sumFrom(0); }
    private double sumFrom(int i) {
        if (i == lines.size()) return 0; // base case: no lines left
        return lines.get(i).key().price() * lines.get(i).value() + sumFrom(i + 1);
    }
    Bill checkout() { return new Bill(this); }
    void printLines() {
        System.out.println("Token " + token + " | Customer: " + customer);
        for (Pair<MenuItem, Integer> line : lines) {
            MenuItem item = line.key(); int qty = line.value(); // Integer unboxed to int
            System.out.printf("  %d x %-14s Rs.%7.2f%n", qty, item.getName(), item.price() * qty);
        }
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

interface Payment {
    double pay(double amount);
    default String receipt(double amount) { return getClass().getSimpleName() + ": " + rupees(pay(amount)); }
    static Payment of(char code) {
        return switch (code) {
            case 'U' -> new UpiPayment();
            case 'K' -> new CardPayment();
            case 'C' -> new CashPayment();
            default -> throw new IllegalArgumentException("Unknown payment code: " + code);
        };
    }
    private String rupees(double value) { return String.format("Rs.%.2f", value); }
}

class UpiPayment implements Payment { public double pay(double amount) { return amount; } }
class CardPayment implements Payment { public double pay(double amount) { return amount + 5; } } // card fee
class CashPayment implements Payment { public double pay(double amount) { return Math.round(amount); } }

class OutOfStockException extends Exception { OutOfStockException(String msg) { super(msg); } }
class OrderFailedException extends Exception { OrderFailedException(String msg, Exception cause) { super(msg, cause); } }

enum OrderStatus {
    PLACED("Order placed"), COOKING("Dosa on the tawa"), READY("Ready at the counter"), SERVED("Enjoy your meal");
    private final String label;
    OrderStatus(String label) { this.label = label; }
    String label() { return label; }
    OrderStatus next() { return this == SERVED ? SERVED : values()[ordinal() + 1]; }
}

class Tray<T extends MenuItem> { // T can be MenuItem or any subclass
    private final ArrayList<T> items = new ArrayList<>();
    void add(T item, int qty) { for (int i = 0; i < qty; i++) items.add(item); }
    T get(int index) { return items.get(index); }
    int size() { return items.size(); }
    double total() { double sum = 0; for (T item : items) sum += item.price(); return sum; } // T has price()
}

class Pair<K, V> {
    private final K key; private final V value;
    Pair(K key, V value) { this.key = key; this.value = value; }
    K key() { return key; }
    V value() { return value; }
}
