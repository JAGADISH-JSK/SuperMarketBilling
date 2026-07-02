package com.supermarket;

import com.supermarket.billing.BillingSystem;
import com.supermarket.server.APIServer;
import java.io.IOException;

public class Main {
    public static void main(String[] args) {
        BillingSystem billingSystem = new BillingSystem();
        int port = 8080;
        if (args.length > 0) {
            try {
                port = Integer.parseInt(args[0]);
            } catch (NumberFormatException e) {
                System.err.println("Invalid port, using default 8080");
            }
        }

        try {
            APIServer server = new APIServer(port, billingSystem);
            server.start();

            System.out.println("=================================================");
            System.out.println("   SUPERMARKET BILLING SYSTEM (OOP BACKEND)      ");
            System.out.println("=================================================");
            System.out.println("Server is running on port: " + port);
            System.out.println("Open your web browser and go to: http://localhost:" + port);
            System.out.println("Press Ctrl+C to terminate the application.");
            System.out.println("=================================================");

            // Keep main thread alive
            Thread.currentThread().join();
        } catch (IOException | InterruptedException e) {
            System.err.println("Failed to start server: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
