public class Loops {
    public static void main(String[] args) {
        int[] qty = {2, 1, 0, 2};
        int plates = 0;
        for (int i = 0; i < qty.length; i++) {
            if (qty[i] > 0 && qty[i] % 2 == 0) {
                System.out.println("Line " + i + ": even plates " + qty[i]);
            } else {
                System.out.println("Line " + i + ": odd or empty");
            }
            plates += qty[i];
        }
        int token = 5;
        int before = token++;
        int after = ++token;
        System.out.println("plates=" + plates + " token=" + token + " before=" + before + " after=" + after);
    }
}
