use('cdo');

// Limpia colecciones
db.customers.drop();
db.sellers.drop();
db.categories.drop();
db.products.drop();
db.orders.drop();

// Índices (3+ obligatorios, justificación en README)
db.orders.createIndex({"customer_id": 1, "created_at": -1}); // Rangos fecha por customer
db.orders.createIndex({"status": 1, "fulfillment.status": 1}); // Pedidos PAID/PENDING
db.products.createIndex({"seller_id": 1, "is_active": 1}); // Productos por seller
db.products.createIndex({"name": "text"}); // Búsqueda texto

// Carga datasets
load('data/customers.json');
load('data/sellers.json');
load('data/categories.json');
load('data/products.json');
load('data/orders.json');

// Verificación
print('Counts:', {
  customers: db.customers.countDocuments({}),
  sellers: db.sellers.countDocuments({}),
  categories: db.categories.countDocuments({}),
  products: db.products.countDocuments({}),
  orders: db.orders.countDocuments({})
});
print('Setup completo!');
