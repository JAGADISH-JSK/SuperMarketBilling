package com.supermarket.server;

import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpExchange;
import com.supermarket.billing.BillingSystem;
import com.supermarket.billing.CartItem;
import com.supermarket.billing.Invoice;
import com.supermarket.model.*;
import java.io.*;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.time.LocalDate;
import java.util.*;
import java.util.regex.*;

public class APIServer {
    private final int port;
    private final BillingSystem billingSystem;
    private HttpServer server;

    public APIServer(int port, BillingSystem billingSystem) {
        this.port = port;
        this.billingSystem = billingSystem;
    }

    public void start() throws IOException {
        server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/api/", new APIHandler(billingSystem));
        server.createContext("/", new StaticFileHandler());
        server.setExecutor(java.util.concurrent.Executors.newCachedThreadPool());
        server.start();
        System.out.println("Supermarket Billing System server started at http://localhost:" + port);
    }

    public void stop() {
        if (server != null) {
            server.stop(0);
        }
    }

    static class StaticFileHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            String path = exchange.getRequestURI().getPath();
            if (path.equals("/")) {
                path = "/index.html";
            }

            File file = new File("web" + path);
            if (!file.exists() || file.isDirectory()) {
                String error = "404 Not Found";
                exchange.sendResponseHeaders(404, error.length());
                OutputStream os = exchange.getResponseBody();
                os.write(error.getBytes());
                os.close();
                return;
            }

            String contentType = "text/plain";
            if (path.endsWith(".html")) contentType = "text/html";
            else if (path.endsWith(".css")) contentType = "text/css";
            else if (path.endsWith(".js")) contentType = "text/javascript";
            else if (path.endsWith(".png")) contentType = "image/png";
            else if (path.endsWith(".jpg") || path.endsWith(".jpeg")) contentType = "image/jpeg";
            else if (path.endsWith(".svg")) contentType = "image/svg+xml";

            byte[] bytes = Files.readAllBytes(file.toPath());
            exchange.getResponseHeaders().set("Content-Type", contentType);
            exchange.sendResponseHeaders(200, bytes.length);
            OutputStream os = exchange.getResponseBody();
            os.write(bytes);
            os.close();
        }
    }

    static class APIHandler implements HttpHandler {
        private final BillingSystem billingSystem;

        public APIHandler(BillingSystem billingSystem) {
            this.billingSystem = billingSystem;
        }

        @Override
        public void handle(HttpExchange exchange) throws IOException {
            String method = exchange.getRequestMethod();
            String path = exchange.getRequestURI().getPath();
            exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
            exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");

            if ("OPTIONS".equalsIgnoreCase(method)) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            try {
                if (path.equals("/api/products")) {
                    if ("GET".equalsIgnoreCase(method)) {
                        handleGetProducts(exchange);
                    } else if ("POST".equalsIgnoreCase(method)) {
                        handlePostProduct(exchange);
                    } else if ("DELETE".equalsIgnoreCase(method)) {
                        handleDeleteProduct(exchange);
                    }
                } else if (path.equals("/api/customers")) {
                    if ("GET".equalsIgnoreCase(method)) {
                        handleGetCustomers(exchange);
                    } else if ("POST".equalsIgnoreCase(method)) {
                        handlePostCustomer(exchange);
                    }
                } else if (path.equals("/api/checkout")) {
                    if ("POST".equalsIgnoreCase(method)) {
                        handleCheckout(exchange);
                    }
                } else if (path.equals("/api/invoices")) {
                    if ("GET".equalsIgnoreCase(method)) {
                        handleGetInvoices(exchange);
                    }
                } else if (path.equals("/api/login")) {
                    if ("POST".equalsIgnoreCase(method)) {
                        handleLogin(exchange);
                    }
                } else {
                    sendResponse(exchange, 404, "{\"error\":\"Not Found\"}");
                }
            } catch (Exception e) {
                e.printStackTrace();
                sendResponse(exchange, 500, "{\"error\":\"" + escapeJson(e.getMessage()) + "\"}");
            }
        }

        private void handleGetProducts(HttpExchange exchange) throws IOException {
            StringBuilder sb = new StringBuilder("[");
            Collection<Product> products = billingSystem.getAllProducts();
            int i = 0;
            for (Product p : products) {
                sb.append(p.toJson());
                if (i < products.size() - 1) sb.append(",");
                i++;
            }
            sb.append("]");
            sendResponse(exchange, 200, sb.toString());
        }

        private void handlePostProduct(HttpExchange exchange) throws IOException {
            String body = readBody(exchange);
            Map<String, String> params = parseJson(body);

            String id = params.get("id");
            String name = params.get("name");
            double price = Double.parseDouble(params.get("price"));
            int stock = Integer.parseInt(params.get("stock"));
            String category = params.get("category");
            String type = params.get("type");
            String expiry = params.get("expiryDate");

            Product p;
            if ("Perishable".equalsIgnoreCase(type) && expiry != null && !expiry.isEmpty() && !expiry.equals("N/A")) {
                p = new PerishableProduct(id, name, price, stock, category, LocalDate.parse(expiry));
            } else {
                p = new Product(id, name, price, stock, category);
            }

            billingSystem.addProduct(p);
            sendResponse(exchange, 200, "{\"success\":true,\"product\":" + p.toJson() + "}");
        }

        private void handleDeleteProduct(HttpExchange exchange) throws IOException {
            String query = exchange.getRequestURI().getQuery();
            String id = null;
            if (query != null) {
                for (String param : query.split("&")) {
                    String[] pair = param.split("=");
                    if (pair.length > 1 && "id".equals(pair[0])) {
                        id = URLDecoder.decode(pair[1], StandardCharsets.UTF_8);
                    }
                }
            }

            if (id != null) {
                billingSystem.removeProduct(id);
                sendResponse(exchange, 200, "{\"success\":true}");
            } else {
                sendResponse(exchange, 400, "{\"error\":\"Missing product ID\"}");
            }
        }

        private void handleGetCustomers(HttpExchange exchange) throws IOException {
            StringBuilder sb = new StringBuilder("[");
            Collection<Customer> customers = billingSystem.getAllCustomers();
            int i = 0;
            for (Customer c : customers) {
                sb.append(c.toJson());
                if (i < customers.size() - 1) sb.append(",");
                i++;
            }
            sb.append("]");
            sendResponse(exchange, 200, sb.toString());
        }

        private void handlePostCustomer(HttpExchange exchange) throws IOException {
            String body = readBody(exchange);
            Map<String, String> params = parseJson(body);

            String id = params.get("id");
            String name = params.get("name");
            int points = Integer.parseInt(params.getOrDefault("loyaltyPoints", "0"));
            String type = params.get("type");
            double discountRate = Double.parseDouble(params.getOrDefault("fixedDiscountRate", "5.0"));
            String password = params.get("password");

            Customer c;
            if ("VIP".equalsIgnoreCase(type)) {
                c = new VIPCustomer(id, name, points, discountRate);
            } else {
                c = new RegularCustomer(id, name, points);
            }

            billingSystem.addCustomer(c);
            if (password != null && !password.isEmpty()) {
                billingSystem.setPassword(id, password);
            }
            sendResponse(exchange, 200, "{\"success\":true,\"customer\":" + c.toJson() + "}");
        }

        private void handleCheckout(HttpExchange exchange) throws IOException {
            String body = readBody(exchange);
            Map<String, Object> data = parseNestedJson(body);

            String customerId = (String) data.get("customerId");
            String paymentType = (String) data.get("paymentType");
            double cashTendered = 0.0;
            if (data.containsKey("cashTendered")) {
                try {
                    cashTendered = Double.parseDouble(data.get("cashTendered").toString());
                } catch (Exception e) {}
            }
            String detail = (String) data.get("paymentDetail");

            List<Map<String, Object>> itemsList = (List<Map<String, Object>>) data.get("items");
            List<CartItem> cartItems = new ArrayList<>();
            for (Map<String, Object> itemMap : itemsList) {
                String prodId = (String) itemMap.get("productId");
                int qty = Integer.parseInt(itemMap.get("quantity").toString());
                Product p = billingSystem.getProduct(prodId);
                if (p == null) {
                    throw new IllegalArgumentException("Product not found: " + prodId);
                }
                cartItems.add(new CartItem(p, qty));
            }

            Invoice invoice = billingSystem.checkout(customerId, cartItems, paymentType, cashTendered, detail);
            sendResponse(exchange, 200, "{\"success\":true,\"invoice\":" + invoice.toJson() + "}");
        }

        private void handleGetInvoices(HttpExchange exchange) throws IOException {
            StringBuilder sb = new StringBuilder("[");
            List<Invoice> invoices = billingSystem.getAllInvoices();
            for (int i = 0; i < invoices.size(); i++) {
                sb.append(invoices.get(i).toJson());
                if (i < invoices.size() - 1) sb.append(",");
            }
            sb.append("]");
            sendResponse(exchange, 200, sb.toString());
        }

        private void handleLogin(HttpExchange exchange) throws IOException {
            String body = readBody(exchange);
            Map<String, String> params = parseJson(body);
            String id = params.get("id");
            if (id == null) id = params.get("username");
            String password = params.get("password");

            Customer c = billingSystem.getCustomer(id);
            if (c != null && billingSystem.verifyPassword(id, password)) {
                sendResponse(exchange, 200, "{\"success\":true,\"customer\":" + c.toJson() + "}");
            } else {
                sendResponse(exchange, 401, "{\"success\":false,\"error\":\"Invalid username or password. Verify your credentials or register a new account!\"}");
            }
        }

        private void sendResponse(HttpExchange exchange, int status, String response) throws IOException {
            byte[] bytes = response.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(status, bytes.length);
            OutputStream os = exchange.getResponseBody();
            os.write(bytes);
            os.close();
        }

        private String readBody(HttpExchange exchange) throws IOException {
            InputStream is = exchange.getRequestBody();
            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            byte[] buffer = new byte[1024];
            int len;
            while ((len = is.read(buffer)) != -1) {
                bos.write(buffer, 0, len);
            }
            return bos.toString(StandardCharsets.UTF_8);
        }

        private Map<String, String> parseJson(String json) {
            Map<String, String> map = new HashMap<>();
            json = json.trim();
            if (json.startsWith("{") && json.endsWith("}")) {
                json = json.substring(1, json.length() - 1);
            }
            Pattern pattern = Pattern.compile("\"([^\"]*)\"\\s*:\\s*(?:\"([^\"]*)\"|([^,{}\\[\\]]*))");
            Matcher matcher = pattern.matcher(json);
            while (matcher.find()) {
                String key = matcher.group(1);
                String valStr = matcher.group(2);
                String valNum = matcher.group(3);
                String val = (valStr != null) ? valStr : (valNum != null ? valNum.trim() : "");
                map.put(key, val);
            }
            return map;
        }

        private Map<String, Object> parseNestedJson(String json) {
            Map<String, Object> result = new HashMap<>();
            Pattern itemsPattern = Pattern.compile("\"items\"\\s*:\\s*\\[(.*?)\\]", Pattern.DOTALL);
            Matcher itemsMatcher = itemsPattern.matcher(json);
            List<Map<String, Object>> itemsList = new ArrayList<>();
            if (itemsMatcher.find()) {
                String itemsBlock = itemsMatcher.group(1);
                Pattern itemPattern = Pattern.compile("\\{(.*?)\\}");
                Matcher itemMatcher = itemPattern.matcher(itemsBlock);
                while (itemMatcher.find()) {
                    String itemStr = itemMatcher.group(1);
                    Map<String, String> parsedItem = parseJson("{" + itemStr + "}");
                    Map<String, Object> itemMap = new HashMap<>();
                    itemMap.put("productId", parsedItem.get("productId"));
                    itemMap.put("quantity", parsedItem.get("quantity"));
                    itemsList.add(itemMap);
                }
            }
            result.put("items", itemsList);

            Map<String, String> simpleParams = parseJson(json);
            for (Map.Entry<String, String> entry : simpleParams.entrySet()) {
                if (!"items".equals(entry.getKey())) {
                    result.put(entry.getKey(), entry.getValue());
                }
            }
            return result;
        }

        private String escapeJson(String str) {
            if (str == null) return "";
            return str.replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "\\r");
        }
    }
}
