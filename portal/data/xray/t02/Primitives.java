public class Primitives {
    public static void main(String[] args) {
        byte tables = 12;
        short seats = 480;
        int dosaPrice = 60;
        long yearlyOrders = 125_000L;
        float rating = 4.5f;
        double coffeePrice = 25.0;
        char section = 'B';
        boolean isOpen = true;
        int[] stock = {5, 3, 4};
        stock[1] = stock[1] - 1;
        int whole = (int) 7.9;
        byte overflow = (byte) 130;
        double perTable = dosaPrice / 8.0;
        int nextSection = section + 1;
        System.out.println("Open " + isOpen + ", " + tables + " tables, " + seats + " seats");
        System.out.println("Orders " + yearlyOrders + ", rating " + rating + ", coffee " + coffeePrice);
        System.out.println("Stock of item 1: " + stock[1]);
        System.out.println("(int) 7.9 = " + whole + ", (byte) 130 = " + overflow);
        System.out.println("60 / 8.0 = " + perTable + ", 'B' + 1 = " + nextSection);
    }
}
