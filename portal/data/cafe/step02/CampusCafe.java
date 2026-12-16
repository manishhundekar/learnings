public class CampusCafe {
    public static void main(String[] args) {
        String cafe = "Campus Cafe";
        boolean isOpen = true;
        String[] codes = {"D1", "P1", "S1", "C1", "M1"};
        String[] names = {"Masala Dosa", "Paneer Roll", "Veg Sandwich", "Filter Coffee", "Mango Shake"};
        char[] kinds = {'F', 'F', 'F', 'B', 'B'}; // F = food, B = beverage
        double[] prices = {60, 80, 50, 25, 70};
        int[] stock = {5, 3, 4, 10, 2};

        System.out.println("Welcome to " + cafe + "! Open now: " + isOpen);
        System.out.println("------------- MENU BOARD -------------");
        for (int i = 0; i < names.length; i++) {
            System.out.printf("%s  %-14s %c  Rs.%6.2f  stock %2d%n", codes[i], names[i], kinds[i], prices[i], stock[i]);
        }
        System.out.println("--------------------------------------");

        int totalStock = 0;
        for (int i = 0; i < stock.length; i++) {
            totalStock = totalStock + stock[i];
        }
        int perItem = totalStock / names.length; // int / int drops the fraction
        double exact = (double) totalStock / names.length; // int promoted to double
        System.out.println("Plates in stock: " + totalStock);
        System.out.println("Per item (int): " + perItem + ", exact: " + exact);

        double studentCoffee = prices[3] * 0.9;
        int rupeesOnly = (int) studentCoffee; // cast cuts off the paise
        System.out.println("Student coffee: Rs." + studentCoffee + " -> coin box takes Rs." + rupeesOnly);
        char section = kinds[0];
        System.out.println("First item is in section " + section + ", code " + codes[0]);
    }
}
