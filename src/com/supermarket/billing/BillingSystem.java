package com.supermarket.billing;

import com.supermarket.model.*;
import com.supermarket.discount.*;
import com.supermarket.payment.*;
import java.time.LocalDate;
import java.util.*;

public class BillingSystem {
    private Map<String, Product> inventory = new LinkedHashMap<>();
    private Map<String, Customer> customers = new LinkedHashMap<>();
    private Map<String, String> userPasswords = new HashMap<>();
    private List<Invoice> invoices = new ArrayList<>();

    public BillingSystem() {
        // Seed default passwords
        userPasswords.put("C001", "password123");
        userPasswords.put("C002", "password123");
        userPasswords.put("C003", "password123");

        // Seed default products
        // Fruits & Vegetables (Produce)
        addProduct(new Product("P101", "Gala Apple 1kg", 3.99, 45, "Fruits & Vegetables"));
        addProduct(new Product("P102", "Fresh Banana Bundle", 1.99, 80, "Fruits & Vegetables"));
        addProduct(new Product("P103", "Sweet Orange 1kg", 2.99, 50, "Fruits & Vegetables"));
        addProduct(new PerishableProduct("P104", "Alphonso Mangoes 1kg", 8.99, 15, "Fruits & Vegetables", LocalDate.now().plusDays(3))); // Perishable
        addProduct(new Product("P105", "Green Seedless Grapes 500g", 3.49, 40, "Fruits & Vegetables"));
        addProduct(new PerishableProduct("P106", "Fresh Strawberries 250g", 4.99, 20, "Fruits & Vegetables", LocalDate.now().plusDays(2))); // Perishable
        addProduct(new Product("P107", "Avocados Pack of 4", 5.99, 25, "Fruits & Vegetables"));
        addProduct(new Product("P108", "Fresh Tomatoes 1kg", 1.49, 60, "Fruits & Vegetables"));
        addProduct(new Product("P109", "Russet Potatoes 2kg", 2.49, 70, "Fruits & Vegetables"));
        addProduct(new Product("P110", "Sweet Corn Twin Pack", 1.99, 40, "Fruits & Vegetables"));

        // Dairy & Eggs
        addProduct(new Product("P201", "Organic Milk 1L", 3.49, 50, "Dairy & Eggs"));
        addProduct(new Product("P202", "Greek Yogurt 500g", 3.99, 30, "Dairy & Eggs"));
        addProduct(new Product("P203", "Salted Butter 250g", 3.29, 45, "Dairy & Eggs"));
        addProduct(new Product("P204", "Cheddar Cheese 200g", 4.49, 40, "Dairy & Eggs"));
        addProduct(new Product("P205", "Fresh Paneer 200g", 2.99, 35, "Dairy & Eggs"));
        addProduct(new Product("P206", "Fresh Ghee 500ml", 9.99, 30, "Dairy & Eggs"));
        addProduct(new Product("P207", "Free Range Eggs 12-pack", 3.99, 50, "Dairy & Eggs"));

        // Rice, Atta & Grains
        addProduct(new Product("P301", "Premium Basmati Rice 1kg", 4.99, 60, "Rice, Atta & Grains"));
        addProduct(new Product("P302", "Brown Rice 1kg", 3.49, 40, "Rice, Atta & Grains"));
        addProduct(new Product("P303", "Whole Wheat Flour 5kg", 6.99, 35, "Rice, Atta & Grains"));
        addProduct(new Product("P304", "Rolled Oats 500g", 2.29, 55, "Rice, Atta & Grains"));
        addProduct(new Product("P305", "Organic Quinoa 500g", 5.49, 30, "Rice, Atta & Grains"));

        // Pulses & Dry Fruits
        addProduct(new Product("P401", "Toor Dal 1kg", 2.49, 50, "Pulses & Dry Fruits"));
        addProduct(new Product("P402", "Moong Dal 1kg", 2.59, 45, "Pulses & Dry Fruits"));
        addProduct(new Product("P403", "Raw Almonds 250g", 4.99, 60, "Pulses & Dry Fruits"));
        addProduct(new Product("P404", "Roasted Cashews 250g", 5.49, 55, "Pulses & Dry Fruits"));
        addProduct(new Product("P405", "Medjool Dates 500g", 6.99, 30, "Pulses & Dry Fruits"));

        // Snacks & Chocolates
        addProduct(new Product("P501", "Potato Chips Classic 150g", 1.89, 90, "Snacks & Chocolates"));
        addProduct(new Product("P502", "Tortilla Nachos 150g", 2.19, 80, "Snacks & Chocolates"));
        addProduct(new Product("P503", "Cadbury Dairy Milk 100g", 1.99, 120, "Snacks & Chocolates"));
        addProduct(new Product("P504", "Snickers Bar 50g", 0.99, 150, "Snacks & Chocolates"));
        addProduct(new Product("P505", "Ferrero Rocher 16-pack", 9.99, 35, "Snacks & Chocolates"));

        // Beverages, Tea & Coffee
        addProduct(new Product("P601", "Mineral Water 1L", 0.99, 200, "Beverages, Tea & Coffee"));
        addProduct(new Product("P602", "Coca Cola 500ml", 1.49, 150, "Beverages, Tea & Coffee"));
        addProduct(new Product("P603", "100% Orange Juice 1L", 3.29, 60, "Beverages, Tea & Coffee"));
        addProduct(new Product("P604", "Premium Green Tea 25 bags", 2.99, 80, "Beverages, Tea & Coffee"));
        addProduct(new Product("P605", "Instant Coffee Gold 100g", 5.99, 70, "Beverages, Tea & Coffee"));

        // Spices, Oil & Condiments
        addProduct(new Product("P701", "Extra Virgin Olive Oil 500ml", 8.99, 45, "Spices, Oil & Condiments"));
        addProduct(new Product("P702", "Pure Sunflower Oil 1L", 3.49, 60, "Spices, Oil & Condiments"));
        addProduct(new Product("P703", "Organic Turmeric Powder 200g", 1.99, 70, "Spices, Oil & Condiments"));
        addProduct(new Product("P704", "Tomato Ketchup 500g", 2.29, 80, "Spices, Oil & Condiments"));
        addProduct(new Product("P705", "Creamy Peanut Butter 350g", 3.49, 50, "Spices, Oil & Condiments"));

        // Bakery
        addProduct(new Product("P801", "White Sandwich Bread", 1.99, 40, "Bakery"));
        addProduct(new Product("P802", "Whole Wheat Bread", 2.29, 30, "Bakery"));
        addProduct(new PerishableProduct("P803", "Butter Croissants 4-pack", 4.29, 15, "Bakery", LocalDate.now().plusDays(2))); // Perishable
        addProduct(new PerishableProduct("P804", "Blueberry Muffins 4-pack", 3.99, 12, "Bakery", LocalDate.now().plusDays(1))); // Perishable

        // Household & Personal Care
        addProduct(new Product("P901", "Detergent Liquid 1L", 5.99, 40, "Household & Personal Care"));
        addProduct(new Product("P902", "Dishwash Gel 500ml", 2.49, 60, "Household & Personal Care"));
        addProduct(new Product("P903", "Herbal Shampoo 400ml", 4.99, 50, "Household & Personal Care"));
        addProduct(new Product("P904", "Total Protection Toothpaste", 2.19, 80, "Household & Personal Care"));
        addProduct(new Product("P905", "AA Batteries 8-pack", 6.49, 100, "Household & Personal Care"));

        // Seed default customers
        addCustomer(new RegularCustomer("C001", "John Doe", 120)); // Loyalty points > 100 -> 2% discount
        addCustomer(new VIPCustomer("C002", "Alice Smith", 250, 10.0)); // VIP with 10% fixed + 5% bonus loyalty
        addCustomer(new RegularCustomer("C003", "Bob Jones", 45)); // Regular, no discount
    }

    public synchronized void setPassword(String customerId, String password) {
        userPasswords.put(customerId, password);
    }

    public synchronized boolean verifyPassword(String customerId, String password) {
        if (!userPasswords.containsKey(customerId)) {
            return "password123".equals(password);
        }
        return password != null && password.equals(userPasswords.get(customerId));
    }

    public synchronized void addProduct(Product product) {
        inventory.put(product.getId(), product);
    }

    public synchronized Product getProduct(String id) {
        return inventory.get(id);
    }

    public synchronized Collection<Product> getAllProducts() {
        return inventory.values();
    }

    public synchronized void removeProduct(String id) {
        inventory.remove(id);
    }

    public synchronized void addCustomer(Customer customer) {
        customers.put(customer.getId(), customer);
    }

    public synchronized Customer getCustomer(String id) {
        return customers.get(id);
    }

    public synchronized Collection<Customer> getAllCustomers() {
        return customers.values();
    }

    public synchronized List<Invoice> getAllInvoices() {
        return invoices;
    }

    // Method Overloading: checkout by String ID
    public synchronized Invoice checkout(String customerId, List<CartItem> cartItems, String paymentType, double cashTendered, String cardOrUpiDetail) {
        Customer customer = (customerId != null && !customerId.isEmpty()) ? getCustomer(customerId) : null;
        return checkout(customer, cartItems, paymentType, cashTendered, cardOrUpiDetail);
    }

    // Method Overloading: checkout by Customer object
    public synchronized Invoice checkout(Customer customer, List<CartItem> cartItems, String paymentType, double cashTendered, String cardOrUpiDetail) {
        if (cartItems == null || cartItems.isEmpty()) {
            throw new IllegalArgumentException("Cart is empty");
        }

        // Validate stocks first
        for (CartItem item : cartItems) {
            Product inventoryProduct = getProduct(item.getProduct().getId());
            if (inventoryProduct == null) {
                throw new IllegalArgumentException("Product not found: " + item.getProduct().getName());
            }
            if (inventoryProduct.getStock() < item.getQuantity()) {
                throw new IllegalArgumentException("Insufficient stock for " + item.getProduct().getName() + ". Available: " + inventoryProduct.getStock());
            }
        }

        // Deduct stocks
        for (CartItem item : cartItems) {
            Product inventoryProduct = getProduct(item.getProduct().getId());
            inventoryProduct.setStock(inventoryProduct.getStock() - item.getQuantity());
        }

        // Calculate subtotal
        double subtotal = 0;
        for (CartItem item : cartItems) {
            subtotal += item.getSubtotal();
        }

        // Apply discount strategy polymorphically
        double discountAmount = 0;
        if (customer != null) {
            DiscountStrategy strategy = customer.getDiscountStrategy();
            if (strategy != null) {
                discountAmount = strategy.calculateDiscount(subtotal);
            }
        }

        double taxableAmount = subtotal - discountAmount;
        double taxAmount = taxableAmount * 0.08; // 8% Tax
        double finalTotal = taxableAmount + taxAmount;

        // Process payment polymorphically
        PaymentMethod paymentMethod;
        if ("Cash".equalsIgnoreCase(paymentType)) {
            paymentMethod = new CashPayment(cashTendered);
        } else if ("Card".equalsIgnoreCase(paymentType)) {
            paymentMethod = new CardPayment(cardOrUpiDetail, customer != null ? customer.getName() : "Guest");
        } else {
            paymentMethod = new UPIPayment(cardOrUpiDetail);
        }

        if (!paymentMethod.processPayment(finalTotal)) {
            // Rollback stock
            for (CartItem item : cartItems) {
                Product inventoryProduct = getProduct(item.getProduct().getId());
                inventoryProduct.setStock(inventoryProduct.getStock() + item.getQuantity());
            }
            throw new IllegalStateException("Payment failed or insufficient cash.");
        }

        // Earn loyalty points
        if (customer != null) {
            int pointsEarned = (int) (finalTotal / 10.0);
            customer.addLoyaltyPoints(pointsEarned);
        }

        Invoice invoice = new Invoice(customer, cartItems, discountAmount, taxAmount, paymentMethod);
        invoices.add(invoice);
        return invoice;
    }
}
