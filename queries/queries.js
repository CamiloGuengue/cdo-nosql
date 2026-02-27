use('cdo');

// A) Find básicas
print('Productos por seller orden precio:');
db.products.find({"seller_id": {"$oid": "67d8f1234567890abcde2000"}, "is_active": true}).sort({"price": 1});

print('Pedidos customer 1 por fecha:');
db.orders.find({"customer_id": {"$oid": "67d8f1234567890abcde1230"}, "created_at": {"$gte": new Date("2026-02-25")}});

print('Pedidos PAID + fulfillment PENDING:');
db.orders.find({"status": "PAID", "fulfillment.status": "PENDING"});

print('Búsqueda productos:');
db.products.find({"$text": {"$search": "FastAPI"}});

// B) Aggregations (6+)
print('Total por pedido:');
db.orders.aggregate([
  {"$project": {
    order_id: "$_id",
    total_items: {"$size": "$items"},
    total_amount: {"$sum": {"$map": {
      "input": "$items",
      "in": {"$multiply": ["$$this.quantity", "$$this.unit_price"]}
    }}}
  }}
]);

print('Top 3 productos por cantidad:');
db.orders.aggregate([
  {"$unwind": "$items"},
  {"$group": {"_id": "$items.product_id", "qty": {"$sum": "$items.quantity"}}},
  {"$sort": {"qty": -1}}, {"$limit": 3},
  {"$lookup": {"from": "products", "localField": "_id", "foreignField": "_id", "as": "product"}}
]);

print('Top 3 productos por ingresos:');
db.orders.aggregate([
  {"$match": {"payments.status": "APPROVED"}},
  {"$unwind": "$items"},
  {"$group": {"_id": "$items.product_id", "ingresos": {"$sum": {"$multiply": ["$items.quantity", "$items.unit_price"]}}}},
  {"$sort": {"ingresos": -1}}, {"$limit": 3}
]);

print('Top 3 sellers por ingresos (APPROVED):');
db.products.aggregate([
  {"$lookup": {
    "from": "orders",
    "let": {"pid": "$_id"},
    "pipeline": [
      {"$match": {"$expr": {"$in": ["$$pid", {"$map": {"input": "$items", "in": "$$this.product_id"}}]}, "payments.status": "APPROVED"}},
      {"$unwind": "$items"},
      {"$match": {"$expr": {"$eq": ["$$pid", "$items.product_id"]}}},
      {"$group": {"_id": null, "total": {"$sum": {"$multiply": ["$items.quantity", "$items.unit_price"]}}}}
    ],
    "as": "sales"
  }},
  {"$addFields": {"total": {"$ifNull": [{"$arrayElemAt": ["$sales.total", 0]}, 0]}}},
  {"$sort": {"total": -1}}, {"$limit": 3}
]);

print('Clientes frecuentes (2+ pedidos PAID):');
db.orders.aggregate([
  {"$match": {"payments.status": "APPROVED", "status": "PAID"}},
  {"$group": {"_id": "$customer_id", "pedidos": {"$sum": 1}, "gastado": {"$sum": {"$sum": {"$map": {"input": "$items", "in": {"$multiply": ["$$this.quantity", "$$this.unit_price"]}}}}}},
  {"$match": {"pedidos": {"$gte": 2}}},
  {"$lookup": {"from": "customers", "localField": "_id", "foreignField": "_id", "as": "customer"}},
  {"$unwind": "$customer"}
]);

print('Ingresos mensuales:');
db.orders.aggregate([
  {"$match": {"payments.status": "APPROVED"}},
  {"$addFields": {"mes": {"$dateToString": {"format": "%Y-%m", "date": "$created_at"}}}},
  {"$group": {"_id": "$mes", "ingresos": {"$sum": {"$sum": {"$map": {"input": "$items", "in": {"$multiply": ["$$this.quantity", "$$this.unit_price"]}}}}}},
  {"$sort": {"_id": 1}}
]);

print('Pedidos inconsistentes:');
db.orders.aggregate([
  {"$facet": {
    "paid_sin_aprobado": [{"$match": {"status": "PAID"}}, {"$match": {"payments.status": {"$ne": "APPROVED"}}}],
    "aprobado_no_paid": [{"$match": {"payments.status": "APPROVED"}}, {"$match": {"status": {"$ne": "PAID"}}}]
  }}
]);
