import java.time.LocalDateTime;
public class Test {
    public static void main(String[] args) {
        try {
            System.out.println(LocalDateTime.parse("07/19/2026 11:26 AM"));
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
