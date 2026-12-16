public class CampusCafe {
    public static void main(String[] args) {
        String[] names = {"Masala Dosa", "Paneer Roll", "Veg Sandwich", "Filter Coffee", "Mango Shake"};
        double[] prices = {60, 80, 50, 25, 70};
        int[] stock = {5, 3, 4, 10, 2};
        int[] qty = {2, 1, 0, 2, 0}; // Aarav's order, same order as the menu
        String customer = "Aarav";
        int token = 101;

        System.out.println("Token " + token + " | Customer: " + customer);
        double subtotal = 0;
        for (int i = 0; i < names.length; i++) {
            if (qty[i] == 0) continue; // skip items not ordered
            double line = qty[i] * prices[i];
            stock[i] -= qty[i];
            subtotal += line;
            System.out.printf("  %d x %-14s Rs.%7.2f%n", qty[i], names[i], line);
        }
        int plates = 0;
        for (int q : qty) {
            plates += q;
        }
        double discount = 0;
        if (subtotal >= 200) {
            discount = subtotal * 0.10;
        }
        double gst = (subtotal - discount) * 0.05;
        double total = subtotal - discount + gst;
        String freebie = total >= 250 ? "Free cookie" : "No cookie (spend Rs.250)";
        String counter = token % 2 == 0 ? "A" : "B";

        System.out.printf("Items %d | Subtotal Rs.%.2f%n", plates, subtotal);
        System.out.printf("Discount Rs.%.2f | GST Rs.%.2f%n", discount, gst);
        System.out.printf("TOTAL Rs.%.2f | %s | Collect at counter %s%n", total, freebie, counter);

        char[] modes = {'U', 'K', 'C'};
        System.out.println("Payment options:");
        for (char mode : modes) {
            switch (mode) {
                case 'U':
                    System.out.printf("  UPI  Rs.%.2f%n", total);
                    break;
                case 'K':
                    System.out.printf("  Card Rs.%.2f (Rs.5 fee)%n", total + 5);
                    break;
                case 'C':
                    System.out.printf("  Cash Rs.%d.00 (rounded)%n", Math.round(total));
                    break;
                default:
                    System.out.println("  Unknown payment mode");
            }
        }
        for (int i = 0; i < names.length; i++) {
            if (stock[i] < 3) {
                System.out.println("Low stock alert: " + names[i] + " (" + stock[i] + " left)");
                break;
            }
        }
    }
}
