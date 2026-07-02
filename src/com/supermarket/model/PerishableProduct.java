package com.supermarket.model;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

public class PerishableProduct extends Product {
    private LocalDate expiryDate;

    public PerishableProduct(String id, String name, double price, int stock, String category, LocalDate expiryDate) {
        super(id, name, price, stock, category);
        this.expiryDate = expiryDate;
    }

    public LocalDate getExpiryDate() { return expiryDate; }
    public void setExpiryDate(LocalDate expiryDate) { this.expiryDate = expiryDate; }

    @Override
    public String getType() {
        return "Perishable";
    }

    @Override
    public String getExpiryDateString() {
        return expiryDate.format(DateTimeFormatter.ISO_LOCAL_DATE);
    }

    public double getBasePrice() {
        return super.getPrice();
    }

    @Override
    public double getPrice() {
        long daysToExpiry = java.time.temporal.ChronoUnit.DAYS.between(LocalDate.now(), expiryDate);
        double basePrice = getBasePrice();
        if (daysToExpiry <= 0) {
            return 0.0; // Expired, unsellable
        } else if (daysToExpiry <= 3) {
            return basePrice * 0.5; // 50% discount for quick clearance
        } else if (daysToExpiry <= 7) {
            return basePrice * 0.8; // 20% discount
        }
        return basePrice;
    }
}
