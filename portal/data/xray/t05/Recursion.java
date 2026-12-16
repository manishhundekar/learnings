public class Recursion {
    static int factorial(int n) {
        if (n <= 1) {
            return 1;
        }
        return n * factorial(n - 1);
    }

    static void addTip(int amount, Bill bill) {
        amount = amount + 10;
        bill.total = bill.total + 10;
    }

    public static void main(String[] args) {
        int ways = factorial(4);
        System.out.println("4 plates can be served in " + ways + " orders");
        int amount = 100;
        Bill bill = new Bill();
        addTip(amount, bill);
        System.out.println("amount = " + amount + ", bill.total = " + bill.total);
    }
}

class Bill {
    int total = 100;
}
