ENDPPOINT TOKO GERABAH 

---

USER CREDENTIALS

Admin
- Username: fajar
- Password: sayaadmin21

Kasir
- Username: rani | Password: seywa8
- Username: wisnu | Password: ajisaka

---

API ENDPOINTS

---

AUTHENTICATION

 POST /auth/login

Request:
{
  "username": "fajar",
  "password": "sayaadmin21"
}

Success (200):
{
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc...",
    "user": {
      "id": 1,
      "fullname": "Bapak Fajar",
      "username": "fajar",
      "email": "fajar4@gmail.com",
      "role": "admin"
    }
  }
}

Password Salah (401):
{
  "success": false,
  "message": "Invalid username or password"
}

Field Kosong (400):
{
  "success": false,
  "message": "Username and password are required"
}

---

 POST /auth/refresh-token

Request:
{
  "refreshToken": "blabla..."
}

Success (200):
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "enjooy.."
  }
}

Token Invalid (403):
{
  "success": false,
  "message": "Invalid refresh token"
}

Token Expired (403):
{
  "success": false,
  "message": "Invalid or expired refresh token"
}

---

POST /auth/logout

Request:
{
  "refreshToken": "eyJhbGc..."
}

Success (200):
{
  "success": true,
  "message": "Logout successful"
}

Field Kosong (400):
{
  "success": false,
  "message": "Refresh token is required"
}

---

CATEGORIES (Admin Only)

GET /categories

Headers: Authorization: Bearer {token}

Success (200):
{
  "success": true,
  "message": "Categories retrieved successfully",
  "data": [
    {
      "id": 1,
      "name": "Vas",
      "description": "Berbagai macam vas yang terbuat dari tanah liat",
      "created_at": "2024-11-25T10:30:00.000Z",
      "updated_at": "2024-11-25T10:30:00.000Z"
    }
  ]
}

Token Kosong (401):
{
  "success": false,
  "message": "Access token is required"
}

Bukan Admin (403):
{
  "success": false,
  "message": "Access denied. Admin only."
}

---

 GET /categories/:id

Headers: Authorization: Bearer {token}

Success (200):
{
  "success": true,
  "message": "Category retrieved successfully",
  "data": {
    "id": 1,
    "name": "Vas",
    "description": "Berbagai macam vas yang terbuat dari tanah liat",
    "created_at": "2024-11-25T10:30:00.000Z",
    "updated_at": "2024-11-25T10:30:00.000Z"
  }
}

Not Found (404):
{
  "success": false,
  "message": "Category not found"
}

---

 POST /categories

Headers: Authorization: Bearer {token}

Request:
{
  "name": "Souvenir",
  "description": "Gerabah untuk souvenir pernikahan"
}

Success (201):
{
  "success": true,
  "message": "Category created successfully",
  "data": {
    "id": 4,
    "name": "Souvenir",
    "description": "Gerabah untuk souvenir pernikahan",
    "created_at": "2024-11-25T14:20:00.000Z",
    "updated_at": "2024-11-25T14:20:00.000Z"
  }
}

Field Kosong (400):
{
  "success": false,
  "message": "Category name is required"
}

---

 PUT /categories/:id

Headers: Authorization: Bearer {token}

Request:
{
  "name": "Souvenir Pernikahan",
  "description": "Update deskripsi"
}

Success (200):
{
  "success": true,
  "message": "Category updated successfully",
  "data": {
    "id": 4,
    "name": "Souvenir Pernikahan",
    "description": "Update deskripsi",
    "created_at": "2024-11-25T14:20:00.000Z",
    "updated_at": "2024-11-25T14:25:00.000Z"
  }
}

Not Found (404):
{
  "success": false,
  "message": "Category not found"
}

---

 DELETE /categories/:id

Headers: Authorization: Bearer {token}

Success (200):
{
  "success": true,
  "message": "Category deleted successfully"
}

Not Found (404):
{
  "success": false,
  "message": "Category not found"
}

---

PRODUCTS (Admin Only)

GET /products

Headers: Authorization: Bearer {token}

Success (200):
{
  "success": true,
  "message": "Products retrieved successfully",
  "data": [
    {
      "id": 1,
      "category_id": 1,
      "category_name": "Vas",
      "name": "Vas Tanah Liat Klasik",
      "price": "59000.00",
      "stock": 15,
      "description": "Vas bunga klasik dengan motif ukiran tradisional.",
      "created_at": "2024-11-25T10:30:00.000Z",
      "updated_at": "2024-11-25T10:30:00.000Z"
    }
  ]
}

Bukan Admin (403):
{
  "success": false,
  "message": "Access denied. Admin only."
}

---

GET /products/:id

Headers: Authorization: Bearer {token}

Success (200):
{
  "success": true,
  "message": "Product retrieved successfully",
  "data": {
    "id": 1,
    "category_id": 1,
    "category_name": "Vas",
    "name": "Vas Tanah Liat Klasik",
    "price": "59000.00",
    "stock": 15,
    "description": "Vas bunga klasik dengan motif ukiran tradisional.",
    "created_at": "2024-11-25T10:30:00.000Z",
    "updated_at": "2024-11-25T10:30:00.000Z"
  }
}

Not Found (404):
{
  "success": false,
  "message": "Product not found"
}

---

 POST /products

Headers: Authorization: Bearer {token}

Request:
{
  "category_id": 1,
  "name": "Vas Bunga Modern",
  "price": 85000,
  "stock": 10,
  "description": "Vas dengan desain modern minimalis"
}

Success (201):
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "id": 7,
    "category_id": 1,
    "name": "Vas Bunga Modern",
    "price": "85000.00",
    "stock": 10,
    "description": "Vas dengan desain modern minimalis",
    "created_at": "2024-11-25T14:30:00.000Z",
    "updated_at": "2024-11-25T14:30:00.000Z"
  }
}

Field Kosong (400):
{
  "success": false,
  "message": "Product name and price are required"
}

---

PUT /products/:id

Headers: Authorization: Bearer {token}

Request:
{
  "category_id": 1,
  "name": "Vas Bunga Modern Premium",
  "price": 95000,
  "stock": 8,
  "description": "Update deskripsi"
}

Success (200):
{
  "success": true,
  "message": "Product updated successfully",
  "data": {
    "id": 7,
    "category_id": 1,
    "name": "Vas Bunga Modern Premium",
    "price": "95000.00",
    "stock": 8,
    "description": "Update deskripsi",
    "created_at": "2024-11-25T14:30:00.000Z",
    "updated_at": "2024-11-25T14:35:00.000Z"
  }
}

Not Found (404):
{
  "success": false,
  "message": "Product not found"
}

---

DELETE /products/:id

Headers: Authorization: Bearer {token}

Success (200):
{
  "success": true,
  "message": "Product deleted successfully"
}

Not Found (404):
{
  "success": false,
  "message": "Product not found"
}

---

TRANSACTIONS (Kasir Only)

GET /transactions

Headers: Authorization: Bearer {token}

Success (200):
{
  "success": true,
  "message": "Transactions retrieved successfully",
  "data": [
    {
      "id": 1,
      "user_id": 2,
      "cashier_name": "dwi rani",
      "total_amount": "115000.00",
      "created_at": "2024-11-25T11:00:00.000Z",
      "items": [
        {
          "product_id": 1,
          "product_name": "Vas Tanah Liat Klasik",
          "quantity": 1,
          "subtotal": "59000.00"
        }
      ]
    }
  ]
}

Bukan Kasir (403):
{
  "success": false,
  "message": "Access denied. Cashier only."
}

---

GET /transactions/:id

Headers: Authorization: Bearer {token}

Success (200):
{
  "success": true,
  "message": "Transaction retrieved successfully",
  "data": {
    "id": 1,
    "user_id": 2,
    "cashier_name": "dwi rani",
    "total_amount": "115000.00",
    "created_at": "2024-11-25T11:00:00.000Z",
    "items": [
      {
        "product_id": 1,
        "product_name": "Vas Tanah Liat Klasik",
        "quantity": 1,
        "subtotal": "59000.00"
      }
    ]
  }
}

Not Found (404):
{
  "success": false,
  "message": "Transaction not found"
}

---

POST /transactions

Headers: Authorization: Bearer {token}

Request:
{
  "items": [
    {
      "product_id": 1,
      "quantity": 2
    },
    {
      "product_id": 3,
      "quantity": 1
    }
  ]
}

Success (201):
{
  "success": true,
  "message": "Transaction created successfully",
  "data": {
    "transaction_id": 3,
    "total_amount": 138000,
    "items": [
      {
        "product_id": 1,
        "product_name": "Vas Tanah Liat Klasik",
        "quantity": 2,
        "subtotal": 118000
      },
      {
        "product_id": 3,
        "product_name": "priuk",
        "quantity": 1,
        "subtotal": 20000
      }
    ]
  }
}

Field Kosong (400):
{
  "success": false,
  "message": "Transaction items are required"
}

Produk Not Found (404):
{
  "success": false,
  "message": "Product with ID 99 not found"
}

Stock Habis (400):
{
  "success": false,
  "message": "Insufficient stock for product Vas Tanah Liat Klasik. Available: 5"
}

---

PUT /transactions/:id

Headers: Authorization: Bearer {token}

Request:
{
  "items": [
    {
      "product_id": 2,
      "quantity": 3
    }
  ]
}

Success (200):
{
  "success": true,
  "message": "Transaction updated successfully",
  "data": {
    "transaction_id": 3,
    "total_amount": 240000,
    "items": [
      {
        "product_id": 2,
        "product_name": "Guci Motif Bunga",
        "quantity": 3,
        "subtotal": 240000
      }
    ]
  }
}

Not Found (404):
{
  "success": false,
  "message": "Transaction not found"
}

Stock Habis (400):
{
  "success": false,
  "message": "Insufficient stock for product Guci Motif Bunga. Available: 2"
}

---

USER MANAGEMENT

GET /profile (Admin & Kasir)

Headers: Authorization: Bearer {token}

Success (200):
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "id_user": 1,
    "fullname": "Bapak Fajar",
    "username": "fajar",
    "email": "fajar4@gmail.com",
    "role": "admin",
    "created_at": "2024-11-20T08:00:00.000Z"
  }
}

Not Found (404):
{
  "success": false,
  "message": "User not found"
}

---

POST /register (Admin Only)

Headers: Authorization: Bearer {token}

Request:
{
  "fullname": "Siti Nurhaliza",
  "username": "siti",
  "email": "siti@gmail.com",
  "password": "siti123",
  "role": "kasir"
}

Success (201):
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id_user": 4,
    "fullname": "Siti Nurhaliza",
    "username": "siti",
    "email": "siti@gmail.com",
    "role": "kasir",
    "created_at": "2024-11-25T15:00:00.000Z"
  }
}

Field Kosong (400):
{
  "success": false,
  "message": "All fields are required"
}

Role Salah (400):
{
  "success": false,
  "message": "Role must be either \"admin\" or \"kasir\""
}

Username Sudah Ada (409):
{
  "success": false,
  "message": "Username already exists"
}

Email Sudah Ada (409):
{
  "success": false,
  "message": "Email already exists"
}

Bukan Admin (403):
{
  "success": false,
  "message": "Access denied. Admin only."
}

---

PUT /deactivate-user (Admin Only)

Headers: Authorization: Bearer {token}

Request:
{
  "id": 4
}

Success (200):
{
  "success": true,
  "message": "User deactivated successfully"
}

Field Kosong (400):
{
  "success": false,
  "message": "User ID is required"
}

Not Found (404):
{
  "success": false,
  "message": "User not found"
}

Deactivate Diri Sendiri (400):
{
  "success": false,
  "message": "You cannot deactivate your own account"
}

Bukan Admin (403):
{
  "success": false,
  "message": "Access denied. Admin only."
}