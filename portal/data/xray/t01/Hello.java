public class Hello {
    public static void main(String[] args) {
        String cafe = "Campus Cafe";
        String greeting = "Welcome to " + cafe;
        System.out.println(greeting);
        System.out.println("Args received: " + args.length);
        String same = "Campus Cafe";
        System.out.println("Same pooled literal? " + (cafe == same));
    }
}
