public class Generics {
    public static void main(String[] args) {
        Box<String> dish = new Box<>("Masala Dosa");
        Box<Integer> qty = new Box<>(2);
        String name = dish.get();
        int count = qty.get();
        Pair<String, Integer> line = new Pair<>(name, count);
        System.out.println(line.key + " x " + line.value);
        System.out.println("Same class at runtime? " + (dish.getClass() == qty.getClass()));
    }
}

class Box<T> {
    private T item;
    Box(T item) {
        this.item = item;
    }
    T get() {
        return item;
    }
}

class Pair<K, V> {
    final K key;
    final V value;
    Pair(K key, V value) {
        this.key = key;
        this.value = value;
    }
}
