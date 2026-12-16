import java.util.ArrayList;

public class Wrappers {
    public static void main(String[] args) {
        for (OrderStatus s : OrderStatus.values()) {
            System.out.println(s.ordinal() + " " + s);
        }
        OrderStatus now = OrderStatus.valueOf("READY");
        Integer a = 127, b = 127;
        Integer c = 128, d = 128;
        System.out.println("127 same object? " + (a == b) + ", 128 same object? " + (c == d));
        ArrayList<Integer> tokens = new ArrayList<>();
        tokens.add(101);
        tokens.add(102);
        int gap = tokens.get(1) - tokens.get(0);
        System.out.println(now + " | tokens " + tokens + " | gap " + gap);
    }
}

enum OrderStatus { PLACED, COOKING, READY, SERVED }
