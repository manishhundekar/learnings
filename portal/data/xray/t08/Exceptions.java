public class Exceptions {
    static void reduceStock(int stock, int wanted) throws OutOfStockException {
        if (wanted > stock) {
            throw new OutOfStockException("Mango Shake: wanted " + wanted + ", only " + stock + " left");
        }
        System.out.println("Stock reduced");
    }

    static void placeOrder(int wanted) throws OutOfStockException {
        System.out.println("Placing order for " + wanted);
        reduceStock(2, wanted);
        System.out.println("Order placed");
    }

    public static void main(String[] args) {
        try {
            placeOrder(3);
        } catch (OutOfStockException e) {
            System.out.println("Caught: " + e.getMessage());
        } finally {
            System.out.println("Finally: counter is open");
        }
    }
}

class OutOfStockException extends Exception {
    OutOfStockException(String msg) {
        super(msg);
    }
}
