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

        Order order = new Order("Aarav");
        order.addItem(menu[0], 2);
        order.addItem(menu[1]); // overload: quantity defaults to 1
        order.addItem(menu[4]); // oops, Aarav did not want a shake
        Order.Line removed = order.undo();
        System.out.println("Undo -> removed " + removed.describe().trim());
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
        System.out.println("Mango Shake stock after undo: " + menu[4].getStock());
    }

    static double pay(Bill bill, char mode) {
        return switch (mode) {
            case 'K' -> bill.getTotal() + 5;
            case 'C' -> Math.round(bill.getTotal());
            default -> bill.getTotal();
        };
    }
}

class MenuItem {
    private final String code, name;
    private final double price; private int stock;
    MenuItem(String code, String name, double price, int stock) {
        this.code = code; this.name = name; this.price = price; this.stock = stock;
    }
    String getName() { return name; }
    double getPrice() { return price; }
    int getStock() { return stock; }
    void reduceStock(int qty) { stock -= qty; }
    void addStock(int qty) { stock += qty; }
    String describe() {
        return String.format("%s  %-14s Rs.%6.2f  stock %2d", code, name, price, stock);
    }
}

class Order {
    static int nextToken = 101;
    private final String customer; private final int token;
    private final Line[] lines = new Line[10];
    private int top = 0; // lines[] works as a stack: push on add, pop on undo
    static class Line {
        final MenuItem item; final int qty;
        Line(MenuItem item, int qty) { this.item = item; this.qty = qty; }
        double amount() { return item.getPrice() * qty; }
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
    Line undo() {
        Line last = lines[--top];
        last.item.addStock(last.qty);
        return last;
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
