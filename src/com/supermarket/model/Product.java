package com.supermarket.model;

public class Product {
    private String id;
    private String name;
    private double price;
    private int stock;
    private String category;

    public Product(String id, String name, double price, int stock, String category) {
        this.id = id;
        this.name = name;
        setPrice(price);
        setStock(stock);
        this.category = category;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public double getPrice() { return price; }
    public void setPrice(double price) {
        if (price < 0) throw new IllegalArgumentException("Price cannot be negative");
        this.price = price;
    }

    public int getStock() { return stock; }
    public void setStock(int stock) {
        if (stock < 0) throw new IllegalArgumentException("Stock cannot be negative");
        this.stock = stock;
    }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getType() { return "Standard"; }
    public String getExpiryDateString() { return "N/A"; }

    public String toJson() {
        double currentPrice = getPrice();
        double basePrice = (this instanceof PerishableProduct) ? ((PerishableProduct)this).getBasePrice() : currentPrice;
        return String.format("{\"id\":\"%s\",\"name\":\"%s\",\"price\":%.2f,\"originalPrice\":%.2f,\"stock\":%d,\"category\":\"%s\",\"type\":\"%s\",\"expiryDate\":\"%s\"}",
            escapeJson(id), escapeJson(name), currentPrice, basePrice, stock, escapeJson(category), getType(), getExpiryDateString());
    }

    protected String escapeJson(String str) {
        if (str == null) return "";
        return str.replace("\"", "\\\"");
    }
}
