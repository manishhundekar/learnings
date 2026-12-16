// Real layout: cafe.menu (MenuItem, Food, Beverage), cafe.order (Order, Bill), cafe.pay (Payment + 3)
public class CampusCafe {
    public static void main(String[] args) throws OrderFailedException, InterruptedException {
        MenuItem[] menu = {
            new Food("D1", "Masala Dosa", 60, 5, true),
            new Food("P1", "Paneer Roll", 80, 3, true),
            new Food("S1", "Veg Sandwich", 50, 4, true),
            new Beverage("C1", "Filter Coffee", 25, 10, 'S'),
            new Beverage("M1", "Mango Shake", 70, 2, 'S')
        };
        System.out.println("------------------- MENU -------------------");
        for (MenuItem item : menu) System.out.println(item); // toString() of the real object runs

        Order order = new Order("Aarav");
        order.addItem(menu[0], 2);
        order.addItem(menu[1]);
        order.addItem(menu[3], 2);
        Bill bill = order.checkout();
        bill.print();

        for (char mode : new char[] {'U', 'K', 'C'}) System.out.println(Payment.of(mode).receipt(bill.getTotal()));

        Chef ravi = new Chef("Chef Ravi", "2 x Masala Dosa", 400);
        Chef meena = new Chef("Chef Meena", "1 x Paneer Roll", 100);
        Thread barista = new Thread(() -> Chef.cook("2 x Filter Coffee", 250), "Barista"); // Runnable lambda
        ravi.setPriority(Thread.MAX_PRIORITY);
        System.out.println("Kitchen: Ravi is " + ravi.getState() + ", priority " + ravi.getPriority());
        System.out.println("  Meena priority " + meena.getPriority() + " (normal)");
        ravi.start(); meena.start(); barista.start();
        System.out.println("  Ravi alive? " + ravi.isAlive());
        ravi.join(); meena.join(); barista.join(); // main waits for every cook
        System.out.println("  Ravi is " + ravi.getState() + ", alive? " + ravi.isAlive());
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
    private final Line[] lines = new Line[10];
    private int top = 0;
    static class Line {
        final MenuItem item; final int qty;
        Line(MenuItem item, int qty) { this.item = item; this.qty = qty; }
        double amount() { return item.price() * qty; }
        String describe() { return String.format("  %d x %-14s Rs.%7.2f", qty, item.getName(), amount()); }
    }
    Order(String customer) { this.customer = customer; this.token = nextToken++; }
    void addItem(MenuItem item) throws OrderFailedException { addItem(item, 1); }
    void addItem(MenuItem item, int qty) throws OrderFailedException {
        try {
            item.reduceStock(qty);
        } catch (OutOfStockException e) {
            throw new OrderFailedException("Token " + token + " could not add " + item.getName(), e); // chained
        }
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

class Chef extends Thread {
    private static int dishesCooked = 0; // shared by every cook
    private final String dish; private final int millis;
    Chef(String name, String dish, int millis) { super(name); this.dish = dish; this.millis = millis; }
    @Override public void run() { cook(dish, millis); }
    static void cook(String dish, int millis) {
        try { Thread.sleep(millis); } catch (InterruptedException e) { return; }
        ready(dish);
    }
    static synchronized void ready(String dish) { // one cook at a time updates the counter
        dishesCooked++;
        System.out.printf("  [%s] %s ready, dishes cooked: %d%n", Thread.currentThread().getName(), dish, dishesCooked);
    }
}
