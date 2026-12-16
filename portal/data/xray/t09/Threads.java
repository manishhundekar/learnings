public class Threads {
    public static void main(String[] args) throws InterruptedException {
        Chef ravi = new Chef("Chef Ravi");
        System.out.println(ravi.getName() + " is " + ravi.getState());
        ravi.start();
        ravi.join();
        System.out.println(ravi.getName() + " is " + ravi.getState());
        System.out.println(Thread.currentThread().getName() + " thread finishes");
    }
}

class Chef extends Thread {
    Chef(String name) {
        super(name);
    }
    @Override public void run() {
        String me = Thread.currentThread().getName();
        System.out.println(me + " is " + getState() + ", cooking Masala Dosa");
    }
}
