db = db.getSiblingDB('cdo');   
printjson(db.customers.find().toArray());   
// printjson(db.products.find().toArray());
// printjson(db.sellers.find().toArray());
// printjson(db.categories.find().toArray());  

